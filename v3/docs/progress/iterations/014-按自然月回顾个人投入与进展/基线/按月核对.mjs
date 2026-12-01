import { createServer, preview } from 'vite'
import { chromium } from 'playwright'

const modules = await createServer({ configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null } })
const web = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 3444, strictPort: true } })
const browser = await chromium.launch({ args: ['--no-sandbox'] })
try {
  const { emptyWorkspace } = await modules.ssrLoadModule('/src/domain/initial.ts')
  const at = '2024-02-15T09:30:00Z'
  const state = emptyWorkspace('3.2.6', at, 'UTC')
  const rows = [
    ['entrance', '跨入二月', '2024-01-31T23:50:00Z', '2024-02-01T00:10:00Z'],
    ['proof', '校对附录', '2024-02-15T09:00:00Z', at],
    ['reference', '核对图版', '2024-02-15T09:10:00Z', '2024-02-15T09:20:00Z'],
    ['exit', '跨出二月', '2024-02-29T23:40:00Z', '2024-03-01T00:10:00Z'],
    ['outside', '三月电话', '2024-03-01T12:00:00Z', '2024-03-01T12:20:00Z'],
  ]
  state.records = rows.map(([id, title, startAt, endAt]) => ({ id, title, note: '', categoryId: 'work', startAt, endAt,
    timing: id === 'reference' ? 'confirmed-reference' : 'actual', source: 'manual' }))
  state.plans.push({ id: 'paper', title: '校样', description: '', createdAt: at, updatedAt: at, nodes: [],
    logs: [{ id: 'l', content: '向作者确认来源', kind: 'progress', occurredAt: at, recordIds: [] }] })
  const page = await browser.newPage({ baseURL: 'http://127.0.0.1:3444' })
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'month.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  await page.getByRole('button', { name: '确认替换并导入' }).click()
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  await page.goto('/#/weekly?date=2024-02-15')
  await page.getByRole('heading', { name: '每周回顾' }).waitFor()
  const monthLink = page.getByRole('link', { name: '月度回顾', exact: true })
  const offersMonthlyReview = await monthLink.count() > 0
  const weeks = []
  for (const date of ['2024-02-01','2024-02-08','2024-02-15','2024-02-22','2024-02-29']) {
    await page.getByLabel('日期', { exact: true }).fill(date)
    await page.waitForURL('**/weekly?date=' + date)
    weeks.push([date, await page.locator('.stats-grid .stat-value').first().innerText()])
  }
  let month
  if (offersMonthlyReview) {
    await monthLink.click()
    await page.getByRole('heading', { name: '月度回顾' }).waitFor()
    month = await page.locator('.stats-grid .stat-value').allTextContents()
  }
  await page.goto('/#/history?since=2024-02-01&until=2024-02-29')
  await page.locator('.activity-row').first().waitFor()
  console.log(JSON.stringify({ offersMonthlyReview, weeks, month, historyTitles: await page.locator('.activity-row .row-title > span:last-child').allTextContents() }))
} finally {
  await browser.close()
  await new Promise(resolve => web.httpServer.close(resolve))
  await modules.close()
}
