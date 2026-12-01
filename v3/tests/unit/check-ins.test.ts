import { expect, it } from 'vitest'
import { execute } from '../../src/domain/engine'
import { emptyWorkspace } from '../../src/domain/initial'
import { assertWorkspace } from '../../src/domain/validation'
import { checkInWeek } from '../../src/domain/check-ins'
import { exportArchive, inspectArchive } from '../../src/adapters/archive'
import type { WorkspaceCommand } from '../../src/domain/commands'

it('credits original local action days once, including independent progress without elapsed time', async () => {
  const at = '2026-11-30T14:00:00Z'
  let state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai'), sequence = 0
  function run(command: WorkspaceCommand) {
    const { workspace } = execute(state, { operationId: 'goal-' + ++sequence, command }, { now: at, id: () => 'id-' + ++sequence })
    assertWorkspace(workspace)
    state = workspace
  }
  state.plans.push({ id: 'work', title: 'Work project', description: '', createdAt: at, updatedAt: at, nodes: [], logs: [] })
  run({ type: 'recordAction', content: 'Finish after midnight', occurredAt: at, startAt: at, endAt: '2026-11-30T16:30:00Z', categoryId: 'work', planId: 'work' })
  run({ type: 'recordAction', content: 'Untimed progress', occurredAt: '2026-11-30T15:00:00Z', planId: 'work' })
  run({ type: 'recordAction', title: 'Other work', content: '', startAt: '2026-12-01T02:00:00Z', endAt: '2026-12-01T03:00:00Z', categoryId: 'work' })
  run({ type: 'setCheckInGoal', kind: 'plan', targetId: 'work', daysPerWeek: 1 })
  run({ type: 'setCheckInGoal', kind: 'category', targetId: 'work', daysPerWeek: 2 })
  run({ type: 'setCheckInGoal', kind: 'category', targetId: 'work', daysPerWeek: 3 })
  const report = checkInWeek(state, '2026-12-02')
  expect(report.goals).toHaveLength(2)
  expect(report.goals.map(item => item.count)).toEqual([1, 1])
  expect(report.goals[0]?.evidence[0]).toMatchObject({ source: 'log', title: 'Untimed progress' })
  expect(report.goals[0]?.evidence[1]).toBeUndefined()
  expect(report.goals[1]?.evidence[1]).toMatchObject({ source: 'record', title: 'Other work' })
  expect(report.goals[1]?.goal.daysPerWeek).toBe(3)
  expect(checkInWeek(state, '2026-11-29').goals.every(item => !item.count)).toBe(true)
  const { bytes } = await exportArchive(state, '3.6.0')
  expect((await inspectArchive(bytes, '3.6.0', 'UTC')).workspace.checkIns).toEqual(state.checkIns)
  expect(() => run({ type: 'setCheckInGoal', kind: 'category', targetId: 'work', daysPerWeek: 8 })).toThrow('checkins.invalid')
  expect(() => run({ type: 'setCheckInGoal', kind: 'plan', targetId: 'missing', daysPerWeek: 1 })).toThrow('checkins.invalid')
  const corrupt = structuredClone(state)
  corrupt.checkIns!.push({ ...corrupt.checkIns![0]! })
  expect(() => assertWorkspace(corrupt)).toThrow('storage.duplicateIdentity')
  run({ type: 'removeCheckInGoal', kind: 'plan', targetId: 'work' })
  expect(state.checkIns).toHaveLength(1)
  expect(state.plans[0]?.logs).toHaveLength(2)
  expect(state.records).toHaveLength(2)
})
