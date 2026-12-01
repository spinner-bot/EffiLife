import { createServer, preview } from 'vite'
import { chromium } from 'playwright'

const modules = await createServer({ configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null } })
const web = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 3442, strictPort: true } })
const browser = await chromium.launch({ args: ['--no-sandbox'] })
try {
  const { emptyWorkspace } = await modules.ssrLoadModule('/src/domain/initial.ts')
  const at = '2026-04-08T01:00:00Z'
  const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  const fields = { note: '', categoryId: 'work', source: 'manual', timing: 'actual' }
  state.records.push({ ...fields, id: 'early', title: '校对第一页', startAt: at, endAt: '2026-04-08T01:20:00Z' },
    { ...fields, id: 'latest', title: '核对参考文献', todoId: 'paper', startAt: '2026-04-09T01:00:00Z', endAt: '2026-04-09T01:40:00Z' },
    { ...fields, id: 'unrelated', title: '接听物业电话', startAt: '2026-04-09T03:00:00Z', endAt: '2026-04-09T03:05:00Z' })
  state.todos.push({ id: 'paper', title: '交校样', description: '', categoryId: 'work', status: 'pending', createdAt: at, updatedAt: at, startAt: at,
    priorityRank: 1, urgent: false, important: false, estimatedMinutes: 0, tags: [], recordIds: ['early', 'latest'] })
  const page = await browser.newPage({ baseURL: 'http://127.0.0.1:3442' })
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'synthetic.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  await page.getByRole('button', { name: '确认替换并导入' }).click()
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  await page.goto('/#/todos?todo=paper')
  const link = page.getByRole('link', { name: '已记录 1 小时', exact: true })
  const label = await link.innerText()
  await link.click()
  const visibleLinks = name => page.getByRole('link', { name: new RegExp(name) }).filter({ visible: true })
  await visibleLinks('核对参考文献').first().waitFor()
  console.log(JSON.stringify({ label, landing: new URL(page.url()).hash,
    firstSessionVisible: await visibleLinks('校对第一页').count() > 0,
    latestSessionVisible: await visibleLinks('核对参考文献').count() > 0,
    unrelatedSessionVisible: await visibleLinks('接听物业电话').count() > 0 }))
} finally {
  await browser.close()
  await new Promise(resolve => web.httpServer.close(resolve))
  await modules.close()
}
