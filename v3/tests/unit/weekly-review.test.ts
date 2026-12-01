import { expect, it } from 'vitest'
import { emptyWorkspace } from '../../src/domain/initial'
import { dailyReview, weeklyReview } from '../../src/domain/weekly-review'
import type { Workspace } from '../../src/domain/models'

function record(state: Workspace, startAt: string, endAt: string, categoryId = 'work', reference = false) {
  state.records.push({ id: 'r' + state.records.length, title: 'Focus', note: '', startAt, endAt, categoryId, source: 'manual', timing: reference ? 'confirmed-reference' : 'actual' })
}

it('clips week edges, merges simultaneous intervals, and counts genuine events separately', () => {
  const state = emptyWorkspace('3.3.0', '2026-03-06T12:00:00Z', 'America/New_York')
  record(state, '2026-03-02T04:50:00Z', '2026-03-02T05:15:00Z')
  record(state, '2026-03-08T06:30:00Z', '2026-03-08T07:30:00Z')
  record(state, '2026-03-08T07:00:00Z', '2026-03-08T08:00:00Z', 'study', true)
  record(state, '2026-03-09T03:50:00Z', '2026-03-09T04:10:00Z')
  const at = '2026-03-08T12:00:00Z'
  state.plans.push({ id: 'p', title: 'Read', nodes: [], createdAt: at, updatedAt: at, description: '',
    logs: [{ id: 'l', kind: 'progress', content: 'Read next chapter', recordIds: [], occurredAt: at,
      timingReference: { startAt: '2026-03-01T12:00:00Z', endAt: at, minutes: 10080, source: 'previous-observation', anchorId: 'old' } }] })
  const report = weeklyReview(state, '2026-03-06')
  expect([report.first, report.last]).toEqual(['2026-03-02', '2026-03-08'])
  expect(report).toMatchObject({ minutes: 115, reference: 60, logs: 1, todos: 0 })
  expect(report.days.map(day => day.minutes)).toEqual([15, 0, 0, 0, 0, 0, 100])
  const sunday = dailyReview(state, '2026-03-08')
  expect(sunday).toMatchObject({ ...report.days[6], minutes: 100, reference: 60, logs: 1, todos: 0 })
  expect(sunday.events).toEqual(report.events)
  expect(report.categories.map(entry => [entry.category.id, entry.minutes])).toEqual([['work', 85], ['study', 60]])
  state.preferences.weekStartsOn = 0
  expect(weeklyReview(state, '2026-03-08')).toMatchObject({ first: '2026-03-08', minutes: 110 })
})

it('retains the weekday grid across a skipped local date and year boundary', () => {
  const state = emptyWorkspace('3.3.0', undefined, 'Pacific/Apia')
  record(state, '2011-12-30T09:45:00Z', '2011-12-30T10:15:00Z')
  const report = weeklyReview(state, '2012-01-01')
  expect(report.days.map(day => day.minutes)).toEqual([0, 0, 0, 15, 0, 15, 0])
  expect(report.days[4]).toMatchObject({ date: '2011-12-30', exists: false })
  expect(report.minutes).toBe(30)
  expect(dailyReview(state, '2011-12-29').minutes).toBe(15)
  expect(() => dailyReview(state, '2011-12-30')).toThrow()
  expect(dailyReview(state, '2011-12-31').minutes).toBe(15)
})
