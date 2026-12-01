import { createServer, preview } from 'vite'
import { chromium } from 'playwright'
const modules = await createServer({ configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false } })
const web = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 3440, strictPort: true } })
const browser = await chromium.launch({ args: ['--no-sandbox'] })
try {
  const { emptyWorkspace } = await modules.ssrLoadModule('/src/domain/initial.ts')
  const now = '2026-04-09T10:00:00Z', state = emptyWorkspace('3.2.6', now, 'Asia/Shanghai')
  state.plans.push({ id: 'review', title: '论文检查', description: '', createdAt: now, updatedAt: now, nodes: [],
    logs: [{ id: 'source', kind: 'progress', occurredAt: now, content: '核对了引文', recordIds: [] }] })
  state.todos.push({ id: 'delivery', title: '取回书稿', description: '', categoryId: 'work', status: 'completed', completedAt: now,
    createdAt: now, updatedAt: now, startAt: now, priorityRank: 1, urgent: false, important: false, estimatedMinutes: 0, tags: [], recordIds: [] })
  const page = await browser.newPage({ baseURL: 'http://127.0.0.1:3440' })
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'synthetic.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  await page.getByRole('button', { name: '确认替换并导入' }).click()
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  await page.goto('/#/weekly?date=2026-04-09')
  const row = page.locator('.week-day[href*="date=2026-04-09"]')
  const weeklyDay = await row.innerText()
  await row.click()
  await page.waitForURL('**/#/time?date=2026-04-09&week=2026-04-09')
  await page.getByLabel('日期', { exact: true }).waitFor()
  const result = { weeklyDay, landing: new URL(page.url()).hash, timedRows: await page.locator('.compact-record').count(),
    logTextVisible: await page.getByText('核对了引文', { exact: true }).isVisible(), completedTodoVisible: await page.getByText('取回书稿', { exact: true }).isVisible() }
  console.log(JSON.stringify(result))
} finally {
  await browser.close()
  await new Promise(resolve => web.httpServer.close(resolve))
  await modules.close()
}
