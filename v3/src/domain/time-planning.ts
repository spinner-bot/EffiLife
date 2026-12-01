import type { Workspace, TimePlan, TimePlanning, TimeRule } from './models'
import { dayBounds, intervalsForDate, recordedMinutes, unionMinutes } from './time'

export function planningOf(workspace: Workspace): TimePlanning {
  return workspace.timePlanning || { plans: [], rules: [], overrides: {} }
}

export function availableTimePlanName(plans: TimePlan[], base: string): string {
  const used = new Set(plans.map(plan => plan.name.trim()))
  let candidate = base
  for (let number = 2; used.has(candidate); number++) candidate = `${base} (${number})`
  return candidate
}

function matchesRange(value: string, target: number): boolean {
  return value.split(',').some(part => {
    const [start, end = start] = part.trim().split('-').map(Number)
    return Number.isInteger(start) && Number.isInteger(end) && target >= start! && target <= end!
  })
}
export function validRule(kind: TimeRule['kind'], value: string): boolean {
  if (kind === 'default') return true
  if (kind === 'month_week') return /^[1-5]-[1-7]$/.test(value)
  if (kind === 'year') return value.split(',').every(part => {
    const date = part.trim()
    if (!/^\d{2}-\d{2}$/.test(date)) return false
    const parsed = new Date('2024-' + date + 'T12:00:00Z')
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(5, 10) === date
  })
  if (kind !== 'week' && kind !== 'month') return false
  const maximum = kind === 'week' ? 7 : 12
  return value.split(',').every(part => {
    if (!/^\s*\d{1,2}(?:\s*-\s*\d{1,2})?\s*$/.test(part)) return false
    const [start, end = start] = part.split('-').map(Number)
    return start! >= 1 && end! <= maximum && start! <= end!
  })
}
export function matchesRule(rule: TimeRule, date: string): boolean {
  const day = new Date(date + 'T12:00:00Z')
  const weekday = day.getUTCDay() || 7
  switch (rule.kind) {
    case 'week': return matchesRange(rule.value, weekday)
    case 'month': return matchesRange(rule.value, day.getUTCMonth() + 1)
    case 'year': return rule.value.split(',').map(item => item.trim()).includes(date.slice(5))
    case 'month_week': return rule.value === Math.floor((day.getUTCDate() - 1) / 7 + 1) + '-' + weekday
    default: return false
  }
}
export function resolveTimePlan(workspace: Workspace, date: string) {
  const planning = planningOf(workspace)
  const override = planning.overrides[date]
  if (override) return planning.plans.find(plan => plan.id === override)
  const rule = planning.rules.find(item => item.kind !== 'default' && matchesRule(item, date)) || [...planning.rules].reverse().find(item => item.kind === 'default')
  return planning.plans.find(plan => plan.id === rule?.planId) || planning.plans[0]
}

export function timePlanSummary(workspace: Workspace, date: string, now: string) {
  const plan = resolveTimePlan(workspace, date)
  if (!plan) return undefined
  const zone = workspace.preferences.timeZone
  const [start, end] = dayBounds(date, zone)
  const availableEnd = Math.max(start, Math.min(end, Date.parse(now)))
  const observed = intervalsForDate(workspace.records, date, zone).map(([from, until]) => [from, Math.min(until, availableEnd)] as [number, number]).filter(([from, until]) => until > from)
  const background = plan.mode === 'partition' ? Math.max(0, (availableEnd - start) / 60000 - unionMinutes(observed)) : 0
  const items = plan.items.map(item => {
    const actual = recordedMinutes(workspace.records.filter(record => record.categoryId === item.categoryId), date, zone)
    const derived = item.categoryId === plan.backgroundCategoryId ? background : 0
    return { ...item, actual, derived, total: actual + derived }
  })
  const target = items.reduce((sum, item) => sum + item.minutes, 0)
  const contribution = Math.min(
    items.reduce((sum, item) => sum + Math.min(item.total, item.minutes), 0),
    recordedMinutes(workspace.records, date, zone) + background,
  )
  return { plan, items, target, background, progress: target > 0 ? contribution / target * 100 : 0 }
}
