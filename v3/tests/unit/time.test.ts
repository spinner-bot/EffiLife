import { describe, expect, it } from 'vitest'
import { localTimeOccurrences, adjacentDay, validDay, dayBounds, dateKey, minutesBetween, overlapMinutes, recordedMinutes, referenceFor } from '../../src/domain/time'
import { emptyWorkspace } from '../../src/domain/initial'
import type { TimeRecord } from '../../src/domain/models'

import { defaultRecordEnd, parseDateTimeInput } from '../../src/ui/datetime'

it('walks local day boundaries across leap and skipped days', () => {
  expect(adjacentDay('2024-03-01', -1, 'Asia/Shanghai')).toBe('2024-02-29')
  expect(adjacentDay('2011-12-29', 1, 'Pacific/Apia')).toBe('2011-12-31')
  expect(adjacentDay('2011-12-31', -1, 'Pacific/Apia')).toBe('2011-12-29')
  expect(validDay('2011-12-30', 'Pacific/Apia')).toBeUndefined()
  expect(validDay(['2024-03-01'], 'UTC')).toBeUndefined()
})

it('suggests a valid local end on a historical date, including a missing clock hour', () => {
  const now = '2026-03-07T07:30:00Z'
  expect(defaultRecordEnd(now, 'America/New_York')).toBe('2026-03-07T02:30')
  expect(defaultRecordEnd(now, 'America/New_York', '2026-03-06')).toBe('2026-03-06T02:30')
  expect(defaultRecordEnd(now, 'America/New_York', '2026-03-08')).toBe('2026-03-08T00:00')
})

it('preserves seconds and the original side of an hour or half-hour fold', () => {
  const zone = 'America/New_York'
  const early = '2026-11-01T05:15:18.400Z', late = '2026-11-01T06:15:18.400Z'
  expect(parseDateTimeInput('2026-11-01T01:15', zone, late)).toBe(late)
  expect(parseDateTimeInput('2026-11-01T01:20', zone, early)).toBe('2026-11-01T05:20:00.000Z')
  expect(parseDateTimeInput('2026-11-01T01:20', zone, late)).toBe('2026-11-01T06:20:00.000Z')
  expect(parseDateTimeInput('2026-04-05T01:40', 'Australia/Lord_Howe', '2026-04-04T15:05:18Z')).toBe('2026-04-04T15:10:00.000Z')
})
it('accepts a changed seasonal offset and rejects nonexistent edited times', () => {
  const original = '2026-01-12T07:15:18.400Z', zone = 'America/New_York'
  expect(parseDateTimeInput('2026-07-15T02:15', zone, original)).toBe('2026-07-15T06:15:00.000Z')
  expect(() => parseDateTimeInput('2026-03-08T02:15', zone, original)).toThrow('validation.invalidTime')
  expect(() => parseDateTimeInput('2026-02-31T02:15', zone, original)).toThrow('validation.invalidTime')
})

function record(startAt: string, endAt: string, id = startAt): TimeRecord {
  return { id, title: 'Activity', note: '', categoryId: 'life', startAt, endAt, timing: 'actual', source: 'manual' }
}

describe('actual time accounting', () => {
  it('counts overlapping intervals once for the whole day', () => {
    const rows = [record('2026-11-11T01:00:00Z', '2026-11-11T02:00:00Z'), record('2026-11-11T01:30:00Z', '2026-11-11T02:30:00Z')]
    expect(recordedMinutes(rows, '2026-11-11', 'Asia/Shanghai')).toBe(90)
    expect(overlapMinutes(rows, '2026-11-11', 'Asia/Shanghai')).toBe(30)
  })
  it('splits a cross-midnight record in the selected timezone', () => {
    const rows = [record('2026-11-11T15:30:00Z', '2026-11-11T16:30:00Z')]
    expect(recordedMinutes(rows, '2026-11-11', 'Asia/Shanghai')).toBe(30)
    expect(recordedMinutes(rows, '2026-11-12', 'Asia/Shanghai')).toBe(30)
    expect(dateKey(rows[0]!.startAt, 'Asia/Shanghai')).toBe('2026-11-11')
  })
  it('uses actual daylight-saving day boundaries', () => {
    const [start, end] = dayBounds('2026-03-08', 'America/New_York')
    expect((end - start) / 3600000).toBe(23)
    const [fallStart, fallEnd] = dayBounds('2026-11-01', 'America/New_York')
    expect((fallEnd - fallStart) / 3600000).toBe(25)
  })
  it('handles the full day without records', () => {
    expect(recordedMinutes([], '2026-11-11', 'Asia/Shanghai')).toBe(0)
  })
  it.each([
    ['America/Santiago', '2026-09-06', '2026-09-06T04:00:00Z', '2026-09-07T03:00:00Z', '2026-09-05'],
    ['America/Havana', '2026-03-08', '2026-03-08T05:00:00Z', '2026-03-09T04:00:00Z', '2026-03-07'],
  ])('starts %s at its first existing local time on %s', (zone, date, start, end, previous) => {
    expect(dayBounds(date!, zone!)).toEqual([Date.parse(start!), Date.parse(end!)])
    expect(dayBounds(previous!, zone!)[1]).toBe(Date.parse(start!))
    expect(recordedMinutes([record(start!, end!)], date!, zone!)).toBe(23 * 60)
  })
  it('uses the first midnight when midnight occurs twice', () => {
    expect(dayBounds('2026-11-01', 'America/Havana')).toEqual([Date.parse('2026-11-01T04:00:00Z'), Date.parse('2026-11-02T05:00:00Z')])
  })
  it('ends the prior day at a skipped calendar date boundary without inventing that day', () => {
    expect(dayBounds('2011-12-29', 'Pacific/Apia')).toEqual([Date.parse('2011-12-29T10:00:00Z'), Date.parse('2011-12-30T10:00:00Z')])
    expect(() => dayBounds('2011-12-30', 'Pacific/Apia')).toThrow('validation.invalidDate')
  })
  it('rejects invalid times and reversed intervals', () => {
    expect(() => minutesBetween('wrong', '2026-11-11T01:00:00Z')).toThrow('validation.invalidTime')
    expect(() => minutesBetween('2026-11-11T02:00:00Z', '2026-11-11T01:00:00Z')).toThrow('validation.timeOrder')
  })
  it('offers both real occurrences for a clock fold and rejects a skipped local minute', () => {
    expect(localTimeOccurrences('2026-11-01T01:30', 'America/New_York')).toEqual(['2026-11-01T05:30:00.000Z', '2026-11-01T06:30:00.000Z'])
    expect(localTimeOccurrences('2026-04-05T01:45', 'Australia/Lord_Howe')).toEqual(['2026-04-04T14:45:00.000Z', '2026-04-04T15:15:00.000Z'])
    expect(localTimeOccurrences('2026-04-10T09:00', 'Asia/Shanghai')).toEqual(['2026-04-10T01:00:00.000Z'])
    expect(() => localTimeOccurrences('2026-03-08T02:30', 'America/New_York')).toThrow('validation.invalidTime')
  })
  it('does not manufacture references without a previous observation', () => {
    expect(referenceFor(emptyWorkspace('3.0.0'), '2026-11-11T01:00:00Z')).toBeUndefined()
  })
})

