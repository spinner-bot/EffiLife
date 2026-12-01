import { expect, it } from 'vitest'
import { emptyWorkspace } from '../../src/domain/initial'
import { execute } from '../../src/domain/engine'
import { assertWorkspace } from '../../src/domain/validation'
import { nextTodoOccurrence } from '../../src/domain/todo-recurrence'
import type { WorkspaceCommand } from '../../src/domain/commands'
import type { Todo } from '../../src/domain/models'
import { matchesTodo, sortTodos, todoTimeReview, todoMinutes } from '../../src/domain/todos'

import { inboxMessages, inboxSnapshot } from '../../src/domain/inbox'
import { exportArchive, inspectArchive } from '../../src/adapters/archive'

function setup(now = '2026-11-11T02:00:00Z', zone = 'Asia/Shanghai') {
  let workspace = emptyWorkspace('3.0.0', now, zone), id = 0, operation = 0
  return {
    get state() { return workspace },
    run(command: WorkspaceCommand, at = now) {
      const outcome = execute(workspace, { command, operationId: 'test-' + ++operation }, { now: at, id: () => 'id-' + ++id })
      assertWorkspace(outcome.workspace); workspace = outcome.workspace
      return outcome.result
    },
  }
}
it('keeps a postponed or archived to-do intact when an old deadline view tries to complete it', () => {
  const f = setup(), deadline = '2026-11-11T06:00:00.000Z'
  const id = f.run({ type: 'saveTodo', title: 'Keys', deadline }).entityId!
  const complete = { type: 'setTodoStatus', todoId: id, status: 'completed', expectedDeadline: deadline } as const
  f.run({ type: 'saveTodo', todoId: id, title: 'Keys', deadline: '2026-11-13T06:00:00Z' })
  expect(() => f.run(complete)).toThrow('validation.todoDeadlineChanged')
  f.run({ type: 'saveTodo', todoId: id, title: 'Keys', deadline })
  f.run({ type: 'setTodoStatus', todoId: id, status: 'archived' })
  expect(() => f.run(complete)).toThrow('validation.todoDeadlineChanged')
  expect(f.state.todos[0]?.status).toBe('archived')
  f.run({ type: 'setTodoStatus', todoId: id, status: 'pending' })
  f.run(complete)
  expect(f.state.todos[0]?.status).toBe('completed')
})

it('deduplicates deadline messages and scopes reads to their current occurrence and stage', async () => {
  const f = setup('2026-11-10T12:00:00Z')
  const at = '2026-11-11T12:00:00Z'
  const id = f.run({ type: 'saveTodo', title: 'Borrow', deadline: at, deadlineWarningDays: 1, recurrence: { frequency: 'day', interval: 1 } }).entityId!
  expect(inboxMessages(f.state, '2026-11-10T11:59:59Z')).toEqual([])
  const [first] = inboxMessages(f.state, '2026-11-10T12:00:00Z')
  expect(first).toMatchObject({ todoId: id, stage: 'upcoming', read: false })
  const { todoId, deadline, stage } = first!
  const read = { type: 'readReminders' as const, reminders: [{ todoId, deadline, stage }] }
  f.run(read)
  const archive = await exportArchive(f.state, '3.5.0')
  const restored = await inspectArchive(archive.bytes, '3.5.0', 'Asia/Shanghai')
  expect(inboxMessages(restored.workspace, '2026-11-10T13:00:00Z')).toMatchObject([{ read: true }])
  f.run(read, at)
  expect(inboxMessages(f.state, at)).toMatchObject([{ stage: 'overdue', read: false }])
  f.run({ type: 'readReminders', reminders: [{ todoId, deadline, stage: 'overdue' }] }, at)
  expect(inboxMessages(f.state, at)).toMatchObject([{ read: true }])
  f.run({ type: 'saveTodo', todoId: id, title: 'Rescheduled', deadline: '2026-11-12T12:00:00Z' }, at)
  f.run(read, at)
  expect(inboxMessages(f.state, at)).toMatchObject([{ stage: 'upcoming', read: false }])
  f.run({ type: 'setTodoStatus', todoId: id, status: 'completed' }, at)
  expect(inboxMessages(f.state, at)).toHaveLength(0)
  f.run({ type: 'setTodoStatus', todoId: id, status: 'pending' }, at)
  expect(inboxMessages(f.state, at)).toMatchObject([{ todoId: id, read: false }])
  const bad = structuredClone(f.state)
  Object.assign(bad.todos[0]!, { readReminder: { deadline: at, stage: 'arbitrary' } })
  expect(() => assertWorkspace(bad)).toThrow('storage.invalidWorkspace')
})

