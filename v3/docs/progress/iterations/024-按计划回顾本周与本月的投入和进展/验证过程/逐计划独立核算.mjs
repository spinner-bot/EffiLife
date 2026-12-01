import assert from 'node:assert/strict'
import { createServer } from 'vite'

const vite = await createServer({ configFile: false, appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
try {
  const { emptyWorkspace } = await vite.ssrLoadModule('/src/domain/initial.ts')
  const { weeklyReview, monthlyReview } = await vite.ssrLoadModule('/src/domain/weekly-review.ts')
  const at = '2026-10-25T00:00:00Z', start = Date.parse(at)
  const ws = emptyWorkspace('3.2.6', at, 'America/New_York')
  const iso = n => new Date(n).toISOString()
  for (let i = 0; i < 17; i++) ws.plans.push({ id: 'p'+i, title: '项目 '+(i%4), nodes: [], logs: [], createdAt: at, updatedAt: at, description: '' })
  for (let i = 0; i < 2400; i++) {
    const plan = ws.plans[i % 19]
    const from = start + ((i*47 + (i%5)*13) % (39*24*60)) * 60000 + i%913
    const end = from + (30 + i%491)*60000 + 367
    const record = { id: 'r'+i, title: '校对', planId: plan?.id, categoryId: 'work', source: 'manual', note: '', timing: i%4 ? 'actual' : 'confirmed-reference', startAt: iso(from), endAt: iso(end) }
    ws.records.push(record)
    if (plan && i%3 === 0) {
      const timed = i%2 === 0
      const id = 'l'+i
      if (timed) record.logId = id
      plan.logs.push({ id, occurredAt: iso(end+120000), kind: 'progress', content: '记录进展', recordIds: timed ? [record.id] : [] })
    }
  }
  // Sweep endpoints independently. Each millisecond counts once while at least one interval is open.
  function covered(spans) {
    const edges = spans.flatMap(([a,b]) => [[a,1],[b,-1]]).sort((a,b) => a[0]-b[0])
    let active = 0, last = 0, ms = 0
    for (const [point, delta] of edges) {
      if (active > 0) ms += point-last
      last = point
      active += delta
    }
    return ms
  }
  for (const [period, lo, hi, report] of [
    ['week','2026-10-26T04:00:00Z','2026-11-02T05:00:00Z',weeklyReview(ws,'2026-11-01')],
    ['month','2026-11-01T04:00:00Z','2026-12-01T05:00:00Z',monthlyReview(ws,'2026-11')],
  ]) {
    const first = Date.parse(lo), last = Date.parse(hi)
    const expected = []
    for (const plan of ws.plans) {
      const logs = plan.logs.filter(l => Date.parse(l.occurredAt) >= first && Date.parse(l.occurredAt) < last)
      const records = ws.records.filter(r => r.planId === plan.id && Date.parse(r.startAt) < last && Date.parse(r.endAt) > first)
      const span = r => [Math.max(first, Date.parse(r.startAt)), Math.min(last, Date.parse(r.endAt))]
      const all = records.map(span), elapsed = covered(all)
      if (logs.length || records.length) expected.push([plan.id, elapsed,
        all.reduce((sum,[a,b]) => sum+b-a,0)-elapsed, covered(records.filter(r => r.timing === 'confirmed-reference').map(span)),
        logs.map(l => l.id).sort(), logs.filter(l => !l.recordIds.length).length, records.map(r => r.id).sort()])
    }
    const actual = report.plans.map(p => [p.plan.id, ...[p.minutes,p.overlap,p.reference].map(n => Math.round(n*60000)), p.logs.map(l => l.log.id).sort(), p.untimed, p.sources.map(s => s.record.id).sort()])
    const order = (a,b) => a[0].localeCompare(b[0])
    assert.deepEqual(actual.sort(order), expected.sort(order))
    console.log(JSON.stringify({ period, lo, hi, inputRecords: ws.records.length, plansVerified: actual.length, periodPlanRecords: actual.reduce((n,p)=>n+p[6].length,0), periodPlanLogs: actual.reduce((n,p)=>n+p[4].length,0), perPlanMillisecondsAndSourceIdsAgree: true }))
  }
} finally { await vite.close() }
