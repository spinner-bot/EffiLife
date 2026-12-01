import { dayBounds } from './time'

export function shiftDate(date: string, days: number): string {
  const value = new Date(date + 'T12:00:00Z')
  value.setUTCDate(value.getUTCDate() + days)
  return value.toISOString().slice(0, 10)
}

export function weekStart(date: string, startsOn: number): string {
  const weekday = new Date(date + 'T12:00:00Z').getUTCDay()
  return shiftDate(date, -((weekday - startsOn + 7) % 7))
}

export function calendarDays(first: string, length: number, timeZone: string) {
  return Array.from({ length }, (_, index) => {
    const key = shiftDate(first, index)
    // A calendar date may be skipped entirely in a workspace's time zone.
    let bounds: [number, number] | undefined
    try { bounds = dayBounds(key, timeZone) } catch { /* No instants on this day. */ }
    return { date: key, bounds }
  })
}

export function calendarWeek(date: string, weekStartsOn: number, timeZone: string) {
  return calendarDays(weekStart(date, weekStartsOn), 7, timeZone)
}