it('schedules an exact future instant without shortening it to whole minutes or changing the deadline', () => {
  const at = '2026-04-09T12:15:26.789Z', due = '2026-04-10T03:00:00.000Z', requested = '2026-04-10T01:00:00.000Z'
  const f = setup(at)
  f.run({ type: 'saveTodo', title: 'Library', deadline: due })
  const original = inboxMessages(f.state, at)[0]!
  for (const value of [at, '2026-04-09T12:14:59Z', '2026-04-10T03:00:00.001Z', '2026-04-10T09:00', 'n/a']) {
    expect(() => f.run({ type: 'scheduleReminder', reminder: original, at: value })).toThrow()
  }
  f.run({ type: 'scheduleReminder', reminder: original, at: requested })
  expect(f.state.todos[0]!.deadline).toBe(due)
  expect(inboxMessages(f.state, at)[0]).toMatchObject({ read: true, snoozedUntil: requested })
  expect(inboxMessages(f.state, requested)[0]).toMatchObject({ read: false })
  expect(() => f.run({ type: 'scheduleReminder', reminder: original, at: due })).toThrow('validation.reminderChanged')
  const latest = inboxMessages(f.state, at)[0]!
  f.run({ type: 'scheduleReminder', reminder: latest, at: due })
  expect(inboxMessages(f.state, due)[0]).toMatchObject({ read: false, stage: 'overdue' })
})

it('keeps deferrals across archive recovery, rescheduling and stale reads from another window', async () => {
  const at = '2026-11-11T09:00:00Z', wake = '2026-11-11T09:30:00Z'
  const f = setup(at)
  f.run({ type: 'saveTodo', title: 'Return the equipment', deadline: '2026-11-11T08:30:00Z' })
  const original = inboxMessages(f.state, at)[0]!
  f.run({ type: 'readReminders', reminders: [original] })
  f.run({ type: 'snoozeReminder', reminder: original, minutes: 30 })
  const waiting = inboxMessages(f.state, at)[0]!
  expect(waiting).toMatchObject({ read: true, snoozedUntil: '2026-11-11T09:30:00.000Z', deadline: original.deadline })
  expect(inboxSnapshot(f.state, Date.parse(at)).nextChange).toBe(Date.parse(wake))
  const restored = await inspectArchive((await exportArchive(f.state, '3.10.0')).bytes, '3.10.0', 'Asia/Shanghai')
  expect(inboxMessages(restored.workspace, '2026-11-11T09:29:59.999Z')).toEqual([waiting])
  f.run({ type: 'readReminders', reminders: [waiting] })
  f.run({ type: 'readReminders', reminders: [original] }, wake)
  expect(inboxMessages(f.state, wake)[0]).toMatchObject({ read: false, snoozedUntil: undefined })
  f.run({ type: 'snoozeReminder', reminder: waiting, minutes: 120 }, wake)
  expect(() => f.run({ type: 'resumeReminder', reminder: waiting }, wake)).toThrow('validation.reminderChanged')
  const rescheduled = inboxMessages(f.state, wake)[0]!
  expect(rescheduled.snoozedUntil).toBe('2026-11-11T11:30:00.000Z')
  f.run({ type: 'resumeReminder', reminder: rescheduled }, wake)
  f.run({ type: 'readReminders', reminders: [rescheduled] }, wake)
  const resumed = inboxMessages(f.state, wake)[0]!
  expect(resumed.read).toBe(false)
  f.run({ type: 'readReminders', reminders: [resumed] }, wake)
  expect(inboxMessages(f.state, wake)[0]!.read).toBe(true)
})

