import type { Workspace } from './models'
import type { Activity } from './activity-history'
import { requireCondition } from './errors'
import { dayBounds, unionMinutes } from './time'

export function shiftDate(date: string, days: number): string {
  const value = new Date(date + 'T12:00:00Z')
  value.setUTCDate(value.getUTCDate() + days)
  return value.toISOString().slice(0, 10)
}

export function weekStart(date: string, startsOn: number): string {
  const weekday = new Date(date + 'T12:00:00Z').getUTCDay()
  return shiftDate(date, -((weekday - startsOn + 7) % 7))
}

type Interval = [number, number]

export function weeklyReview(workspace: Workspace, date: string) {
  const { weekStartsOn, timeZone } = workspace.preferences
  const first = weekStart(date, weekStartsOn)
  const days = Array.from({ length: 7 }, (_, index) => {
    const key = shiftDate(first, index)
    // A calendar date may be skipped entirely in a workspace's time zone.
    let bounds: Interval | undefined
    try { bounds = dayBounds(key, timeZone) } catch { /* No instants on this day. */ }
    return { date: key, bounds, intervals: [] as Interval[], reference: [] as Interval[], logs: 0, todos: 0 }
  })
  const byCategory = new Map<string, Interval[]>()
  const bounds = days.flatMap(day => day.bounds ? [day.bounds] : [])
  requireCondition(bounds.length > 0, 'validation.invalidDate')
  const start = bounds[0]![0], end = bounds.at(-1)![1]
  for (const record of workspace.records) {
    const from = Math.max(start, Date.parse(record.startAt)), until = Math.min(end, Date.parse(record.endAt))
    if (from >= until) continue
    const intervals = byCategory.get(record.categoryId)
    if (intervals) intervals.push([from, until])
    else byCategory.set(record.categoryId, [[from, until]])
    for (const day of days) {
      if (!day.bounds) continue
      const clip: Interval = [Math.max(from, day.bounds[0]), Math.min(until, day.bounds[1])]
      if (clip[0] >= clip[1]) continue
      day.intervals.push(clip)
      if (record.timing === 'confirmed-reference') day.reference.push(clip)
    }
  }
  const events: Activity[] = []
  function count(at: string, field: 'logs' | 'todos') {
    const instant = Date.parse(at)
    if (instant < start || instant >= end) return
    const day = days.find(day => day.bounds && day.bounds[0] <= instant && instant < day.bounds[1])
    if (!day) return false
    day[field]++
    return true
  }
  for (const plan of workspace.plans) {
    const logs = plan.logs.filter(log => count(log.occurredAt, 'logs'))
    if (!logs.length) continue
    const names = new Map(plan.nodes.map(node => [node.id, node.title]))
    for (const log of logs) events.push({
      source: 'log', id: log.id, at: log.occurredAt, precision: log.timePrecision, content: log.content,
      planId: plan.id, taskId: log.taskId, title: (log.taskId && names.get(log.taskId)) || plan.title,
      context: log.taskId ? [plan.title] : [],
    })
  }
  for (const todo of workspace.todos) if (todo.completedAt && count(todo.completedAt, 'todos')) events.push({
    source: 'todo', id: todo.id, at: todo.completedAt, title: todo.title, content: todo.description,
    categoryId: todo.categoryId, context: todo.tags,
  })
  events.sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
  const daily = days.map(day => ({
    date: day.date, exists: Boolean(day.bounds), minutes: unionMinutes(day.intervals),
    reference: unionMinutes(day.reference), logs: day.logs, todos: day.todos,
  }))
  const categories = workspace.categories.map(category => ({ category, minutes: unionMinutes(byCategory.get(category.id) || []) }))
    .filter(item => item.minutes > 0).sort((a, b) => b.minutes - a.minutes)
  return {
    first, last: days[6]!.date, days: daily, categories, events,
    minutes: daily.reduce((sum, day) => sum + day.minutes, 0),
    reference: daily.reduce((sum, day) => sum + day.reference, 0),
    logs: daily.reduce((sum, day) => sum + day.logs, 0), todos: daily.reduce((sum, day) => sum + day.todos, 0),
  }
}
