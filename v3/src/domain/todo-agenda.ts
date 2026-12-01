import type { Todo, Workspace } from './models'
import { dateKey, dayBounds } from './time'
import { activeTodo } from './todos'

export type DueTodo = Todo & { deadline: string }

export function todoAgenda(workspace: Workspace, now: number) {
  const zone = workspace.preferences.timeZone
  const day = dateKey(new Date(now), zone)
  const [, tomorrow] = dayBounds(day, zone)
  const overdue: DueTodo[] = [], later: DueTodo[] = []
  let nextChange = tomorrow
  for (const todo of workspace.todos) {
    if (!activeTodo(todo) || !hasDeadline(todo)) continue
    const due = Date.parse(todo.deadline)
    if (due >= tomorrow) continue
    if (due <= now) overdue.push(todo)
    else {
      later.push(todo)
      nextChange = Math.min(nextChange, due)
    }
  }
  const byDeadline = (a: DueTodo, b: DueTodo) => Date.parse(a.deadline) - Date.parse(b.deadline) || a.id.localeCompare(b.id)
  return { day, overdue: overdue.sort(byDeadline), later: later.sort(byDeadline), nextChange }
}

function hasDeadline(todo: Todo): todo is DueTodo {
  return todo.deadline !== undefined
}
