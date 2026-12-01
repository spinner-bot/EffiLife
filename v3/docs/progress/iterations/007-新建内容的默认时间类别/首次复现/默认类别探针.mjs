import { createServer } from 'vite'
const server = await createServer({ configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false } })
try {
  const { execute } = await server.ssrLoadModule('/src/domain/engine.ts')
  const { emptyWorkspace } = await server.ssrLoadModule('/src/domain/initial.ts')
  const context = { now: '2026-12-02T10:00:00Z', id: () => 'new-item' }
  const workspace = emptyWorkspace('3.2.6', context.now, 'Asia/Shanghai')
  workspace.categories = [{ id: 'personal', name: '个人', color: '#558866', difficulty: 3, icon: 'book' }]
  for (const command of [
    { type: 'saveTodo', title: '取资料' },
    { type: 'recordAction', title: '阅读', content: '', startAt: '2026-12-02T09:00:00Z', endAt: context.now },
    { type: 'createPlan', title: '搬家' },
  ]) {
    try {
      const { workspace: next } = execute(workspace, { command, operationId: 'probe' }, context)
      console.log(JSON.stringify({ command: command.type, category: (next.todos[0] || next.records[0] || next.plans[0]).categoryId }))
    } catch (error) { console.log(JSON.stringify({ command: command.type, error: error.code })) }
  }
} finally { await server.close() }