it('honors the deadline even while snoozed and gives edited, reopened and recurring tasks fresh reminders', () => {
  const at = '2026-11-11T09:00:00Z', due = '2026-11-11T09:05:00Z'
  const f = setup(at)
  const id = f.run({ type: 'saveTodo', title: 'Return', deadline: due, recurrence: { frequency: 'day', interval: 1 } }).entityId!
  const first = inboxMessages(f.state, at)[0]!
  f.run({ type: 'snoozeReminder', reminder: first, minutes: 30 })
  expect(inboxMessages(f.state, at)[0]!.snoozedUntil).toBe('2026-11-11T09:05:00.000Z')
  const overdue = inboxMessages(f.state, due)[0]!
  expect(overdue).toMatchObject({ stage: 'overdue', read: false, snoozedUntil: undefined })
  f.run({ type: 'snoozeReminder', reminder: overdue, minutes: 120 }, due)
  const waiting = inboxMessages(f.state, due)[0]!
  f.run({ type: 'saveTodo', todoId: id, title: 'Updated', deadline: '2026-11-11T10:00:00Z' }, due)
  f.run({ type: 'saveTodo', todoId: id, title: 'Changed back', deadline: due }, due)
  expect(() => f.run({ type: 'resumeReminder', reminder: waiting }, due)).toThrow('validation.reminderChanged')
  const changed = inboxMessages(f.state, due)[0]!
  expect(changed.read).toBe(false)
  f.run({ type: 'setTodoStatus', todoId: id, status: 'completed' }, due)
  const next = inboxMessages(f.state, due)
  expect(next).toHaveLength(1)
  expect(next[0]).toMatchObject({ read: false, snoozedUntil: undefined, stage: 'upcoming' })
  expect(next[0]!.todoId).not.toBe(id)
  f.run({ type: 'setTodoStatus', todoId: id, status: 'pending' }, due)
  f.run({ type: 'readReminders', reminders: [changed] }, due)
  expect(inboxMessages(f.state, due).every(message => !message.read)).toBe(true)
  const active = inboxMessages(f.state, due)[0]!
  for (const minutes of [NaN, Infinity, -1, 0, 0.5, Number.MAX_SAFE_INTEGER]) {
    expect(() => f.run({ type: 'snoozeReminder', reminder: active, minutes }, due)).toThrow('validation.invalidDuration')
  }
  const bad = structuredClone(f.state)
  bad.todos[0]!.readReminder = { deadline: due, stage: 'overdue', snoozedUntil: 'later' }
  expect(() => assertWorkspace(bad)).toThrow('storage.invalidWorkspace')
})

function todo(at: string, frequency: 'day' | 'week' | 'month' = 'day'): Todo {
  return { id: 'one', title: 'Repeated', description: '', categoryId: 'life', createdAt: at, updatedAt: at, startAt: at, deadline: at, priorityRank: 5, important: false, urgent: false, estimatedMinutes: 0, status: 'pending', tags: [], recordIds: [], recurrence: { frequency, interval: 1 } }
}
it('traces a task total to its own intervals across days and merges actual and confirmed time exactly', () => {
  const f = setup()
  const id = f.run({ type: 'saveTodo', title: 'Review' }).entityId!
  const other = f.run({ type: 'saveTodo', title: 'Review' }).entityId!
  const item = f.state.todos.find(entry => entry.id === id)!
  const fields = { title: 'Session', note: '', categoryId: 'work', source: 'manual' as const, timing: 'actual' as const }
  f.state.records.push({ ...fields, id: 'old', startAt: '2026-04-08T15:50:00Z', endAt: '2026-04-08T16:10:00Z' },
    { ...fields, id: 'reference', todoId: id, timing: 'confirmed-reference', startAt: '2026-04-08T16:00:00Z', endAt: '2026-04-08T16:20:00.375Z' },
    { ...fields, id: 'second-ref', todoId: id, timing: 'confirmed-reference', startAt: '2026-04-08T16:11:00Z', endAt: '2026-04-08T16:15:00Z' },
    { ...fields, id: 'unrelated', todoId: other, startAt: '2026-04-09T09:00:00Z', endAt: '2026-04-09T10:00:00Z' })
  item.recordIds = ['reference', 'old', 'second-ref']
  f.state.todos.find(entry => entry.id === other)!.recordIds = ['unrelated']
  assertWorkspace(f.state)
  const before = JSON.stringify(f.state)
  const report = todoTimeReview(f.state, item)
  expect(report.minutes).toBe(30 + .375 / 60)
  expect(report.reference).toBe(20 + .375 / 60)
  expect(report.overlap).toBe(14)
  expect(report.minutes).toBe(todoMinutes(f.state, item))
  expect(report.records.map(record => record.id)).toEqual(['second-ref', 'reference', 'old'])
  expect(JSON.stringify(f.state)).toBe(before)
  f.run({ type: 'deleteTodo', todoId: id })
  expect(f.state.records).toHaveLength(4)
})

