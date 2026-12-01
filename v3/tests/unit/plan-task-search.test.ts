import { expect, it } from 'vitest'
import type { Plan, PlanNode } from '../../src/domain/models'
import { findPlanTasks } from '../../src/features/plans/task-search'
import { flattenTree, type TreeRow } from '../../src/features/plans/tree-projection'

const at = '2026-12-02T04:00:00Z'
function node(id: string, title: string, parentId: string | null, extra: Partial<PlanNode> = {}): PlanNode {
  return { id, title, parentId, kind: 'task', description: '', estimatedMinutes: 0, order: 0, ...extra }
}

it('matches independent terms across the hierarchy and task text without borrowing a sibling’s category or title', () => {
  const plan: Plan = { id: 'p', title: '年刊', description: '', createdAt: at, updatedAt: at, logs: [], nodes: [
    node('main','正文',null,{ kind: 'section', categoryId: 'work' }),
    node('appendix','附录',null,{ kind: 'group', categoryId: 'study' }),
    node('notes','修订','appendix',{ kind: 'group' }),
    node('done','核对引文','notes',{ completedAt: at, categoryId: 'life', description: 'ＤＯＩ 版本' }),
    node('open','核对引文','notes',{ description: 'DOI 作者名', order: 2 }),
    node('other','核对引文','main',{ description: 'doi 作者名' }),
    node('gone','旧分组',null,{ kind: 'group', deletedAt: at }), node('hidden','核对引文','gone'),
    node('removed','已删除','notes',{ deletedAt: at }), node('root','独立子项',null),
  ] }
  const before = structuredClone(plan), rows = flattenTree(plan, new Set())
  const result = findPlanTasks(rows, '  附录  修订 引文 ｄｏｉ  ', false, 1)
  expect(result.total).toBe(2)
  expect(result.items.map(item => [item.node.id,item.path,item.categoryId])).toEqual([['done','附录 › 修订','life']])
  expect(findPlanTasks(rows,'作者名 附录',true,30).items.map(i => [i.node.id,i.categoryId])).toEqual([['open','study']])
  expect(findPlanTasks(rows,'正文',false,30).items.map(i => i.node.id)).toEqual(['other'])
  const all = findPlanTasks(rows, '', true, 30).items
  expect(all.map(i => i.node.id)).toEqual(['other','open','root'])
  expect(all.at(-1)).toMatchObject({ path: '', categoryId: undefined })
  expect(plan).toEqual(before)
})

it('searches deep plans iteratively and only builds breadcrumbs for the requested results', () => {
  const rows: TreeRow[] = []
  for (let depth=0; depth<6_000; depth++) rows.push({ node: node(String(depth), 'Group '+depth, depth ? String(depth-1) : null, { kind: 'group' }), depth })
  for (let i=0; i<100; i++) rows.push({ node: node('t'+i, 'Read', '5999'), depth: 6_000 })
  const result = findPlanTasks(rows, 'Group 5999 read', true, 2)
  expect(result.total).toBe(100)
  expect(result.items).toHaveLength(2)
  expect(result.items[1]?.path).toMatch(/^Group 0 › .*Group 5999$/)
})
