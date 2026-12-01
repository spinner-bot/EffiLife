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

it('keeps logged progress independent of attached time, unconfirmed estimates and reopened to-dos', () => {
  const at = '2026-04-08T16:00:00Z'
  const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  record(state, '2026-04-08T15:50:00Z', '2026-04-08T16:30:00Z')
  record(state, '2026-04-08T16:10:00Z', '2026-04-08T16:40:00Z', 'study', true)
  state.plans.push({ id: 'p', title: 'Draft', nodes: [], description: '', createdAt: at, updatedAt: at, archivedAt: at,
    logs: [{ id: 'l', kind: 'progress', content: 'Proofread', recordIds: ['r0'], occurredAt: at, timePrecision: 'date',
      timingReference: { startAt: '2026-04-01T16:00:00Z', endAt: at, minutes: 10080, source: 'previous-observation', anchorId: 'old' } }] })
  Object.assign(state.records[0]!, { planId: 'p', logId: 'l' })
  state.todos.push({ id: 't', title: 'Collect', description: '', createdAt: at, updatedAt: at, startAt: at, completedAt: at,
    categoryId: 'work', priorityRank: 0, urgent: false, important: false, estimatedMinutes: 60, status: 'completed', tags: [], recordIds: [] })
  const before = JSON.stringify(state)
  const day = dailyReview(state, '2026-04-09')
  expect(day).toMatchObject({ minutes: 40, reference: 30, logs: 1, todos: 1 })
  expect(day.events).toMatchObject([{ id: 'l', planId: 'p', precision: 'date', content: 'Proofread' }, { id: 't', source: 'todo' }])
  expect(dailyReview(state, '2026-04-08')).toMatchObject({ minutes: 10, reference: 0, logs: 0, todos: 0, events: [] })
  expect(dailyReview(state, '2026-04-10')).toMatchObject({ minutes: 0, reference: 0, logs: 0, todos: 0, events: [] })
  expect(JSON.stringify(state)).toBe(before)
  state.records = []
  state.plans[0]!.logs[0]!.recordIds = []
  delete state.todos[0]!.completedAt
  state.todos[0]!.status = 'pending'
  expect(dailyReview(state, '2026-04-09')).toMatchObject({ minutes: 0, reference: 0, logs: 1, todos: 0 })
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
