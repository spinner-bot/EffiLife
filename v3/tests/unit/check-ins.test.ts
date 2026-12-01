import { expect, it } from 'vitest'
import { execute } from '../../src/domain/engine'
import { emptyWorkspace } from '../../src/domain/initial'
import { assertWorkspace } from '../../src/domain/validation'
import { checkInWeek, previousCheckInWeeks } from '../../src/domain/check-ins'
import { exportArchive, inspectArchive } from '../../src/adapters/archive'
import type { WorkspaceCommand } from '../../src/domain/commands'

it('compares completed weeks by local action day and keeps plan progress distinct from category time', () => {
  const state = emptyWorkspace('3.2.6', '2026-12-02T00:00:00Z', 'Asia/Shanghai')
  const category = { kind: 'category' as const, targetId: 'study', daysPerWeek: 3 }
  const plan = { kind: 'plan' as const, targetId: 'study', daysPerWeek: 2 }
  state.checkIns = [category, plan]
  const monday = '2026-11-22T16:05:00Z'
  state.records = ['first', 'second'].map(id => ({ id, title: '夜读', categoryId: 'study', startAt: '2026-11-22T15:55:00Z', endAt: monday,
    source: 'manual', timing: 'actual', note: '' }))
  state.plans.push({ id: 'study', title: '书目', description: '', createdAt: monday, updatedAt: monday, nodes: [], logs: [
    { id: 'sun', content: '索引初稿', kind: 'progress', occurredAt: '2026-11-22T15:55:00Z', recordIds: [] },
    { id: 'tue', content: '查找出处', kind: 'progress', occurredAt: '2026-11-24T03:00:00Z', recordIds: [] },
  ] })
  const anchor = '2026-12-02'
  const categoryWeeks = previousCheckInWeeks(state, category, anchor)
  expect(categoryWeeks).toHaveLength(6)
  expect(categoryWeeks[0]).toMatchObject({ first: '2026-11-23', last: '2026-11-29', count: 1,
    credited: [true, false, false, false, false, false, false] })
  expect(previousCheckInWeeks(state, plan, anchor).slice(0, 2).map(week => week.count)).toEqual([1, 1])
  state.preferences.weekStartsOn = 0
  expect(previousCheckInWeeks(state, plan, anchor)[0]).toMatchObject({ first: '2026-11-22', count: 2 })
  expect(state.records).toHaveLength(2)
})

it('links a completed week to its first existing local day when the nominal start was skipped', () => {
  const state = emptyWorkspace('3.2.6', '2012-01-08T12:00:00Z', 'Pacific/Apia')
  state.preferences.weekStartsOn = 5
  const goal = { kind: 'category' as const, targetId: 'work', daysPerWeek: 2 }
  state.records.push({ id: 'work', title: '工作', categoryId: 'work', startAt: '2011-12-30T09:45:00Z', endAt: '2011-12-30T10:15:00Z', note: '', source: 'manual', timing: 'actual' })
  expect(previousCheckInWeeks(state, goal, '2012-01-08')[0]).toMatchObject({
    first: '2011-12-30', anchor: '2011-12-31', last: '2012-01-05', count: 1,
    credited: [false, true, false, false, false, false, false],
  })
})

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
