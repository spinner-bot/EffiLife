import type { Todo, TodoRecurrence } from './models'
import { dateKey, localTimestamp, validDay, zonedInstant } from './time'
import { requireCondition } from './errors'

export function assertRecurrence(value: TodoRecurrence): void {
  requireCondition(value && ['day', 'week', 'month'].includes(value.frequency) && Number.isSafeInteger(value.interval) && value.interval > 0, 'validation.invalidRecurrence')
  requireCondition(value.anchorDay === undefined || Number.isInteger(value.anchorDay) && value.anchorDay >= 1 && value.anchorDay <= 31, 'validation.invalidRecurrence')
}
function resolveLocal(date: string, clock: string, zone: string): string | undefined {
  // If a spring transition removes the local clock time, use the first valid
  // minute after it; never silently convert it to a different calendar date.
  const local = date + 'T' + clock
  try { return zonedInstant(local, zone) } catch { /* Fall through for a missing clock time. */ }
  if (!validDay(date, zone)) return undefined
  const desired = Date.parse(local.slice(0, 16) + ':00Z')
  const end = Date.parse(date + 'T23:59:00Z')
  for (let instant = desired + 60000; instant <= end; instant += 60000) {
    const minute = new Date(instant).toISOString().slice(0, 16)
    try { return zonedInstant(minute, zone) } catch { /* Try the next local minute. */ }
  }
  return undefined
}
export function nextTodoOccurrence(todo: Pick<Todo, 'deadline' | 'startAt' | 'recurrence' | 'recurrenceBaseDeadline'>, completedAt: string, timeZone: string) {
  const rule = todo.recurrence
  if (!rule) return undefined
  assertRecurrence(rule)
  const base = todo.recurrenceBaseDeadline || todo.deadline || todo.startAt
  const date = dateKey(base, timeZone), today = dateKey(completedAt, timeZone)
  const [year, month, day] = date.split('-').map(Number) as [number, number, number]
  const [nowYear, nowMonth] = today.split('-').map(Number) as [number, number]
  const clock = localTimestamp(base, timeZone).slice(11)
  const anchorDay = rule.anchorDay || day
  const stepDays = rule.interval * (rule.frequency === 'week' ? 7 : 1)
  let steps = rule.frequency === 'month'
    ? Math.max(1, Math.floor(((nowYear - year) * 12 + nowMonth - month) / rule.interval))
    : Math.max(1, Math.floor((Date.parse(today + 'T12:00:00Z') - Date.parse(date + 'T12:00:00Z')) / 86400000 / stepDays))
  for (let attempt = 0; attempt < 3; attempt++, steps++) {
    let target: Date
    if (rule.frequency === 'month') {
      const start = new Date(Date.UTC(year, month - 1 + steps * rule.interval, 1, 12))
      const last = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0, 12)).getUTCDate()
      target = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), Math.min(anchorDay, last), 12))
    } else target = new Date(Date.parse(date + 'T12:00:00Z') + steps * stepDays * 86400000)
    requireCondition(Number.isFinite(target.getTime()) && target.getUTCFullYear() <= 9999, 'validation.invalidRecurrence')
    const at = resolveLocal(target.toISOString().slice(0, 10), clock, timeZone)
    if (at && Date.parse(at) > Date.parse(completedAt)) return { at, recurrence: { ...rule, anchorDay: rule.frequency === 'month' ? anchorDay : undefined } }
  }
  requireCondition(false, 'validation.invalidRecurrence')
}

