import type { ProgressLog } from '../../domain/models'
import { dateKey } from '../../domain/time'
import { calendarDate, clock, t } from '../../i18n'

export function logDateLabel(log: ProgressLog, zone: string) {
  const day = calendarDate(dateKey(log.occurredAt, zone), { year: 'numeric' })
  if (log.timePrecision === 'date') return day
  const time = clock(log.occurredAt, zone)
  const label = log.timePrecision === 'hour' ? t('common.approxHour', { hour: time.split(':')[0]! }) : time
  return day + ' · ' + label
}
