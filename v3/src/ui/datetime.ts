import { dayBounds, zonedInstant } from '../domain/time'

export function dateTimeInput(value: string, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date(value))
  const field = (name: string) => parts.find(part => part.type === name)!.value
  return field('year') + '-' + field('month') + '-' + field('day') + 'T' + field('hour') + ':' + field('minute')
}
export function editedRecordInstant(value: string, original: string, timeZone: string): string {
  if (value === dateTimeInput(original, timeZone)) return original
  return zonedInstant(value, timeZone, original)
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
export function parseDateTimeInput(value: string, timeZone: string): string {
  return zonedInstant(value, timeZone)
}

