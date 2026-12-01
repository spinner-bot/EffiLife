import type { ProgressLog, TimeRecord, Workspace } from './models'
import type { Activity } from './activity-history'
import { requireCondition } from './errors'
import { calendarMonth } from './calendar-month'
import { calendarDays, calendarWeek } from './calendar-week'
import { dayBounds, intervalTimeTotals, unionMinutes } from './time'

type Interval = [number, number]
export interface PeriodRecordSource { record: TimeRecord; interval: Interval }

export interface PlanLogSource { log: ProgressLog; title: string }
interface PeriodSources {
  categories: Map<string, PeriodRecordSource[]>
  plans: Map<string, PeriodRecordSource[]>
  logs: Map<string, PlanLogSource[]>
}

function appendSource<T>(index: Map<string, T[]>, key: string, source: T) {
  const group = index.get(key)
  if (group) group.push(source)
  else index.set(key, [source])
}

function summarizeDays(workspace: Workspace, calendar: ReturnType<typeof calendarDays>, index?: PeriodSources) {
  const days = calendar.map(day => ({
    ...day, intervals: [] as Interval[], reference: [] as Interval[], logs: 0, todos: 0,
  }))
  const bounds = days.flatMap(day => day.bounds ? [day.bounds] : [])
  requireCondition(bounds.length > 0, 'validation.invalidDate')
  const start = bounds[0]![0], end = bounds.at(-1)![1]
  for (const record of workspace.records) {
    const from = Math.max(start, Date.parse(record.startAt)), until = Math.min(end, Date.parse(record.endAt))
    if (from >= until) continue
    if (index) {
      const source: PeriodRecordSource = { record, interval: [from, until] }
      appendSource(index.categories, record.categoryId, source)
      if (record.planId) appendSource(index.plans, record.planId, source)
    }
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
    for (const log of logs) {
      const title = (log.taskId && names.get(log.taskId)) || plan.title
      events.push({ source: 'log', id: log.id, at: log.occurredAt, precision: log.timePrecision, content: log.content,
        planId: plan.id, taskId: log.taskId, title, context: log.taskId ? [plan.title] : [] })
      if (index) appendSource(index.logs, plan.id, { log, title })
    }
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
  return { days: daily, events }
}

export function dailyReview(workspace: Workspace, date: string) {
  const bounds = dayBounds(date, workspace.preferences.timeZone)
  const { days, events } = summarizeDays(workspace, [{ date, bounds }])
  return { ...days[0]!, events }
}

function sourceTotals(sources: PeriodRecordSource[]) {
  const intervals = sources.map(source => source.interval)
  const references = sources.filter(source => source.record.timing === 'confirmed-reference').map(source => source.interval)
  return intervalTimeTotals(intervals, references)
}

function periodReview(workspace: Workspace, calendar: ReturnType<typeof calendarDays>) {
  const index: PeriodSources = { categories: new Map(), plans: new Map(), logs: new Map() }
  const { days, events } = summarizeDays(workspace, calendar, index)
  const categories = workspace.categories.flatMap(category => {
    const sources = index.categories.get(category.id)
    if (!sources) return []
    return [{ category, sources, ...sourceTotals(sources) }]
  }).sort((a, b) => b.minutes - a.minutes)
  const plans = workspace.plans.flatMap(plan => {
    const sources = index.plans.get(plan.id) || [], logs = index.logs.get(plan.id) || []
    if (!sources.length && !logs.length) return []
    logs.sort((a, b) => Date.parse(b.log.occurredAt) - Date.parse(a.log.occurredAt) || a.log.id.localeCompare(b.log.id))
    const latest = sources.reduce((at, source) => Math.max(at, source.interval[1]), logs[0] ? Date.parse(logs[0].log.occurredAt) : -Infinity)
    return [{ plan, sources, logs, latest, untimed: logs.filter(({ log }) => !log.recordIds.length).length, ...sourceTotals(sources) }]
  }).sort((a, b) => b.latest - a.latest)
  return {
    first: days[0]!.date, last: days.at(-1)!.date, days, categories, plans, events,
    minutes: days.reduce((sum, day) => sum + day.minutes, 0),
    reference: days.reduce((sum, day) => sum + day.reference, 0),
    logs: days.reduce((sum, day) => sum + day.logs, 0), todos: days.reduce((sum, day) => sum + day.todos, 0),
  }
}

export function weeklyReview(workspace: Workspace, date: string) {
  const { weekStartsOn, timeZone } = workspace.preferences
  return periodReview(workspace, calendarWeek(date, weekStartsOn, timeZone))
}

export function monthlyReview(workspace: Workspace, month: string) {
  return periodReview(workspace, calendarMonth(month, workspace.preferences.timeZone))
}
