import { createServer, preview } from 'vite'
import { chromium } from 'playwright'

const modules = await createServer({ configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null } })
const web = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 3451, strictPort: true } })
const browser = await chromium.launch({ args: ['--no-sandbox'] })
try {
  const { emptyWorkspace } = await modules.ssrLoadModule('/src/domain/initial.ts')
  const at = '2026-12-02T04:00:00Z', ws = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  const plan = { id: 'issue', title: '年刊校样', description: '', categoryId: 'work', createdAt: at, updatedAt: at, nodes: [], logs: [] }
  function add(id, title, kind, parentId, description = '') {
    plan.nodes.push({ id, title, kind, parentId, description, order: plan.nodes.length, estimatedMinutes: 0 })
  }
  for (const [id,title] of [['main','正文'],['appendix','附录']]) {
    add(id,title,'section',null)
    add(id+'-notes','注释','group',id)
    add(id+'-proof','核对引文','task',id+'-notes','确认作者译名')
  }
  ws.plans.push(plan)
  const page = await browser.newPage({ baseURL: 'http://127.0.0.1:3451', viewport: { width: 390, height: 844 } })
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'issue.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(ws)) })
  await page.getByRole('button', { name: '确认替换并导入' }).click()
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  await page.goto('/#/plans/issue')
  const tree = page.locator('.plan-tree')
  const titles = tree.getByRole('link', { name: '核对引文', exact: true })
  await titles.first().waitFor()
  const initially = await titles.count()
  await tree.getByRole('button', { name: '正文', exact: true }).click()
  await tree.getByRole('button', { name: '附录', exact: true }).click()
  await titles.first().waitFor({ state: 'hidden' })
  const search = page.getByRole('searchbox', { name: '查找计划子项', exact: true })
  const offered = await search.count() > 0
  console.log(JSON.stringify({ initially, visibleAfterCollapse: await titles.count(), offered }))
  if (offered) {
    await search.fill('附录 引文')
    const row = page.locator('.task-search-result')
    await row.first().waitFor()
    console.log(JSON.stringify({ matches: await row.count(), content: await row.first().innerText() }))
  }
} finally {
  await browser.close()
  await new Promise(resolve => web.httpServer.close(resolve))
  await modules.close()
}
