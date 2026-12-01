import { createServer, preview } from 'vite'
import { chromium } from 'playwright'

const modules = await createServer({ configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null } })
const web = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 3446, strictPort: true } })
const browser = await chromium.launch({ args: ['--no-sandbox'] })
try {
  const { emptyWorkspace } = await modules.ssrLoadModule('/src/domain/initial.ts')
  const at = '2026-04-08T01:00:00Z', state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  state.categories.push({ id: 'travel', name: '出行', color: '#337070', icon: 'time', difficulty: 0 })
  state.records.push({ id: 'morning', title: '取书', categoryId: 'travel', note: '昨天绕路取书', timing: 'actual', source: 'manual',
    startAt: '2026-04-08T00:35:00Z', endAt: at })
  const page = await browser.newPage({ baseURL: 'http://127.0.0.1:3446' })
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'commute.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  await page.getByRole('button', { name: '确认替换并导入' }).click()
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  await page.goto('/#/time?date=2026-04-09')
  await page.getByLabel('日期', { exact: true }).waitFor()
  await page.locator('.app-topbar').getByRole('button', { name: '记录行动' }).click()
  const dialog = page.getByRole('dialog')
  const name = dialog.getByLabel('名称', { exact: true })
  await name.waitFor()
  const source = dialog.getByRole('button', { name: /取书/ })
  const offered = await source.count() > 0
  if (offered) { await source.click(); console.log(JSON.stringify(await source.locator('.category-badge').evaluate(e => ({ width:e.clientWidth, textWidth:e.scrollWidth, label:e.textContent })))) }
  console.log(JSON.stringify({ offered, name: await name.inputValue(), category: await dialog.getByLabel('时间类别').inputValue(),
    start: await dialog.getByLabel('开始时间').inputValue(), endDay: (await dialog.getByLabel('结束时间').inputValue()).slice(0, 10),
    note: await dialog.getByLabel('这次做了什么？').inputValue() }))
} finally {
  await browser.close()
  await new Promise(resolve => web.httpServer.close(resolve))
  await modules.close()
}
