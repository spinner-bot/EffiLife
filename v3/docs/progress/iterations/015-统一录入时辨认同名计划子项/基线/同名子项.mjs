import { createServer, preview } from 'vite'
import { chromium } from 'playwright'

const modules = await createServer({ configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null } })
const web = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 3445, strictPort: true } })
const browser = await chromium.launch({ args: ['--no-sandbox'] })
try {
  const { emptyWorkspace } = await modules.ssrLoadModule('/src/domain/initial.ts')
  const at = '2026-04-08T01:00:00Z', state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  const node = { description: '', estimatedMinutes: 0 }
  state.plans.push({ id: 'proof', title: '校样', description: '', createdAt: at, updatedAt: at, logs: [], nodes: [
    { ...node, kind: 'group', id: 'text', title: '正文', parentId: null, order: 0 },
    { ...node, kind: 'task', id: 'text-check', title: '核对引用', parentId: 'text', order: 0 },
    { ...node, kind: 'group', id: 'appendix', title: '附录', parentId: null, order: 1 },
    { ...node, kind: 'task', id: 'appendix-check', title: '核对引用', parentId: 'appendix', order: 0 },
  ] })
  const page = await browser.newPage({ baseURL: 'http://127.0.0.1:3445' })
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'paths.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  await page.getByRole('button', { name: '确认替换并导入' }).click()
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  await page.goto('/#/')
  await page.locator('.app-topbar').getByRole('button', { name: '记录行动' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.locator('select').first().selectOption('plan:proof')
  await dialog.getByLabel('计划子项').locator('option[value="appendix-check"]').waitFor({ state: 'attached' })
  const labels = await dialog.getByLabel('计划子项').locator('option').evaluateAll(options =>
    options.filter(option => option.value).map(option => ({ label: option.label, group: option.closest('optgroup')?.label || '', value: option.value })))
  console.log(JSON.stringify({ plan: '校样', labels, distinguishable: new Set(labels.map(item => item.group + '/' + item.label)).size === labels.length }))
} finally {
  await browser.close()
  await new Promise(resolve => web.httpServer.close(resolve))
  await modules.close()
}
