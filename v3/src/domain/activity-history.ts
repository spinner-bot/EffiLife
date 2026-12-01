import { dayBounds } from './time'
import type { ProgressLog, TimeRecord, Workspace } from './models'

export type ActivitySource = 'record' | 'log' | 'todo'
export interface Activity {
  source: ActivitySource
  id: string
  at: string
  title: string
  content: string
  logContent?: string
  context: string[]
  categoryId?: string
  planId?: string
  taskId?: string
  minutes?: number
  timing?: TimeRecord['timing']
  precision?: ProgressLog['timePrecision']
}

export function activityHistory(workspace: Workspace): Activity[] {
  const entries: Activity[] = []
  const plans = new Map(workspace.plans.map(plan => [plan.id, plan]))
  const tasks = new Map(workspace.plans.map(plan => [plan.id, new Map(plan.nodes.map(node => [node.id, node.title]))]))
  const linkedLogText = new Map<string, string>()
  const todoByRecord = new Map<string, string>()
  for (const todo of workspace.todos) {
    for (const id of todo.recordIds) todoByRecord.set(id, todo.title)
    if (todo.completedAt) entries.push({
      source: 'todo', id: todo.id, at: todo.completedAt, title: todo.title,
      content: todo.description, categoryId: todo.categoryId, context: todo.tags,
    })
  }
  for (const plan of workspace.plans) {
    for (const log of plan.logs) {
      if (log.recordIds.length) {
        for (const id of log.recordIds) linkedLogText.set(id, log.content)
        continue
      }
      const task = log.taskId && tasks.get(plan.id)?.get(log.taskId)
      entries.push({
        source: 'log', id: log.id, at: log.occurredAt, precision: log.timePrecision,
        planId: plan.id, taskId: log.taskId, title: task || plan.title,
        context: task ? [plan.title] : [], content: log.content,
      })
    }
  }
  for (const record of workspace.records) {
    const plan = record.planId && plans.get(record.planId)
    const task = record.planId && record.taskId && tasks.get(record.planId)?.get(record.taskId)
    const context = [plan && plan.title, task, todoByRecord.get(record.id)]
      .filter((value): value is string => Boolean(value) && value !== record.title)
    const logContent = linkedLogText.get(record.id)
    entries.push({
      logContent: logContent !== record.note && logContent !== record.title ? logContent : undefined,
      source: 'record', id: record.id, at: record.endAt, title: record.title, content: record.note,
      context: [...new Set(context)], categoryId: record.categoryId, timing: record.timing,
      minutes: (Date.parse(record.endAt) - Date.parse(record.startAt)) / 60000,
    })
  }
  return entries.sort((a, b) => Date.parse(b.at) - Date.parse(a.at) || a.source.localeCompare(b.source) || a.id.localeCompare(b.id))
}

/** Half-open instants for an inclusive pair of local dates. */
export function historyDateBounds(since: string, until: string, timeZone: string): [number, number] | undefined {
  if (since && until && since > until) return undefined
  try {
    return [since ? dayBounds(since, timeZone)[0] : -Infinity, until ? dayBounds(until, timeZone)[1] : Infinity]
  } catch { return undefined }
}

export function matchesActivity(activity: Activity, query: string, source?: ActivitySource) {
  if (source && activity.source !== source) return false
  const needle = query.trim().toLocaleLowerCase()
  return !needle || [activity.title, activity.content, activity.logContent || '', ...activity.context]
    .some(text => text.toLocaleLowerCase().includes(needle))
}
