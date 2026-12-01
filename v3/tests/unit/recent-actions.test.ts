import { expect, it } from 'vitest'
import { emptyWorkspace } from '../../src/domain/initial'
import type { TimeRecord } from '../../src/domain/models'
import { recentStandaloneActions } from '../../src/domain/recent-actions'
import { assertWorkspace } from '../../src/domain/validation'

const at = '2026-04-08T00:00:00Z'
function record(id: string, title: string, endMinute: number, categoryId = 'life'): TimeRecord {
  return { id, title, categoryId, note: '当时的说明', timing: 'actual', source: 'archive', startAt: at,
    endAt: new Date(Date.parse(at) + endMinute * 60_000).toISOString() }
}
it('orders by elapsed instants, deduplicates the name within its category, and shows four recent choices', () => {
  const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  state.records = [record('first', '通勤', 1), record('leave', '通勤', 7, 'work'), record('lunch', '午餐', 3),
    record('walk', '散步', 4), record('commute', '通勤', 6), record('reading', '阅读', 2, 'study'),
    { ...record('offset', '买菜', 5), endAt: '2026-04-08T08:05:00+08:00' }]
  assertWorkspace(state)
  const original = JSON.stringify(state)
  expect(recentStandaloneActions(state)).toEqual([
    { id: 'leave', title: '通勤', categoryId: 'work' }, { id: 'commute', title: '通勤', categoryId: 'life' },
    { id: 'offset', title: '买菜', categoryId: 'life' }, { id: 'walk', title: '散步', categoryId: 'life' },
  ])
  expect(recentStandaloneActions(state, 'life').map(item => item.id)).toEqual(['commute','offset','walk','lunch'])
  expect(recentStandaloneActions(state, 'study').map(item => item.id)).toEqual(['reading'])
  expect(JSON.stringify(state)).toBe(original)
})
it('excludes plan activity and both directions of to-do linkage, and reflects edits and deletions', () => {
  const state = emptyWorkspace('3.2.6', at, 'UTC')
  state.plans.push({ id: 'p', title: '复习', description: '', nodes: [], logs: [], createdAt: at, updatedAt: at })
  state.records.push(record('independent', '散步', 1), { ...record('project', '复习', 2), planId: 'p' },
    { ...record('modern', '取书', 3), todoId: 't' }, record('old', '取书', 4))
  state.todos.push({ id: 't', title: '取书', description: '', createdAt: at, updatedAt: at, startAt: at, categoryId: 'life',
    status: 'completed', priorityRank: 1, estimatedMinutes: 0, urgent: false, important: false, tags: [], recordIds: ['old','modern'] })
  assertWorkspace(state)
  expect(recentStandaloneActions(state).map(item => item.id)).toEqual(['independent'])
  state.records[0]!.title = '绕湖散步'
  expect(recentStandaloneActions(state)[0]?.title).toBe('绕湖散步')
  state.records.shift()
  expect(recentStandaloneActions(state)).toEqual([])
})
