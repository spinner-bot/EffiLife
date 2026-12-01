import { createServer } from 'vite'
const server = await createServer({ configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false } })
try {
  const { dateTimeInput, parseDateTimeInput } = await server.ssrLoadModule('/src/ui/datetime.ts')
  for (const [zone, instant] of [
    ['Asia/Shanghai', '2026-12-01T15:48:37.625Z'],
    ['America/New_York', '2026-11-01T06:15:18.400Z'],
  ]) {
    const field = dateTimeInput(instant, zone)
    const parsed = parseDateTimeInput(field, zone)
    console.log(JSON.stringify({ zone, instant, field, parsed, differenceMs: Date.parse(parsed) - Date.parse(instant) }))
  }
} finally { await server.close() }

