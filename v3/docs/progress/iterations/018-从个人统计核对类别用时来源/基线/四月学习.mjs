import { createServer, preview } from 'vite'
import { chromium } from 'playwright'

const modules = await createServer({ configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null } })
const web = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 3448, strictPort: true } })
const browser = await chromium.launch({ args: ['--no-sandbox'] })
try {
  const { emptyWorkspace } = await modules.ssrLoadModule('/src/domain/initial.ts')
  const state = emptyWorkspace('3.2.6', '2026-05-02T12:00:00Z', 'UTC')
  const record = { categoryId: 'study', note: '', source: 'manual', timing: 'actual' }
  state.records.push(
    { ...record, id: 'index', title: '编写索引', startAt: '2026-04-30T23:40:00Z', endAt: '2026-04-30T23:55:00Z' },
    { ...record, id: 'proof', title: '跨月校样', startAt: '2026-04-30T23:50:00Z', endAt: '2026-05-01T00:20:00Z' },
  )
  const page = await browser.newPage({ baseURL: 'http://127.0.0.1:3448' })
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'study.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  await page.getByRole('button', { name: '确认替换并导入' }).click()
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  await page.goto('/#/monthly?month=2026-04')
  const panel = page.locator('.panel').filter({ has: page.getByRole('heading', { name: '本月时间分配' }) })
  await panel.getByText('学习', { exact: true }).waitFor()
  const open = panel.getByRole('button', { name: /学习/ })
  const observed = await panel.locator('.category-row').first().innerText()
  const offered = await open.count() === 1
  if (offered) await open.click()
  console.log(JSON.stringify({ category: observed.replace(/\s+/g, ' ').trim(), offered,
    linkedRecords: await panel.locator('a[href*="/time/records/"]').allTextContents() }))
  await page.goto('/#/history?source=record&since=2026-04-01&until=2026-04-30')
  await page.getByRole('link', { name: /编写索引/ }).waitFor()
  console.log(JSON.stringify({ historyApril: await page.locator('a[href*="/time/records/"]').allTextContents() }))
} finally {
  await browser.close()
  await new Promise(resolve => web.httpServer.close(resolve))
  await modules.close()
}
