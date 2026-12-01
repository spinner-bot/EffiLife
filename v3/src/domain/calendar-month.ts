import { requireCondition } from './errors'
import { calendarDays } from './calendar-week'

export function validMonth(value: unknown): string | undefined {
  return typeof value === 'string' && /^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(value) ? value : undefined
}

export function adjacentMonth(month: string, direction: -1 | 1) {
  requireCondition(validMonth(month), 'validation.invalidDate')
  const date = new Date(month + '-01T12:00:00Z')
  date.setUTCMonth(date.getUTCMonth() + direction)
  return validMonth(date.toISOString().slice(0, 7))
}

export function calendarMonth(month: string, timeZone: string) {
  requireCondition(validMonth(month), 'validation.invalidDate')
  const first = month + '-01'
  const last = new Date(first + 'T12:00:00Z')
  last.setUTCMonth(last.getUTCMonth() + 1, 0)
  return calendarDays(first, last.getUTCDate(), timeZone)
}
