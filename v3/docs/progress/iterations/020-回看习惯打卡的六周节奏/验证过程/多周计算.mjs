import { createServer } from 'vite'

const server = await createServer({ configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null } })
try {
  const { emptyWorkspace } = await server.ssrLoadModule('/src/domain/initial.ts')
  const { checkInWeek, previousCheckInWeeks } = await server.ssrLoadModule('/src/domain/check-ins.ts')
  const { shiftDate, weekStart } = await server.ssrLoadModule('/src/domain/calendar-week.ts')
  const anchor = '2026-12-02', state = emptyWorkspace('3.2.6', anchor + 'T12:00:00Z', 'Asia/Shanghai')
  const goal = { kind: 'category', targetId: 'study', daysPerWeek: 3 }
  state.checkIns = [goal]
  const base = Date.parse(anchor + 'T00:00:00Z')
  for (let i = 1; i <= 12000; i++) {
    const end = base - i * 48 * 60_000
    state.records.push({ id: String(i), title: '示例行动', categoryId: i % 3 ? 'study' : 'life', note: '',
      timing: 'actual', source: 'manual', startAt: new Date(end - 600_000).toISOString(), endAt: new Date(end).toISOString() })
  }
  const first = weekStart(anchor, state.preferences.weekStartsOn)
  const separate = () => Array.from({length: 6}, (_, i) => checkInWeek(state, shiftDate(first, -7 * (i + 1))).goals[0].count)
  const combined = () => previousCheckInWeeks(state, goal, anchor).map(week => week.count)
  const expected = JSON.stringify(separate())
  if (JSON.stringify(combined()) !== expected) throw Error('Historical day counts differ')
  const samples = { separate: [], combined: [] }
  for (let run = 0; run < 5; run++) {
    for (const key of run % 2 ? ['combined','separate'] : ['separate','combined']) {
      const start = performance.now()
      const counts = key === 'separate' ? separate() : combined()
      if (JSON.stringify(counts) !== expected) throw Error('Unstable counts')
      samples[key].push(Math.round((performance.now() - start) * 10) / 10)
    }
  }
  console.log(JSON.stringify({ records: state.records.length, counts: JSON.parse(expected), unit: 'ms', samples }))
} finally { await server.close() }
