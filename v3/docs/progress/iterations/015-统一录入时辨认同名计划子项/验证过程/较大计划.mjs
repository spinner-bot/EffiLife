import { createServer } from 'vite'

const server = await createServer({ configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null } })
try {
  const { recordingTaskOptions } = await server.ssrLoadModule('/src/features/recording/task-options.ts')
  function measure(name, nodes) {
    const samples = []
    try {
      let count = 0
      for (let i = 0; i < 5; i++) {
        const start = performance.now()
        count = recordingTaskOptions({ nodes }).length
        samples.push(Math.round((performance.now() - start) * 10) / 10)
      }
      console.log(JSON.stringify({ name, nodes: nodes.length, options: count, medianMs: samples.sort((a,b) => a-b)[2] }))
    } catch (error) {
      console.log(JSON.stringify({ name, nodes: nodes.length, error: error.name, message: error.message }))
    }
  }
  const node = (id, title, kind, parentId, order) => ({ id, title, kind, parentId, order, description: '', estimatedMinutes: 0 })
  measure('many groups', Array.from({ length: 3000 }, (_, i) => [node('g'+i, '批次'+i, 'group', null, i), node('t'+i, '核对', 'task', 'g'+i, 0)]).flat())
  const chain = Array.from({ length: 3500 }, (_, i) => node('g'+i, '阶段'+i, 'group', i ? 'g'+(i-1) : null, 0))
  measure('deep group chain', [...chain, node('t', '复核', 'task', chain.at(-1).id, 0)])
} finally {
  await server.close()
}
