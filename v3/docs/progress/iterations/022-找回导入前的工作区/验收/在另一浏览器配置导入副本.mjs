import { createServer, preview } from 'vite'
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'

const modules = await createServer({ configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null } })
const web = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 3451, strictPort: true } })
const browser = await chromium.launch({ args: ['--no-sandbox'] })
async function add(page, title) {
  await page.goto('/#/todos')
  await page.locator('.quick-capture input').fill(title)
  await page.locator('.quick-capture button').click()
  await page.locator('[data-todo-id]').filter({ hasText: title }).waitFor()
}
async function importFile(page, file) {
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles(file)
  await page.getByRole('button', { name: '确认替换并导入' }).click()
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
}
try {
  const { emptyWorkspace } = await modules.ssrLoadModule('/src/domain/initial.ts')
  const at = '2026-12-02T04:00:00Z', baseURL = 'http://127.0.0.1:3451'
  const source = await browser.newPage({ baseURL, timezoneId: 'Asia/Shanghai' })
  await source.clock.setFixedTime(new Date(at))
  await add(source, '领取本机收据')
  const blank = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  await importFile(source, { name: '旧电脑.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(blank)) })
  await add(source, '导入后去取快递')
  await source.goto('/#/more/settings')
  await source.getByRole('button', { name: '导入前的工作区', exact: true }).click()
  const download = source.waitForEvent('download')
  await source.getByRole('button', { name: '导出这份副本', exact: true }).click()
  const file = await download
  const exported = fileURLToPath(new URL('导入前的收据.d3el', import.meta.url))
  await file.saveAs(exported)
  await source.getByRole('button', { name: '取消', exact: true }).click()
  const target = await browser.newPage({ baseURL, timezoneId: 'America/New_York' })
  await importFile(target, exported)
  for (const [page, title] of [[source, '导入后去取快递'], [target, '领取本机收据']]) {
    await page.goto('/#/todos')
    await page.reload()
    await page.locator('[data-todo-id]').filter({ hasText: title }).waitFor()
    if (await page.locator('[data-todo-id]').count() !== 1) throw new Error('Unexpected extra to-do')
  }
  console.log(JSON.stringify({ archive: file.suggestedFilename(), source: await source.locator('[data-todo-id] .row-title').allInnerTexts(),
    independentProfile: await target.locator('[data-todo-id] .row-title').allInnerTexts(), bothReopened: true }))
} finally {
  await browser.close()
  await new Promise(resolve => web.httpServer.close(resolve))
  await modules.close()
}
