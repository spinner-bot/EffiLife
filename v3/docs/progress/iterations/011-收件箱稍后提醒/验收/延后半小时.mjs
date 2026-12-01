import assert from 'node:assert/strict'
import { createServer, preview } from 'vite'
import { chromium } from 'playwright'

const at = '2026-04-09T01:00:00Z', later = '2026-04-09T01:30:00Z'
const modules = await createServer({ configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null } })
const web = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 3441, strictPort: true } })
const browser = await chromium.launch({ args: ['--no-sandbox'] })
try {
  const { emptyWorkspace } = await modules.ssrLoadModule('/src/domain/initial.ts')
  const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  state.todos.push({ id: 'delivery', title: '归还借阅设备', description: '', categoryId: 'work', status: 'pending',
    createdAt: at, updatedAt: at, startAt: at, deadline: '2026-04-09T00:30:00Z',
    priorityRank: 1, urgent: false, important: false, estimatedMinutes: 0, tags: [], recordIds: [] })
  const context = await browser.newContext({ baseURL: 'http://127.0.0.1:3441' })
  const page = await context.newPage()
  await page.clock.setFixedTime(new Date(at))
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'synthetic.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  await page.getByRole('button', { name: '确认替换并导入' }).click()
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  const bell = page.locator('.inbox-link')
  await bell.click()
  const row = page.locator('.inbox-row')
  const initial = await bell.getAttribute('aria-label'), message = await row.innerText()
  const deferAvailable = await page.getByRole('button', { name: /稍后提醒|推迟提醒/ }).count()
  await row.click()
  await page.locator('.list-row[data-selected=true]').waitFor()
  await page.getByRole('link', { name: '返回', exact: true }).click()
  const afterReading = await bell.getAttribute('aria-label')
  await page.getByRole('button', { name: /稍后提醒/ }).click()
  await page.getByRole('menuitem', { name: '30 分钟后' }).click()
  const scheduled = await row.locator('.wake-time time').getAttribute('datetime')
  const deadline = await row.locator('time').first().getAttribute('datetime')
  await page.close()
  const reopened = await context.newPage()
  await reopened.clock.setFixedTime(new Date(later))
  await reopened.goto('/#/inbox')
  const reopenedRow = reopened.locator('.inbox-row')
  await reopenedRow.waitFor()
  const afterHalfHour = await reopened.locator('.inbox-link').getAttribute('aria-label')
  assert.equal(afterReading, '收件箱，0 条未读')
  assert.equal(afterHalfHour, '收件箱，1 条未读')
  assert.equal(Date.parse(scheduled), Date.parse(later))
  assert.equal(await reopenedRow.locator('time').first().getAttribute('datetime'), deadline)
  console.log(JSON.stringify({ initial, message, deferAvailable, afterReading, scheduled, deadline, afterHalfHour, rowAfterHalfHour: await reopenedRow.innerText() }))
} finally {
  await browser.close()
  await new Promise(resolve => web.httpServer.close(resolve))
  await modules.close()
}
