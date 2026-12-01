import { createServer } from 'vite'
const server = await createServer({ configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false } })
try {
  const { dateTimeInput, parseDateTimeInput, defaultRecordEnd } = await server.ssrLoadModule('/src/ui/datetime.ts')
  const { minutesBetween } = await server.ssrLoadModule('/src/domain/time.ts')
  const zone = 'America/New_York'
  const end = parseDateTimeInput('2026-11-01T02:15', zone)
  const requested = 45
  const calculated = new Date(Date.parse(end) - requested * 60000).toISOString()
  const reparsed = parseDateTimeInput(dateTimeInput(calculated, zone), zone)
  console.log(JSON.stringify({ scenario: 'elapsed across a repeated hour', requested, calculated, reparsed, displayedMinutes: minutesBetween(reparsed, end) }))
  const observed = '2026-12-02T08:00:37.625Z', now = '2026-12-02T08:01:00.000Z'
  const rounded = parseDateTimeInput(dateTimeInput(observed, 'UTC'), 'UTC')
  console.log(JSON.stringify({ scenario: 'confirm a recent exact observation', observed, rounded, observedSeconds: minutesBetween(observed, now) * 60, roundedSeconds: minutesBetween(rounded, now) * 60 }))
  const later = '2026-11-01T06:18:00.000Z'
  const stored = parseDateTimeInput(defaultRecordEnd(later, zone), zone)
  console.log(JSON.stringify({ scenario: 'record at the current repeated hour', actual: later, stored }))
} finally { await server.close() }