it('keeps checklist progress independent of its parent completion and preserves timestamp provenance', () => {
  const f = setup()
  const id = f.run({ type: 'saveTodo', title: 'Shopping', pinned: true, subtasks: [{ id: 'salt', title: 'Salt', completed: false }, { id: 'bread', title: 'Bread', completed: false }] }).entityId!
  f.run({ type: 'setTodoSubtask', todoId: id, subtaskId: 'salt', completed: true })
  expect(f.state.todos[0]).toMatchObject({ status: 'pending', pinned: true, subtasks: [{ id: 'salt', completed: true, completedAt: '2026-11-11T02:00:00.000Z' }, { id: 'bread', completed: false }] })
  f.run({ type: 'setTodoPinned', todoId: id, pinned: false })
  expect(f.state.todos[0]?.pinned).toBe(false)
  expect(() => f.run({ type: 'saveTodo', todoId: id, title: 'Shopping', subtasks: [{ id: 'same', title: 'One', completed: false }, { id: 'same', title: 'Two', completed: true }] })).toThrow('validation.invalidSubtasks')
})
it('retains a completed occurrence and creates exactly one next pending checklist', () => {
  const f = setup()
  const id = f.run({ type: 'saveTodo', title: 'Review', deadline: '2026-11-11T09:00:00+08:00', recurrence: { frequency: 'day', interval: 1 }, subtasks: [{ id: 'chapter', title: 'Read chapter', completed: true }] }).entityId!
  f.run({ type: 'setTodoStatus', todoId: id, status: 'completed' })
  f.run({ type: 'setTodoStatus', todoId: id, status: 'completed' })
  f.run({ type: 'setTodoStatus', todoId: id, status: 'pending' })
  f.run({ type: 'setTodoStatus', todoId: id, status: 'completed' })
  expect(f.state.todos).toHaveLength(2)
  expect(f.state.todos[0]?.status).toBe('completed')
  expect(f.state.todos[1]).toMatchObject({ status: 'pending', previousOccurrenceId: id, deadline: '2026-11-12T01:00:00.000Z', subtasks: [{ completed: false }], recordIds: [] })
  expect(f.state.todos[0]?.nextOccurrenceId).toBe(f.state.todos[1]?.id)
  f.run({ type: 'deleteTodo', todoId: id })
  expect(f.state.todos[0]?.previousOccurrenceId).toBeUndefined()
})
it('preserves month-end intent through February', () => {
  const first = todo('2026-01-31T01:00:00Z', 'month')
  const february = nextTodoOccurrence(first, '2026-01-31T02:00:00Z', 'Asia/Shanghai')!
  expect(february.at).toBe('2026-02-28T01:00:00.000Z')
  expect(february.recurrence.anchorDay).toBe(31)
  expect(nextTodoOccurrence({ ...first, deadline: february.at, recurrence: february.recurrence }, '2026-02-28T02:00:00Z', 'Asia/Shanghai')?.at).toBe('2026-03-31T01:00:00.000Z')
})
it('schedules one future occurrence instead of generating every missed day', () => {
  expect(nextTodoOccurrence(todo('2026-11-01T01:00:00Z'), '2026-11-11T02:00:00Z', 'Asia/Shanghai')?.at).toBe('2026-11-12T01:00:00.000Z')
})
it('uses the first valid minute for a clock removed by a DST transition', () => {
  expect(nextTodoOccurrence(todo('2026-03-07T07:30:00Z'), '2026-03-07T08:00:00Z', 'America/New_York')?.at).toBe('2026-03-08T07:00:00.000Z')
  expect(nextTodoOccurrence(todo('2026-03-01T14:00:00Z', 'week'), '2026-03-01T15:00:00Z', 'America/New_York')?.at).toBe('2026-03-08T13:00:00.000Z')
})
it('preserves omitted deadline edits and accepts explicit clearing or recurrence removal', () => {
  const f = setup(), id = f.run({ type: 'saveTodo', title: 'One', deadline: '2026-12-01T00:00:00Z', recurrence: { frequency: 'week', interval: 2 } }).entityId!
  f.run({ type: 'saveTodo', todoId: id, title: 'Renamed' })
  expect(f.state.todos[0]?.deadline).toBe('2026-12-01T00:00:00.000Z')
  f.run({ type: 'saveTodo', todoId: id, title: 'Renamed', deadline: null, recurrence: null })
  expect(f.state.todos[0]?.deadline).toBeUndefined()
  expect(f.state.todos[0]?.recurrence).toBeUndefined()
})
it('keeps pinned items first while custom sorting and checklist search remain independent', () => {
  const f = setup()
  f.run({ type: 'saveTodo', title: 'Later', sortOrder: 10, tags: ['home'], subtasks: [{ id: 'milk', title: 'Buy milk', completed: false }] })
  f.run({ type: 'saveTodo', title: 'Earlier', sortOrder: 1 })
  f.run({ type: 'saveTodo', title: 'Pinned', sortOrder: 20, pinned: true })
  expect(sortTodos(f.state, f.state.todos, '2026-11-11T02:00:00Z', 'manual').map(todo => todo.title)).toEqual(['Pinned', 'Earlier', 'Later'])
  expect(matchesTodo(f.state.todos[0]!, 'BUY milk', 'life', 'home')).toBe(true)
  expect(matchesTodo(f.state.todos[0]!, 'milk', 'work', 'home')).toBe(false)
})

