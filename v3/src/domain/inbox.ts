import type { Todo, Workspace } from './models'
import { activeTodo } from './todos'

export type ReminderStage = 'upcoming' | 'overdue'
export interface ReminderKey { todoId: string; deadline: string; stage: ReminderStage; version?: string }
export interface InboxMessage extends ReminderKey { title: string; categoryId: string; read: boolean; snoozedUntil?: string }

function warningStart(todo: Todo, deadline: number) {
  return deadline - (todo.deadlineWarningDays ?? 3) * 86400000
}

export function deadlineStage(todo: Todo, now: number): ReminderStage | undefined {
  if (!activeTodo(todo) || !todo.deadline) return undefined
  const deadline = Date.parse(todo.deadline)
  if (now >= deadline) return 'overdue'
  if (now >= warningStart(todo, deadline)) return 'upcoming'
}

export function reminderFor(todo: Todo, now: number): InboxMessage | undefined {
  const stage = deadlineStage(todo, now)
  if (!stage || !todo.deadline) return undefined
  const receipt = todo.readReminder
  const matches = receipt?.deadline === todo.deadline && receipt.stage === stage
  const until = matches ? receipt.snoozedUntil : undefined
  const snoozedUntil = until && Date.parse(until) > now ? until : undefined
  return {
    todoId: todo.id, deadline: todo.deadline, stage, version: todo.reminderVersion,
    title: todo.title, categoryId: todo.categoryId, snoozedUntil,
    read: matches && (!until || Boolean(snoozedUntil)),
  }
}

export function inboxSnapshot(workspace: Workspace, now: number) {
  const messages: InboxMessage[] = []
  let nextChange = Infinity
  for (const todo of workspace.todos) {
    if (!activeTodo(todo) || !todo.deadline) continue
    const deadline = Date.parse(todo.deadline)
    const message = reminderFor(todo, now)
    if (!message) {
      nextChange = Math.min(nextChange, warningStart(todo, deadline))
      continue
    }
    if (message.stage === 'upcoming') nextChange = Math.min(nextChange, deadline)
    if (message.snoozedUntil) nextChange = Math.min(nextChange, Date.parse(message.snoozedUntil))
    messages.push(message)
  }
  messages.sort((a, b) => Date.parse(a.deadline) - Date.parse(b.deadline) || a.todoId.localeCompare(b.todoId))
  return { messages, nextChange }
}

export function inboxMessages(workspace: Workspace, now: string) {
  return inboxSnapshot(workspace, Date.parse(now)).messages
}
