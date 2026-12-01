import { expect, it } from 'vitest'
import { emptyWorkspace } from '../../src/domain/initial'
import type { Plan, TimeRecord } from '../../src/domain/models'
import { monthlyReview, weeklyReview } from '../../src/domain/weekly-review'

const at = '2026-11-01T06:30:00Z'
function plan(id: string): Plan {
  return { id, title: 'Review', description: '', createdAt: at, updatedAt: at, nodes: [], logs: [] }
}
function record(id: string, planId: string | undefined, startAt: string, endAt: string, timing: TimeRecord['timing'] = 'actual'): TimeRecord {
  return { id, title: id, planId, startAt, endAt, timing, source: 'manual', categoryId: 'work', note: '' }
}

it('preserves the repeated hour, independent plan overlaps, sub-minute precision and pure untimed progress', () => {
  const ws = emptyWorkspace('3.2.6', at, 'America/New_York')
  const a = plan('a'), b = plan('b'), c = plan('c')
  c.archivedAt = at
  c.logs.push({ id: 'note', occurredAt: at, content: 'Waiting for confirmation', kind: 'progress', recordIds: [],
    timingReference: { startAt: '2026-10-31T06:30:00Z', endAt: at, minutes: 1440, source: 'previous-observation', anchorId: 'old' } })
  ws.plans.push(a, b, c, plan('empty'))
  ws.records.push(record('actual','a','2026-11-01T05:00:00.500Z',at),
    record('ref','a','2026-11-01T06:00:00Z','2026-11-01T06:45:00.500Z','confirmed-reference'),
    record('parallel','b','2026-11-01T05:45:00Z','2026-11-01T06:25:00Z'),
    record('independent',undefined,'2026-11-01T06:45:00.500Z','2026-11-01T07:00:00.500Z'))
  const original = JSON.stringify(ws)
  const report = monthlyReview(ws, '2026-11')
  expect(report.minutes).toBe(120)
  expect(report.plans.map(p => p.plan.id)).toEqual(['a','c','b'])
  expect(report.plans[0]).toMatchObject({ minutes: 105, overlap: 30, reference: 45 + 0.5 / 60, untimed: 0 })
  expect(report.plans[1]).toMatchObject({ minutes: 0, sources: [], untimed: 1, logs: [{ log: { id: 'note' } }] })
  expect(report.plans[2]?.minutes).toBe(40)
  expect(JSON.stringify(ws)).toBe(original)
})

it('clips recorded time and places its log by its own instant across a skipped day and a month boundary', () => {
  const ws = emptyWorkspace('3.2.6', at, 'Pacific/Apia')
  const a = plan('a')
  ws.plans.push(a)
  const edge = '2011-12-31T10:00:00Z' // January 1 in Apia
  const entry = record('edge','a','2011-12-31T09:50:00Z',edge)
  entry.logId = 'attached'
  a.logs.push({ id: 'attached', occurredAt: edge, kind: 'completion', content: 'Filed', recordIds: [entry.id], timePrecision: 'date' })
  ws.records.push(entry)
  expect(monthlyReview(ws, '2011-12').plans[0]).toMatchObject({ minutes: 10, logs: [] })
  const january = monthlyReview(ws, '2012-01').plans[0]
  expect(january).toMatchObject({ minutes: 0, untimed: 0, logs: [{ log: { id: 'attached', timePrecision: 'date' } }], sources: [] })
  expect(weeklyReview(ws, '2011-12-31').plans[0]).toMatchObject({ minutes: 10, untimed: 0, logs: [{ log: { id: 'attached' } }] })
  ws.preferences.weekStartsOn = 0
  expect(weeklyReview(ws, '2012-01-01').plans[0]?.minutes).toBe(0)
  expect(weeklyReview(ws, '2012-01-11').plans).toEqual([])
})
