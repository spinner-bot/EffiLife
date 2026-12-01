import { expect, it } from 'vitest'
import { emptyWorkspace } from '../../src/domain/initial'
import { execute } from '../../src/domain/engine'
import { assertWorkspace } from '../../src/domain/validation'
import type { WorkspaceCommand } from '../../src/domain/commands'
import { todoDeadlineKey } from '../../src/domain/todo-deadline'
import { nextTodoOccurrence } from '../../src/domain/todo-recurrence'
import { todoAgenda } from '../../src/domain/todo-agenda'
import { inboxMessages } from '../../src/domain/inbox'
import { localTimeOccurrences, localTimestamp } from '../../src/domain/time'

const now = '2026-01-31T12:00:00.000Z', first = '2026-01-31T09:15:32.375Z', moved = '2026-02-02T10:20:49.501Z'
function setup() {
  let n = 0, serial = 0
  let state = emptyWorkspace('3.2.6', now, 'UTC')
  function run(command: WorkspaceCommand, at = now, operationId = 'test-'+ ++serial) {
    const out = execute(state, { command, operationId }, { now: at, id: () => 's-'+ ++n })
    assertWorkspace(out.workspace)
    state = out.workspace
    return out.result
  }
  const id = run({ type: 'saveTodo', title: 'Invoice', deadline: first, recurrence: { frequency: 'month', interval: 1 },
    pinned: true, tags: ['home'], subtasks: [{ id: 'sign', title: 'Sign', completed: true }] }).entityId!
  function move(at: string, moveSeries = false) {
    return { type: 'rescheduleTodo' as const, key: todoDeadlineKey(state.todos[0]!), at, moveSeries, timeZone: 'UTC' }
  }
  return { get state() { return state }, id, run, move }
}

it('moves an occurrence twice, retains the first cadence across serialization, and only creates one successor on completion', () => {
  const f = setup()
  const reminder = inboxMessages(f.state, now)[0]!
  f.run({ type: 'snoozeReminder', reminder, minutes: 30 })
  const oldItem = structuredClone(f.state.todos[0]!)
  const command = f.move(moved)
  f.run(command, now, 'move-invoice')
  const once = f.state
  f.run(command, now, 'move-invoice')
  expect(f.state).toBe(once)
  const updated = f.state.todos[0]!
  expect(updated).toMatchObject({ deadline: moved, recurrenceBaseDeadline: first, tags: oldItem.tags, subtasks: oldItem.subtasks, pinned: true, status: 'pending' })
  expect(updated.readReminder).toBeUndefined()
  expect(todoAgenda(f.state, Date.parse(now)).overdue).toHaveLength(0)
  expect(inboxMessages(f.state, now)[0]).toMatchObject({ deadline: moved, read: false, stage: 'upcoming' })
  f.run(f.move('2026-02-03T10:00:00.000Z'))
  const persisted = JSON.parse(JSON.stringify(f.state))
  assertWorkspace(persisted)
  expect(persisted.todos[0]!.recurrenceBaseDeadline).toBe(first)
  f.run({ type: 'setTodoStatus', todoId: f.id, status: 'completed' }, '2026-02-03T12:00:00Z')
  expect(f.state.todos).toHaveLength(2)
  expect(f.state.todos[1]).toMatchObject({ deadline: '2026-02-28T09:15:32.375Z', previousOccurrenceId: f.id, recurrence: { anchorDay: 31 } })
  expect(f.state.todos[1]?.recurrenceBaseDeadline).toBeUndefined()
  expect(f.state.todos[0]?.subtasks).toEqual(oldItem.subtasks)
  f.run({ type: 'setTodoStatus', todoId: f.id, status: 'pending' })
  expect(() => f.run(f.move(moved, true))).toThrow('validation.todoDeadlineChanged')
  f.run(f.move(moved))
  expect(f.state.todos[1]?.deadline).toBe('2026-02-28T09:15:32.375Z')
})

it('moves the future monthly anchor only on explicit choice, clears obsolete anchors, and preserves unrelated edits', () => {
  const f = setup()
  f.run(f.move(moved))
  const changeSeries = f.move(moved, true)
  f.run({ type: 'saveTodo', todoId: f.id, title: 'New title' })
  f.run(changeSeries)
  expect(f.state.todos[0]).toMatchObject({ title: 'New title', deadline: moved, recurrence: { anchorDay: 2 } })
  expect(f.state.todos[0]?.recurrenceBaseDeadline).toBeUndefined()
  f.run({ type: 'setTodoStatus', todoId: f.id, status: 'completed' }, moved)
  expect(f.state.todos[1]?.deadline).toBe('2026-03-02T10:20:49.501Z')
  const g = setup()
  g.run(g.move(moved))
  g.run({ type: 'saveTodo', todoId: g.id, title: 'Other edit', recurrence: null })
  expect(g.state.todos[0]?.recurrenceBaseDeadline).toBeUndefined()
  const broken = structuredClone(g.state)
  broken.todos[0]!.recurrenceBaseDeadline = first
  expect(() => assertWorkspace(broken)).toThrow('storage.invalidWorkspace')
})

it('rejects an obsolete draft after an ABA change, resnooze, rule edit, closure or workspace zone change', () => {
  for (const change of ['aba','snooze','rule','close','zone']) {
    const f = setup(), draft = f.move(moved)
    if (change === 'aba') { f.run(f.move(moved)); f.run(f.move(first)) }
    if (change === 'snooze') f.run({ type: 'snoozeReminder', reminder: inboxMessages(f.state, now)[0]!, minutes: 15 })
    if (change === 'rule') f.run({ type: 'saveTodo', todoId: f.id, title: 'Invoice', recurrence: { frequency: 'week', interval: 1 } })
    if (change === 'close') f.run({ type: 'setTodoStatus', todoId: f.id, status: 'archived' })
    if (change === 'zone') f.run({ type: 'savePreferences', preferences: { timeZone: 'Asia/Shanghai' } })
    const before = JSON.stringify(f.state)
    expect(() => f.run(draft)).toThrow(change === 'zone' ? 'validation.deadlineZoneChanged' : 'validation.todoDeadlineChanged')
    expect(JSON.stringify(f.state)).toBe(before)
  }
})

it('keeps the original daily cadence when the next scheduled calendar day was skipped entirely', () => {
  const f = setup(), todo = { ...f.state.todos[0]!, deadline: '2011-12-29T22:00:00Z',
    recurrenceBaseDeadline: '2011-12-29T19:15:32.375Z', recurrence: { frequency:'day' as const, interval:1 } }
  // Apia skipped December 30. The next local 09:15:32.375 is December 31.
  expect(nextTodoOccurrence(todo, '2011-12-29T23:00:00Z', 'Pacific/Apia')?.at).toBe('2011-12-30T19:15:32.375Z')
})

it('preserves fractions on both sides of a repeated local hour and rejects a nonexistent local clock', () => {
  const zone = 'America/New_York', wall = '2026-11-01T01:15:32.375'
  const options = localTimeOccurrences(wall, zone)
  expect(options).toEqual(['2026-11-01T05:15:32.375Z','2026-11-01T06:15:32.375Z'])
  expect(options.map(value => localTimestamp(value, zone))).toEqual([wall, wall])
  expect(() => localTimeOccurrences('2026-03-08T02:15:32.375', zone)).toThrow('validation.invalidTime')
  expect(localTimeOccurrences('1965-09-12T10:01:00.005', 'UTC')).toEqual(['1965-09-12T10:01:00.005Z'])
})
