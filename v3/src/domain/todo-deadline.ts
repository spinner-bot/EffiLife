import type { Todo, TodoRecurrence } from './models'
import { dateKey } from './time'

export function todoDeadlineKey(todo: Todo) {
  return { todoId: todo.id, deadline: todo.deadline || null, version: todo.reminderVersion,
    recurrence: todo.recurrence && { ...todo.recurrence }, base: todo.recurrenceBaseDeadline,
    nextId: todo.nextOccurrenceId }
}
export type TodoDeadlineKey = ReturnType<typeof todoDeadlineKey>

export function sameRecurrence(a?: TodoRecurrence, b?: TodoRecurrence) {
  return a?.frequency === b?.frequency && a?.interval === b?.interval && a?.anchorDay === b?.anchorDay
}

export function rescheduledDeadline(key: TodoDeadlineKey, deadline: string, moveSeries: boolean, zone: string) {
  let recurrence = key.recurrence && { ...key.recurrence }
  let recurrenceBaseDeadline = key.base
  if (recurrence && !key.nextId) {
    if (moveSeries) {
      recurrenceBaseDeadline = undefined
      if (recurrence.frequency === 'month') recurrence = { ...recurrence, anchorDay: Number(dateKey(deadline, zone).slice(-2)) }
    } else {
      recurrenceBaseDeadline ??= key.deadline || undefined
      if (recurrenceBaseDeadline && Date.parse(recurrenceBaseDeadline) === Date.parse(deadline)) recurrenceBaseDeadline = undefined
    }
  }
  return { deadline, recurrence, recurrenceBaseDeadline }
}

export function matchesDeadline(todo: Todo, key: TodoDeadlineKey) {
  return todo.id === key.todoId && (todo.deadline || null) === key.deadline && todo.reminderVersion === key.version
    && todo.recurrenceBaseDeadline === key.base && todo.nextOccurrenceId === key.nextId && sameRecurrence(todo.recurrence, key.recurrence)
}
