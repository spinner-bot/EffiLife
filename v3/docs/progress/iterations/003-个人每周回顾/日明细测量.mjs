import { createServer } from 'vite'

const server = await createServer({
  configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false },
})
try {
  const { categoryDetails } = await server.ssrLoadModule('/src/domain/time-details.ts')
  const { emptyWorkspace } = await server.ssrLoadModule('/src/domain/initial.ts')
  const workspace = emptyWorkspace('3.3.0', undefined, 'Asia/Shanghai')
  const record = { title: '行动', note: '', categoryId: 'work', startAt: '2024-04-01T00:00:00Z', endAt: '2024-04-01T00:15:00Z', timing: 'actual', source: 'manual' }
  for (const rows of [100, 1000]) {
    workspace.records = Array.from({ length: rows }, (_, index) => ({ ...record, id: String(index) }))
    const start = performance.now()
    const groups = categoryDetails(workspace, '2024-04-02')
    console.log(JSON.stringify({ rows, visible: groups.length, elapsedMs: Math.round(performance.now() - start) }))
  }
} finally { await server.close() }
