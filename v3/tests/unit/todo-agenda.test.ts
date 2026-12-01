import { expect, it } from 'vitest'
import { emptyWorkspace } from '../../src/domain/initial'
import type { Todo } from '../../src/domain/models'
import { todoAgenda } from '../../src/domain/todo-agenda'

const createdAt = '2026-01-01T00:00:00Z'
function item(id: string, deadline?: string, patch: Partial<Todo> = {}): Todo {
  return { id, title: id, description: '', categoryId: 'work', createdAt, updatedAt: createdAt, startAt: createdAt,
    deadline, status: 'pending', priorityRank: 0, important: false, urgent: false, estimatedMinutes: 0,
    recordIds: [], tags: [], ...patch }
}

it('includes only unfinished deadlines through the local day and leaves reminder settings and source order alone', () => {
  const ws = emptyWorkspace('3.2.6', createdAt, 'Asia/Shanghai')
  const now = '2026-12-02T01:00:00Z', today = '2026-12-02T09:30:00Z'
  ws.todos = [item('tomorrow', '2026-12-02T16:00:00Z', { pinned: true }), item('z', today, { pinned: true }),
    item('a', today, { status: 'in-progress', deadlineWarningDays: 0 }), item('exact', now),
    item('yesterday', '2026-12-01T01:00:00Z', { readReminder: { deadline: '2026-12-01T01:00:00Z', stage: 'overdue', snoozedUntil: today } }),
    item('none'), ...(['completed', 'archived', 'cancelled'] as const).map(status => item(status, now, { status }))]
  const before = structuredClone(ws.todos)
  const agenda = todoAgenda(ws, Date.parse(now))
  expect(agenda.day).toBe('2026-12-02')
  expect(agenda.overdue.map(todo => todo.id)).toEqual(['yesterday', 'exact'])
  expect(agenda.later.map(todo => todo.id)).toEqual(['a', 'z'])
  expect(agenda.nextChange).toBe(Date.parse(today))
  expect(todoAgenda(ws, Date.parse(today)).nextChange).toBe(Date.parse('2026-12-02T16:00Z'))
  expect(ws.todos).toEqual(before)
})

it('orders the two repeated local hours by instant and rolls forward at midnight on both DST transitions', () => {
  const ws = emptyWorkspace('3.2.6', createdAt, 'America/New_York')
  ws.todos = [item('second', '2026-11-01T06:30Z'), item('first', '2026-11-01T05:30Z'), item('midnight', '2026-11-02T05:00Z')]
  const fall = todoAgenda(ws, Date.parse('2026-11-01T05:45Z'))
  expect(fall.overdue.map(todo => todo.id)).toEqual(['first'])
  expect(fall.later.map(todo => todo.id)).toEqual(['second'])
  expect(fall.nextChange).toBe(Date.parse('2026-11-01T06:30Z'))
  expect(todoAgenda(ws, fall.nextChange).nextChange).toBe(Date.parse('2026-11-02T05:00Z'))
  ws.todos = [item('at-midnight', '2026-03-09T04:00Z'), item('last-ms', '2026-03-09T03:59:59.999Z')]
  const spring = todoAgenda(ws, Date.parse('2026-03-08T05:00Z'))
  expect(spring.later.map(todo => todo.id)).toEqual(['last-ms'])
  expect(todoAgenda(ws, spring.nextChange).nextChange).toBe(Date.parse('2026-03-09T04:00Z'))
  expect(todoAgenda(ws, Date.parse('2026-03-09T04:00Z')).overdue).toHaveLength(2)
})
