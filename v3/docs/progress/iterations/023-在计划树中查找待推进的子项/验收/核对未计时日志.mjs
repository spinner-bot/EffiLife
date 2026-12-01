import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import JSZip from 'jszip'
import { createServer, preview } from 'vite'
import { chromium } from 'playwright'

const modules = await createServer({ configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null } })
const web = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 3452, strictPort: true } })
const browser = await chromium.launch({ args: ['--no-sandbox'] })
try {
  const { emptyWorkspace } = await modules.ssrLoadModule('/src/domain/initial.ts')
  const at = '2026-12-02T04:00:00Z'
  const ws = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  const plan = { id: 'issue', title: '年刊校样', description: '', categoryId: 'work', createdAt: at, updatedAt: at, nodes: [], logs: [] }
  for (const [id, title] of [['main', '正文'], ['appendix', '附录']]) {
    const common = { estimatedMinutes: 0, description: '', order: plan.nodes.length }
    plan.nodes.push({ ...common, id, title, parentId: null, kind: 'section' })
    plan.nodes.push({ ...common, id: id + '-notes', title: '注释', parentId: id, kind: 'group' })
    plan.nodes.push({ ...common, id: id + '-proof', title: '核对引文', description: '确认作者译名', parentId: id + '-notes', kind: 'task' })
  }
  ws.plans.push(plan)
  const page = await browser.newPage({ baseURL: 'http://127.0.0.1:3452', viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Shanghai' })
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'issue.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(ws)) })
  await page.getByRole('button', { name: '确认替换并导入' }).click()
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  await page.goto('/#/plans/issue')
  await page.locator('.toast').waitFor({ state: 'hidden' })
  const search = page.getByRole('searchbox', { name: '查找计划子项' })
  await search.fill('附录 引文')
  const row = page.locator('.task-search-result')
  await row.waitFor()
  assert.equal(await row.count(), 1)
  const panel = page.locator('.panel').filter({ has: search })
  await panel.scrollIntoViewIfNeeded()
  await panel.screenshot({ path: fileURLToPath(new URL('./窄屏查找.png', import.meta.url)) })
  await row.getByRole('button', { name: '记录进展: 核对引文' }).click()
  const dialog = page.getByRole('dialog')
  const task = await dialog.getByLabel('计划子项').inputValue()
  assert.equal(task, 'appendix-proof')
  await dialog.getByLabel('同时记录实际用时').uncheck()
  await dialog.getByLabel('这次做了什么？').fill('已向作者确认两处译名')
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  await dialog.waitFor({ state: 'hidden' })
  await page.reload()
  await row.waitFor()
  const restoredQuery = await search.inputValue()
  await page.goto('/#/more/settings')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: '导出存档', exact: true }).click()
  const zip = await JSZip.loadAsync(await readFile(await (await download).path()))
  const saved = JSON.parse(await zip.file('payload/workspace.json').async('string'))
  const proof = saved.plans.find(plan => plan.id === 'issue')
  const actual = {
    restoredQuery, preselected: task, logTasks: proof.logs.map(log => log.taskId),
    logKinds: proof.logs.map(log => log.kind), logText: proof.logs.map(log => log.content),
    linkedTimes: proof.logs.flatMap(log => log.recordIds),
    completedTasks: proof.nodes.filter(node => node.completedAt).map(node => node.id),
    timeRecords: saved.records.length,
  }
  assert.deepEqual(actual, { restoredQuery: '附录 引文', preselected: 'appendix-proof', logTasks: ['appendix-proof'], logKinds: ['progress'], logText: ['已向作者确认两处译名'], linkedTimes: [], completedTasks: [], timeRecords: 0 })
  console.log(JSON.stringify(actual))
} finally {
  await browser.close()
  await new Promise(resolve => web.httpServer.close(resolve))
  await modules.close()
}
