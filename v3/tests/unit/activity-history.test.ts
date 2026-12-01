import { expect, it } from 'vitest'
import { emptyWorkspace } from '../../src/domain/initial'
import { activityHistory, historyDateBounds, matchesActivity } from '../../src/domain/activity-history'

it('finds inclusive local days across a fold, a skipped day and open bounds', () => {
  const first = Date.parse('2026-11-01T04:00:00Z'), next = Date.parse('2026-11-02T05:00:00Z')
  const zone = 'America/New_York'
  expect(historyDateBounds('2026-11-01', '2026-11-01', zone)).toEqual([first, next])
  expect(historyDateBounds('', '2026-11-01', zone)).toEqual([-Infinity, next])
  expect(historyDateBounds('2026-11-01', '', zone)).toEqual([first, Infinity])
  expect(historyDateBounds('2026-11-02', '2026-11-01', zone)).toBeUndefined()
  expect(historyDateBounds('2026-02-31', '', zone)).toBeUndefined()
  expect(historyDateBounds('2011-12-30', '', 'Pacific/Apia')).toBeUndefined()
})

it('recovers old linked actions once, retaining separate note, context, source and precision', () => {
  const at = '2024-03-01T12:00:00Z'
  const workspace = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  workspace.records.push({ id: 'shared', title: '复习', note: '做练习', startAt: '2024-03-01T11:30:00Z', endAt: at, categoryId: 'work', timing: 'confirmed-reference', source: 'manual', planId: 'course', taskId: 'part', logId: 'linked' })
  workspace.plans.push({ id: 'course', title: 'Biology', description: '', createdAt: at, updatedAt: at,
    nodes: [{ id: 'part', title: '第七章', description: '', kind: 'task', parentId: null, order: 0, estimatedMinutes: 0 }],
    logs: [
      { id: 'linked', kind: 'progress', taskId: 'part', occurredAt: at, content: '核对答案', recordIds: ['shared'] },
      { id: 'shared', kind: 'progress', occurredAt: '2024-02-20T12:00:00Z', timePrecision: 'date', content: '整理书目', recordIds: [] },
    ] })
  workspace.todos.push({ id: 'shared', title: '借书', description: '', completedAt: at, status: 'completed', categoryId: 'work',
    createdAt: at, updatedAt: at, startAt: at, priorityRank: 0, urgent: false, important: false, estimatedMinutes: 0, tags: [], recordIds: ['shared'] })
  const entries = activityHistory(workspace)
  expect(entries.map(item => item.source)).toEqual(['record', 'todo', 'log'])
  const record = entries[0]!
  expect(record).toMatchObject({ minutes: 30, timing: 'confirmed-reference' })
  for (const text of ['复习', '做练习', 'BIOLOGY', '第七章', ' 借书 ', '核对答案']) expect(matchesActivity(record, text, 'record')).toBe(true)
  expect(matchesActivity(record, '', 'log')).toBe(false)
  expect(entries[2]).toMatchObject({ content: '整理书目', precision: 'date' })
  expect(entries[2]?.minutes).toBeUndefined()
  workspace.todos[0]!.completedAt = undefined
  expect(activityHistory(workspace)).toHaveLength(2)
})
