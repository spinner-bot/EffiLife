import { expect, it } from 'vitest'
import { emptyWorkspace } from '../../src/domain/initial'
import { planMinutes, planTaskReview } from '../../src/domain/selectors'
import { assertWorkspace } from '../../src/domain/validation'

it('isolates a plan and task even when names or node IDs recur and keeps untimed evidence', () => {
  const at = '2026-04-08T01:00:00Z'
  const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  const node = { kind: 'task' as const, title: 'Proofread', description: '', parentId: null, estimatedMinutes: 60 }
  for (const id of ['first', 'second']) {
    state.plans.push({ id, title: 'Proofs', description: '', createdAt: at, updatedAt: at,
      nodes: [{ ...node, id: 'a', order: 0 }, { ...node, id: 'b', order: 1 }],
      logs: [{ id: id + '-log', taskId: 'a', content: 'Checked references', kind: 'progress', occurredAt: at, timePrecision: 'date', recordIds: [],
        timingReference: { startAt: '2026-04-07T01:00:00Z', endAt: at, minutes: 1440, anchorId: 'previous', source: 'previous-observation' } }] })
  }
  state.records.push({ id: 'sibling', title: 'Proofread', categoryId: 'work', startAt: at, endAt: '2026-04-08T01:20:00Z',
    timing: 'confirmed-reference', source: 'manual', note: '', planId: 'first', taskId: 'b' },
    { id: 'other-plan', title: 'Proofread', categoryId: 'work', startAt: at, endAt: '2026-04-08T02:00:00Z',
      timing: 'actual', source: 'manual', note: '', planId: 'second', taskId: 'a' })
  assertWorkspace(state)
  const plan = state.plans[0]!
  expect(planTaskReview(state, plan, 'a')).toMatchObject({
    records: [], logs: [{ id: 'first-log', timePrecision: 'date' }], minutes: 0, reference: 0, overlap: 0,
  })
  expect(planTaskReview(state, plan, 'b')).toMatchObject({
    records: [{ id: 'sibling' }], logs: [], minutes: 20, reference: 20,
  })
  expect(planMinutes(state, plan)).toBe(20)
})
