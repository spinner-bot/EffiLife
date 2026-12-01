import { createServer, preview } from 'vite'
import { chromium } from 'playwright'

const modules = await createServer({ configFile: false, appType: 'custom', logLevel: 'error', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const web = await preview({ configFile: false, build: { outDir: process.argv[2] || 'dist' }, preview: { host: '127.0.0.1', port: 3454, strictPort: true } })
const browser = await chromium.launch({ args: ['--no-sandbox'] })
try {
  const { emptyWorkspace } = await modules.ssrLoadModule('/src/domain/initial.ts')
  const at = '2026-12-01T12:00:00+08:00'
  const ws = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  for (const [id, title, note] of [['proof','年刊校样','等作者确认译名'], ['move','准备搬家','已约好看房']]) {
    ws.plans.push({ id, title, description: '', createdAt: at, updatedAt: at, nodes: [], logs: [{ id: 'log-'+id, occurredAt: at, kind: 'progress', content: note, recordIds: [] }] })
  }
  function record(id, title, planId, startAt, endAt, timing = 'actual') {
    ws.records.push({ id, title, planId, startAt, endAt, timing, categoryId: 'work', note: '', source: 'manual' })
  }
  record('cross','夜间核对','proof','2026-11-29T23:50:00+08:00','2026-11-30T00:20:00+08:00')
  record('proof1','校正文','proof','2026-12-01T09:00:00+08:00','2026-12-01T09:40:00+08:00')
  record('proof2','核图表','proof','2026-12-01T09:25:00+08:00','2026-12-01T09:50:00+08:00','confirmed-reference')
  record('other','处理邮件',undefined,'2026-12-01T09:30:00+08:00','2026-12-01T09:55:00+08:00')
  const page = await browser.newPage({ baseURL: 'http://127.0.0.1:3454', viewport: { width: 390, height: 844 } })
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'sample.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(ws)) })
  await page.getByRole('button', { name: '确认替换并导入' }).click()
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  for (const path of ['/weekly?date=2026-12-02','/monthly?month=2026-12']) {
    await page.goto('/#'+path)
    const title = path.startsWith('/weekly') ? '每周回顾' : '月度回顾'
    await page.getByRole('heading', { level: 1, name: title, exact: true }).waitFor()
    await page.locator('.category-toggle').waitFor()
    const rows = page.locator('.report-plan-toggle')
    const report = { path, summary: await page.locator('.stat-value').allTextContents(), categories: await page.locator('.category-toggle').allInnerTexts(), plans: await rows.allInnerTexts() }
    console.log(JSON.stringify(report))
  }
} finally {
  await browser.close()
  await new Promise(resolve => web.httpServer.close(resolve))
  await modules.close()
}
