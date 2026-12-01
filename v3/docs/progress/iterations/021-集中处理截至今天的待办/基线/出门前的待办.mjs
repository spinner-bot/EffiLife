import { createServer, preview } from 'vite'
import { chromium } from 'playwright'

const modules = await createServer({ configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null } })
const web = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 3450, strictPort: true } })
const browser = await chromium.launch({ args: ['--no-sandbox'] })
try {
  const { emptyWorkspace } = await modules.ssrLoadModule('/src/domain/initial.ts')
  const now = '2026-12-02T01:00:00Z', created = '2026-11-20T01:00:00Z'
  const state = emptyWorkspace('3.2.6', now, 'Asia/Shanghai')
  const common = { description: '', categoryId: 'work', status: 'pending', createdAt: created, updatedAt: created,
    startAt: created, priorityRank: 5, important: false, urgent: false, estimatedMinutes: 0, recordIds: [], tags: [] }
  state.todos = [
    { id: 'return', title: '还图书', deadline: '2026-12-01T10:00:00Z' },
    { id: 'proof', title: '发校样', deadline: '2026-12-02T09:30:00Z', deadlineWarningDays: 0 },
    { id: 'keys', title: '交钥匙', deadline: '2026-12-02T16:00:00Z', pinned: true },
    { id: 'read', title: '整理书单' },
  ].map(todo => ({ ...common, ...todo }))
  const page = await browser.newPage({ baseURL: 'http://127.0.0.1:3450', viewport: { width: 390, height: 844 } })
  await page.clock.setFixedTime(new Date(now))
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'todos.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  await page.getByRole('button', { name: '确认替换并导入' }).click()
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  await page.goto('/#/todos')
  await page.locator('[data-todo-id="proof"]').waitFor()
  const link = page.getByRole('link', { name: '截至今天', exact: true })
  const offered = await link.count() > 0
  console.log(JSON.stringify({ offered, pendingRows: await page.locator('[data-todo-id] .row-title').allInnerTexts(),
    proofDeadline: await page.locator('[data-todo-id="proof"] .row-detail strong').innerText() }))
  if (offered) {
    await link.click()
    await page.getByRole('heading', { name: '截至今天' }).waitFor()
    console.log(JSON.stringify({ titles: await page.locator('.due-row .row-title').allInnerTexts(),
      localDeadlines: await page.locator('.due-row time').allInnerTexts() }))
  }
} finally {
  await browser.close()
  await new Promise(resolve => web.httpServer.close(resolve))
  await modules.close()
}
