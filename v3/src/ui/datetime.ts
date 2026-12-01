import { dayBounds, localTimestamp, zonedInstant } from '../domain/time'

export function dateTimeInput(value: string, timeZone: string): string {
  return localTimestamp(value, timeZone).slice(0, 16)
}
export function defaultRecordEnd(now: string, timeZone: string, date?: string): string {
  const local = dateTimeInput(now, timeZone)
  if (!date || local.startsWith(date + 'T')) return local
  const suggested = date + local.slice(10)
  try {
    zonedInstant(suggested, timeZone)
    return suggested
  } catch {
    // The current clock time may fall inside a DST gap on the selected day.
    return dateTimeInput(new Date(dayBounds(date, timeZone)[0]).toISOString(), timeZone)
  }
}
export function parseDateTimeInput(value: string, timeZone: string, original?: string): string {
  if (original && value === dateTimeInput(original, timeZone)) return original
  return zonedInstant(value, timeZone, original)
}

