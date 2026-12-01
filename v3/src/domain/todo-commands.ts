import { newItemCategory } from './category-default'
import type { CommandContext, OperationResult, Todo, Workspace } from './models'
import type { WorkspaceCommand } from './commands'
import { requireCondition, requireTitle } from './errors'
import { reminderFor, type ReminderKey } from './inbox'
import { dateKey, instant } from './time'
import { matchesDeadline, sameRecurrence } from './todo-deadline'
import { activeTodo } from './todos'
import { assertRecurrence, nextTodoOccurrence } from './todo-recurrence'

function currentReminder(todo: Todo | undefined, key: ReminderKey, now: number) {
  if (!todo || todo.deadline !== key.deadline || todo.reminderVersion !== key.version) return undefined
  const message = reminderFor(todo, now)
  return message?.stage === key.stage ? message : undefined
}

function resetReminder(todo: Todo, context: CommandContext) {
  delete todo.readReminder
  todo.reminderVersion = context.id()
}

export function applyTodoCommand(workspace: Workspace, command: WorkspaceCommand, context: CommandContext): OperationResult | undefined {
  if (command.type === 'readReminders') {
    const todos = new Map(workspace.todos.map(todo => [todo.id, todo]))
    const now = Date.parse(context.now)
    for (const key of command.reminders) {
      const todo = todos.get(key.todoId)
      const message = currentReminder(todo, key, now)
      if (!todo || !message || message.read) continue
      todo.readReminder = { deadline: key.deadline, stage: key.stage }
    }
    return {}
  }
  if (command.type === 'snoozeReminder' || command.type === 'scheduleReminder' || command.type === 'resumeReminder') {
    const key = command.reminder
    const todo = workspace.todos.find(item => item.id === key.todoId)
    const now = Date.parse(context.now)
    const message = currentReminder(todo, key, now)
    requireCondition(todo && message, 'validation.reminderChanged')
    if (command.type === 'resumeReminder') {
      requireCondition(message.snoozedUntil, 'validation.reminderChanged')
      resetReminder(todo, context)
    } else {
      const latest = message.stage === 'upcoming' ? Date.parse(message.deadline) : Infinity
      let wake: number
      if (command.type === 'scheduleReminder') {
        requireCondition(typeof command.at === 'string' && /(?:Z|[+-]\d{2}:\d{2})$/i.test(command.at), 'validation.invalidTime')
        wake = Date.parse(instant(command.at))
        requireCondition(wake > now, 'validation.reminderFuture')
        requireCondition(wake <= latest, 'validation.reminderDeadline')
      } else {
        const duration = command.minutes * 60_000
        requireCondition(Number.isSafeInteger(command.minutes) && command.minutes > 0 && Number.isFinite(new Date(now + duration).getTime()), 'validation.invalidDuration')
        wake = Math.min(now + duration, latest)
      }
      todo.readReminder = { deadline: key.deadline, stage: key.stage, snoozedUntil: new Date(wake).toISOString() }
      todo.reminderVersion = context.id()
    }
    return {}
  }
  if (command.type === 'rescheduleTodo') {
    const todo = workspace.todos.find(item => item.id === command.key.todoId)
    requireCondition(todo && todo.deadline && activeTodo(todo) && matchesDeadline(todo, command.key), 'validation.todoDeadlineChanged')
    requireCondition(command.timeZone === workspace.preferences.timeZone, 'validation.deadlineZoneChanged')
    requireCondition(!command.moveSeries || (todo.recurrence && !todo.nextOccurrenceId), 'validation.todoDeadlineChanged')
    requireCondition(typeof command.at === 'string' && /(?:Z|[+-]\d{2}:\d{2})$/i.test(command.at), 'validation.invalidTime')
    const at = instant(command.at)
    const changed = Date.parse(at) !== Date.parse(todo.deadline)
    if (!changed && !(command.moveSeries && todo.recurrenceBaseDeadline)) return { entityId: todo.id }
    if (todo.recurrence && !todo.nextOccurrenceId) {
      if (command.moveSeries) {
        delete todo.recurrenceBaseDeadline
        if (todo.recurrence.frequency === 'month') todo.recurrence.anchorDay = Number(dateKey(at, command.timeZone).slice(-2))
      } else {
        todo.recurrenceBaseDeadline ??= todo.deadline
        if (Date.parse(todo.recurrenceBaseDeadline) === Date.parse(at)) delete todo.recurrenceBaseDeadline
      }
    }
    todo.deadline = at
    todo.updatedAt = context.now
    resetReminder(todo, context)
    return { entityId: todo.id }
  }
  if (command.type === 'saveTodo') {
    const current = command.todoId ? workspace.todos.find(todo => todo.id === command.todoId) : undefined
    requireCondition(!command.todoId || current, 'validation.todoMissing')
    if (command.deadlineKey) requireCondition(current && matchesDeadline(current, command.deadlineKey), 'validation.todoDeadlineChanged')
    const categoryId = command.categoryId || current?.categoryId || newItemCategory(workspace)
    requireCondition(workspace.categories.some(category => category.id === categoryId), 'validation.categoryMissing')
    const priorityRank = command.priorityRank ?? current?.priorityRank ?? 5
    const estimatedMinutes = command.estimatedMinutes ?? current?.estimatedMinutes ?? 0
    requireCondition(Number.isSafeInteger(priorityRank) && priorityRank >= 0, 'validation.invalidPriority')
    requireCondition(Number.isFinite(estimatedMinutes) && estimatedMinutes >= 0, 'validation.invalidDuration')
    if (command.recurrence) assertRecurrence(command.recurrence)
    const warning = command.deadlineWarningDays ?? current?.deadlineWarningDays ?? 3
    requireCondition(Number.isSafeInteger(warning) && warning >= 0, 'validation.invalidDuration')
    const sortOrder = command.sortOrder ?? current?.sortOrder ?? 0
    requireCondition(Number.isFinite(sortOrder), 'validation.invalidPriority')
    const subtasks = command.subtasks?.map(item => {
      requireCondition(typeof item.id === 'string' && item.id.trim() && typeof item.completed === 'boolean', 'validation.invalidSubtasks')
      const old = current?.subtasks?.find(subtask => subtask.id === item.id)
      return { id: item.id, title: requireTitle(item.title), completed: item.completed, completedAt: item.completed ? old?.completed ? old.completedAt : context.now : undefined }
    }) ?? current?.subtasks ?? []
    requireCondition(new Set(subtasks.map(item => item.id)).size === subtasks.length, 'validation.invalidSubtasks')
    const id = current?.id || context.id()
    const value = {
      id, title: requireTitle(command.title), description: (command.description ?? current?.description ?? '').trim(),
      categoryId, createdAt: current?.createdAt || context.now, updatedAt: context.now, startAt: current?.startAt || context.now,
      deadline: command.deadline === undefined ? current?.deadline : command.deadline ? instant(command.deadline) : undefined, priorityRank,
      urgent: command.urgent ?? current?.urgent ?? false, important: command.important ?? current?.important ?? false,
      estimatedMinutes, status: current?.status || 'pending' as const, completedAt: current?.completedAt,
      tags: [...new Set((command.tags ?? current?.tags ?? []).map(tag => tag.trim()).filter(Boolean))],
      recordIds: current?.recordIds || [],
      pinned: command.pinned ?? current?.pinned ?? false, sortOrder, subtasks,
      recurrence: command.recurrence === undefined ? current?.recurrence : command.recurrence || undefined,
      deadlineWarningDays: warning,
    }
    if (current && (current.deadline !== value.deadline || !sameRecurrence(current.recurrence, value.recurrence))) delete current.recurrenceBaseDeadline
    if (current && current.deadline !== value.deadline) resetReminder(current, context)
    if (current) Object.assign(current, value)
    else workspace.todos.push(value)
    return { entityId: id }
  }
  if (command.type === 'setTodoStatus') {
    const todo = workspace.todos.find(item => item.id === command.todoId)
    requireCondition(todo, 'validation.todoMissing')
    requireCondition(['pending', 'in-progress', 'completed', 'archived', 'cancelled'].includes(command.status), 'validation.todoMissing')
    if (command.expectedDeadline !== undefined) {
      requireCondition(activeTodo(todo) && todo.deadline === command.expectedDeadline, 'validation.todoDeadlineChanged')
    }
    if (todo.deadline && command.status !== todo.status && ['completed', 'archived', 'cancelled'].includes(command.status)) resetReminder(todo, context)
    if (command.status === 'completed' && todo.status !== 'completed' && todo.recurrence && !todo.nextOccurrenceId) {
      const next = nextTodoOccurrence(todo, context.now, workspace.preferences.timeZone)!
      const nextId = context.id()
      const clone = structuredClone(todo)
      workspace.todos.push({ ...clone, id: nextId, reminderVersion: undefined, createdAt: context.now, updatedAt: context.now, startAt: context.now, deadline: next.at, recurrence: next.recurrence, recurrenceBaseDeadline: undefined, status: 'pending', completedAt: undefined, recordIds: [], previousOccurrenceId: todo.id, nextOccurrenceId: undefined, subtasks: clone.subtasks?.map(item => ({ id: context.id(), title: item.title, completed: false })) })
      todo.nextOccurrenceId = nextId
    }
    todo.status = command.status
    todo.completedAt = command.status === 'completed' ? instant(command.occurredAt || context.now) : undefined
    todo.updatedAt = context.now
    return { entityId: todo.id }
  }
  if (command.type === 'deleteTodo') {
    requireCondition(workspace.todos.some(todo => todo.id === command.todoId), 'validation.todoMissing')
    workspace.todos = workspace.todos.filter(todo => todo.id !== command.todoId)
    for (const record of workspace.records) if (record.todoId === command.todoId) record.todoId = undefined
    for (const todo of workspace.todos) {
      if (todo.previousOccurrenceId === command.todoId) todo.previousOccurrenceId = undefined
      if (todo.nextOccurrenceId === command.todoId) todo.nextOccurrenceId = undefined
    }
    return { entityId: command.todoId }
  }
  if (command.type === 'setTodoPinned' || command.type === 'setTodoSubtask') {
    const todo = workspace.todos.find(item => item.id === command.todoId)
    requireCondition(todo, 'validation.todoMissing')
    if (command.type === 'setTodoPinned') {
      requireCondition(typeof command.pinned === 'boolean', 'validation.invalidSubtasks')
      todo.pinned = command.pinned
    }
    else {
      const item = todo.subtasks?.find(item => item.id === command.subtaskId)
      requireCondition(item, 'validation.subtaskMissing')
      requireCondition(typeof command.completed === 'boolean', 'validation.invalidSubtasks')
      item.completed = command.completed
      item.completedAt = item.completed ? context.now : undefined
    }
    todo.updatedAt = context.now
    return { entityId: todo.id }
  }
  return undefined
}

