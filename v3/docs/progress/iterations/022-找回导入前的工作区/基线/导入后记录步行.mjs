import { preview, createServer } from 'vite'
import { chromium } from 'playwright'

const modules = await createServer({ configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null } })
const web = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 3451, strictPort: true } })
const browser = await chromium.launch({ args: ['--no-sandbox'] })
try {
  const page = await browser.newPage({ baseURL: 'http://127.0.0.1:3451', timezoneId: 'Asia/Shanghai' })
  const at = '2026-12-02T04:00:00Z'
  await page.clock.setFixedTime(new Date(at))
  await page.goto('/#/todos')
  await page.locator('.quick-capture input').fill('本机的医疗收据')
  await page.locator('.quick-capture button').click()
  await page.locator('[data-todo-id]').filter({ hasText: '本机的医疗收据' }).waitFor()
  const { emptyWorkspace } = await modules.ssrLoadModule('/src/domain/initial.ts')
  const imported = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档', { exact: true }).setInputFiles({ name: '旧电脑.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(imported)) })
  await page.getByRole('button', { name: '确认替换并导入' }).click()
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  await page.locator('.app-topbar').getByRole('button', { name: '记录行动', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('名称', { exact: true }).fill('中午步行')
  await dialog.getByLabel('开始时间', { exact: true }).fill('2026-12-02T11:45')
  await dialog.getByLabel('结束时间', { exact: true }).fill('2026-12-02T12:00')
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  await dialog.waitFor({ state: 'hidden' })
  await page.reload()
  await page.getByRole('button', { name: '恢复上一份有效备份' }).waitFor()
  const pinned = page.getByRole('button', { name: '导入前的工作区', exact: true })
  const available = await pinned.count() > 0
  if (available) {
    await pinned.click()
    await page.getByRole('dialog').getByRole('button', { name: '恢复这份副本', exact: true }).click()
  } else {
    await page.getByRole('button', { name: '恢复上一份有效备份' }).click()
    await page.getByRole('dialog').getByRole('button', { name: '确认', exact: true }).click()
  }
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  await page.goto('/#/todos')
  await page.locator('.quick-capture').waitFor()
  console.log(JSON.stringify({ offeredPreImport: available, restoredTodos: await page.locator('[data-todo-id] .row-title').allInnerTexts() }))
} finally {
  await browser.close()
  await new Promise(resolve => web.httpServer.close(resolve))
  await modules.close()
}
