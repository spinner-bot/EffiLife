import { expect, it } from 'vitest'
import type { Plan, PlanNode } from '../../src/domain/models'
import { recordingTaskOptions } from '../../src/features/recording/task-options'

const at = '2026-04-08T01:00:00Z'
function node(id: string, title: string, parentId: string | null, order: number, kind: PlanNode['kind'] = 'task'): PlanNode {
  return { id, title, parentId, order, kind, estimatedMinutes: 0, description: '' }
}
it('follows current tree order, nested names and edits without including a deleted branch', () => {
  const plan: Plan = { id: 'p', title: 'Proof', description: '', createdAt: at, updatedAt: at, logs: [], nodes: [
    node('second', '核对', 'appendix', 0), node('front', '封面', null, 0, 'section'), node('first', '核对', 'front', 0),
    node('text', '正文', null, 1, 'group'), node('appendix', '附录', 'text', 0, 'group'),
    { ...node('removed', '旧分组', null, 2, 'group'), deletedAt: at }, node('invisible', '旧子项', 'removed', 0), node('root', '交稿', null, 3),
  ] }
  expect(recordingTaskOptions(plan)).toEqual([{ id: 'first', label: '核对 · 封面' }, { id: 'second', label: '核对 · 正文 › 附录' }, { id: 'root', label: '交稿' }])
  const branch = plan.nodes.find(item => item.id === 'appendix')!
  branch.parentId = null
  branch.order = 1.5
  branch.title = '补遗'
  expect(recordingTaskOptions(plan).find(item => item.id === 'second')?.label).toBe('核对 · 补遗')
})
it('uses descriptions only when needed and a visible occurrence when titles and descriptions match', () => {
  const plan: Plan = { id: 'p', title: 'Proof', description: '', createdAt: at, updatedAt: at, logs: [], nodes: [
    { ...node('last', '核对', null, 2), description: '附图' },
    { ...node('first', '核对', null, 0), description: '摘录' },
    { ...node('middle', '核对', null, 1), description: '摘录' },
    { ...node('single', '交稿', null, 3), description: '电子版' },
  ] }
  expect(recordingTaskOptions(plan)).toEqual([
    { id: 'first', label: '核对 · 摘录 · 同名第 1 项' }, { id: 'middle', label: '核对 · 摘录 · 同名第 2 项' },
    { id: 'last', label: '核对 · 附图' }, { id: 'single', label: '交稿' },
  ])
})
