import type { Todo, Workspace } from './models'
import { activeTodo } from './todos'

export type ReminderStage = 'upcoming' | 'overdue'
export interface ReminderKey { todoId: string; deadline: string; stage: ReminderStage; version?: string }
export interface InboxMessage extends ReminderKey { title: string; categoryId: string; read: boolean; snoozedUntil?: string }

export function deadlineStage(todo: Todo, now: number): ReminderStage | undefined {
  if (!activeTodo(todo) || !todo.deadline) return undefined
  const remaining = Date.parse(todo.deadline) - now
  if (remaining <= 0) return 'overdue'
  if (remaining <= (todo.deadlineWarningDays ?? 3) * 86400000) return 'upcoming'
}

export function inboxMessages(workspace: Workspace, now: string): InboxMessage[] {
  const instant = Date.parse(now)
  const result: InboxMessage[] = []
  for (const todo of workspace.todos) {
    const stage = deadlineStage(todo, instant)
    if (!stage || !todo.deadline) continue
    result.push({
      todoId: todo.id, title: todo.title, categoryId: todo.categoryId, deadline: todo.deadline, stage,
      read: todo.readReminder?.deadline === todo.deadline && todo.readReminder.stage === stage,
    })
  }
  return result.sort((a, b) => Date.parse(a.deadline) - Date.parse(b.deadline) || a.todoId.localeCompare(b.todoId))
}
