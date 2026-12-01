import { createServer, preview } from 'vite'
import { chromium } from 'playwright'

const modules = await createServer({ configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null } })
const web = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 3449, strictPort: true } })
const browser = await chromium.launch({ args: ['--no-sandbox'] })
try {
  const { emptyWorkspace } = await modules.ssrLoadModule('/src/domain/initial.ts')
  const now = '2026-04-09T12:15:26Z'
  const state = emptyWorkspace('3.2.6', now, 'Asia/Shanghai')
  state.todos.push({ id: 'library', title: '归还借阅设备', description: '', categoryId: 'work', status: 'pending', createdAt: now, updatedAt: now, startAt: now,
    deadline: '2026-04-09T11:00:00Z', priorityRank: 1, urgent: false, important: false, estimatedMinutes: 0, tags: [], recordIds: [] })
  const page = await browser.newPage({ baseURL: 'http://127.0.0.1:3449' })
  await page.clock.setFixedTime(new Date(now))
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'library.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  await page.getByRole('button', { name: '确认替换并导入' }).click()
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  await page.goto('/#/inbox')
  await page.getByRole('button', { name: /稍后提醒.*归还借阅设备/ }).click()
  console.log(JSON.stringify({ localNow: '2026-04-09 20:15:26', desired: '2026-04-10 09:00:00', options: await page.getByRole('menuitem').allTextContents() }))
} finally {
  await browser.close()
  await new Promise(resolve => web.httpServer.close(resolve))
  await modules.close()
}
