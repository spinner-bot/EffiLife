import { expect, it } from 'vitest'
import { calendarMonth, validMonth, adjacentMonth } from '../../src/domain/calendar-month'
import { emptyWorkspace } from '../../src/domain/initial'
import { monthlyReview } from '../../src/domain/weekly-review'

it('uses civil months independently of week start and handles leap days and year changes', () => {
  expect(calendarMonth('2024-02', 'UTC')).toHaveLength(29)
  expect(calendarMonth('2025-02', 'UTC')).toHaveLength(28)
  expect(adjacentMonth('2024-12', 1)).toBe('2025-01')
  expect(adjacentMonth('2025-01', -1)).toBe('2024-12')
  expect(adjacentMonth('9999-12', 1)).toBeUndefined()
  expect(adjacentMonth('0001-01', -1)).toBeUndefined()
  for (const value of ['2025-13', '2024-00', '2024-2', '0000-01', '2024-02-15', null, ['2024-04']]) expect(validMonth(value)).toBeUndefined()
  expect(() => calendarMonth('2024-13', 'UTC')).toThrow()
})

it('clips both month edges in the workspace zone and counts a repeated hour only by elapsed time', () => {
  const at = '2026-11-01T06:15:00Z'
  const state = emptyWorkspace('3.2.6', at, 'America/New_York')
  const record = { title: '校样', categoryId: 'work', source: 'archive' as const, timing: 'actual' as const, note: '' }
  state.records.push({ ...record, id: 'start', startAt: '2026-11-01T03:50:00Z', endAt: '2026-11-01T04:10:00Z' },
    { ...record, id: 'fold', startAt: '2026-11-01T05:15:00Z', endAt: at },
    { ...record, id: 'confirmed', startAt: '2026-11-01T05:45:00Z', endAt: at, timing: 'confirmed-reference', categoryId: 'study' },
    { ...record, id: 'edge', startAt: '2026-12-01T04:40:00Z', endAt: '2026-12-01T05:05:00Z' })
  state.plans.push({ id: 'p', title: '校样', description: '', createdAt: at, updatedAt: at, nodes: [], logs: [
    { id: 'progress', kind: 'progress', content: '完成了首轮核对', occurredAt: at, recordIds: [] },
    { id: 'december', kind: 'progress', content: '十二月的进展', occurredAt: '2026-12-01T05:00:00Z', recordIds: [] }] })
  state.todos.push({ id: 'finished', title: '交稿', description: '', createdAt: at, updatedAt: at, startAt: at, completedAt: at,
    status: 'completed', categoryId: 'life', tags: [], recordIds: [], urgent: false, important: false, estimatedMinutes: 0, priorityRank: 0 })
  const month = monthlyReview(state, '2026-11')
  expect(month).toMatchObject({ minutes: 90, reference: 30, first: '2026-11-01', last: '2026-11-30', logs: 1, todos: 1 })
  expect(month.days[0]).toMatchObject({ minutes: 70, logs: 1, todos: 1 })
  expect(month.days.at(-1)?.minutes).toBe(20)
  expect(month.categories.map(value => [value.category.id, value.minutes])).toEqual([['work', 90], ['study', 30]])
  expect(monthlyReview(state, '2026-12')).toMatchObject({ minutes: 5, logs: 1, todos: 0 })
  expect(monthlyReview(state, '2026-09')).toMatchObject({ minutes: 0, logs: 0, todos: 0, categories: [] })
})

it('explains clipped category totals, repeated hours and reference overlap from original records', () => {
  const state = emptyWorkspace('3.2.6', '2026-12-01T20:00:00Z', 'America/New_York')
  const fields = { title: '审读', categoryId: 'study', source: 'archive' as const, timing: 'actual' as const, note: '' }
  state.records = [
    { ...fields, id: 'inside', startAt: '2026-11-01T05:30:00Z', endAt: '2026-11-01T06:30:00Z' },
    { ...fields, id: 'reference', timing: 'confirmed-reference', startAt: '2026-11-01T05:45:00Z', endAt: '2026-11-01T06:15:00Z' },
    { ...fields, id: 'also', startAt: '2026-11-01T05:45:00Z', endAt: '2026-11-01T06:15:00Z' },
    { ...fields, id: 'edge', startAt: '2026-12-01T04:59:59.500Z', endAt: '2026-12-01T05:04:00Z' },
    { ...fields, id: 'next', startAt: '2026-12-01T05:00:00Z', endAt: '2026-12-01T05:30:00Z' },
  ]
  const category = monthlyReview(state, '2026-11').categories[0]!
  expect(category.minutes).toBeCloseTo(60 + 0.5 / 60, 8)
  expect(category).toMatchObject({ overlap: 60, reference: 30 })
  expect(category.sources.map(({ record }) => record.id)).toEqual(['inside', 'reference', 'also', 'edge'])
  const edge = category.sources.at(-1)!
  expect(edge.interval.map(value => new Date(value).toISOString())).toEqual(['2026-12-01T04:59:59.500Z', '2026-12-01T05:00:00.000Z'])
  expect(edge.record.endAt).toBe('2026-12-01T05:04:00Z')
})

it('keeps a missing local day in the calendar without creating any time or events', () => {
  const state = emptyWorkspace('3.2.6', undefined, 'Pacific/Apia')
  state.records.push({ id: 'skip', title: '跨日', source: 'manual', timing: 'actual', categoryId: 'work', note: '',
    startAt: '2011-12-30T09:45:00Z', endAt: '2011-12-30T10:15:00Z' })
  const review = monthlyReview(state, '2011-12')
  expect(review.days.slice(-3).map(day => [day.date, day.exists, day.minutes])).toEqual([
    ['2011-12-29', true, 15], ['2011-12-30', false, 0], ['2011-12-31', true, 15],
  ])
  expect(review.minutes).toBe(30)
})
