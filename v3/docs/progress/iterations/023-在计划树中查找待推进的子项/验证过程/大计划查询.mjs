import { createServer } from 'vite'
import assert from 'node:assert/strict'

const app = await createServer({ configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null } })
try {
  const { flattenTree } = await app.ssrLoadModule('/src/features/plans/tree-projection.ts')
  const { findPlanTasks } = await app.ssrLoadModule('/src/features/plans/task-search.ts')
  const { effectivePlanCategory } = await app.ssrLoadModule('/src/domain/plans.ts')
  const { emptyWorkspace } = await app.ssrLoadModule('/src/domain/initial.ts')
  const at = '2026-12-02T04:00:00Z', ws = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  const plan = { id: 'index', title: '年度校样', categoryId: 'work', nodes: [], logs: [] }
  for (let g=0; g<48; g++) {
    const group = 'g'+g
    plan.nodes.push({ id: group, kind: 'group', title: '卷'+g, description: '', parentId: null, order: g, categoryId: g%2 ? 'study' : undefined })
    for (let i=0; i<80; i++) plan.nodes.push({ id: group+'-'+i, kind: 'task', title: '核对引文'+i,
      description: '复核作者译名', parentId: group, order: i, completedAt: i%4 ? undefined : at,
      categoryId: i%9 ? undefined : 'life' })
  }
  const rows = flattenTree(plan, new Set())
  const leaves = rows.filter(row => row.node.kind === 'task')
  assert.deepEqual(leaves.map(row => row.categoryId), leaves.map(row => effectivePlanCategory(ws, plan, row.node.id)))
  const times = []
  for (let repeat=0; repeat<8; repeat++) {
    const start = performance.now()
    const result = findPlanTasks(rows,'卷47 译名',true,30)
    assert.equal(result.total,60)
    assert.equal(result.items.length,30)
    assert.equal(result.items[0].path,'卷47')
    assert.equal(result.items[0].node.id,'g47-1')
    if (repeat) times.push(Number((performance.now()-start).toFixed(2)))
  }
  console.log(JSON.stringify({ groups: 48, tasks: leaves.length, sameCategoryForAll: true, query: '卷47 译名',
    matchingUnfinished: 60, firstPage: 30, timingsMs: times }))
} finally { await app.close() }
