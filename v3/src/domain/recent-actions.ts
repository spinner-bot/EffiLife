import type { TimeRecord, Workspace } from './models'

export type RecentAction = Pick<TimeRecord, 'id' | 'title' | 'categoryId'>

export function recentStandaloneActions(workspace: Workspace, categoryId?: string): RecentAction[] {
  // Older archives may link a time record only from its to-do.
  const todoRecords = new Set(workspace.todos.flatMap(todo => todo.recordIds))
  const latest = new Map<string, { action: RecentAction; end: number }>()
  for (const record of workspace.records) {
    if (record.planId || record.taskId || record.logId || record.todoId || todoRecords.has(record.id)) continue
    if (categoryId && record.categoryId !== categoryId) continue
    const title = record.title.trim()
    if (!title) continue
    const key = JSON.stringify([record.categoryId, title])
    const end = Date.parse(record.endAt)
    const previous = latest.get(key)
    if (!previous || end > previous.end) latest.set(key, { action: { id: record.id, title, categoryId: record.categoryId }, end })
  }
  return [...latest.values()].sort((a, b) => b.end - a.end).slice(0, 4).map(entry => entry.action)
}
