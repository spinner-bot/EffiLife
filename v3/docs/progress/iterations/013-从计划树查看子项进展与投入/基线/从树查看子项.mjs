import { createServer, preview } from 'vite'
import { chromium } from 'playwright'

const modules = await createServer({ configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null } })
const web = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 3443, strictPort: true } })
const browser = await chromium.launch({ args: ['--no-sandbox'] })
try {
  const { emptyWorkspace } = await modules.ssrLoadModule('/src/domain/initial.ts')
  const at = '2026-04-08T01:00:00Z', state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  const fields = { kind: 'task', description: '', parentId: null, categoryId: 'work', estimatedMinutes: 0 }
  state.plans.push({ id: 'publication', title: '春季校样', description: '', createdAt: at, updatedAt: at,
    nodes: [{ ...fields, id: 'citations', title: '核对引文', order: 0 }, { ...fields, id: 'tables', title: '核对表格', order: 1 }],
    logs: [{ id: 'log-a', kind: 'progress', occurredAt: at, taskId: 'citations', content: '已核对三条出处', recordIds: [] },
      { id: 'log-b', kind: 'progress', occurredAt: '2026-04-08T01:20:00Z', taskId: 'tables', content: '复核表格数据', recordIds: ['timed'] }] })
  state.records.push({ id: 'timed', title: '复核表格数据', note: '', categoryId: 'work', source: 'manual', timing: 'actual', planId: 'publication', taskId: 'tables', logId: 'log-b',
    startAt: at, endAt: '2026-04-08T01:20:00Z' })
  const page = await browser.newPage({ baseURL: 'http://127.0.0.1:3443' })
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'synthetic.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  await page.getByRole('button', { name: '确认替换并导入' }).click()
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  await page.goto('/#/plans/publication')
  const tree = page.locator('[data-node-id="citations"]')
  await tree.waitFor()
  const treeTaskHasLink = await tree.getByRole('link', { name: '核对引文', exact: true }).count() > 0
  const before = new URL(page.url()).hash
  await tree.getByText('核对引文', { exact: true }).click()
  if (treeTaskHasLink) await page.getByRole('heading', { name: '核对引文', exact: true }).waitFor()
  const after = new URL(page.url()).hash
  const logsAfterTreeClick = await page.locator('.log-content').allTextContents()
  if (!treeTaskHasLink) {
    await page.locator('.log-entry').filter({ hasText: '已核对三条出处' }).getByRole('link', { name: '核对引文', exact: true }).click()
    await page.waitForURL('**/plans/publication?task=citations')
  }
  console.log(JSON.stringify({ before, afterTreeClick: after, logsAfterTreeClick, filteredLogs: await page.locator('.log-content').allTextContents(),
    selectedViewTotals: await page.locator('.stat-value').allTextContents(), treeTaskHasLink }))
} finally {
  await browser.close()
  await new Promise(resolve => web.httpServer.close(resolve))
  await modules.close()
}
