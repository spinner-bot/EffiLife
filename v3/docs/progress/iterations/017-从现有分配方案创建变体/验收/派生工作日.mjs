import { createServer, preview } from 'vite'
import { chromium } from 'playwright'

const modules = await createServer({ configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null } })
const web = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 3447, strictPort: true } })
const browser = await chromium.launch({ args: ['--no-sandbox'] })
try {
  const { emptyWorkspace } = await modules.ssrLoadModule('/src/domain/initial.ts')
  const state = emptyWorkspace('3.2.6', '2026-04-08T01:00:00Z', 'Asia/Shanghai')
  const plan = { id: 'office', name: '办公室日', mode: 'partition', backgroundCategoryId: 'rest',
    items: [{ categoryId: 'work', minutes: 448 }, { categoryId: 'life', minutes: 59.5 }, { categoryId: 'rest', minutes: 0 }] }
  state.timePlanning = { plans: [plan], rules: [{ id: 'fallback', kind: 'default', value: '', planId: plan.id }], overrides: { '2026-04-09': plan.id } }
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, baseURL: 'http://127.0.0.1:3447' })
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'allocation.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  await page.getByRole('button', { name: '确认替换并导入' }).click()
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  await page.goto('/#/more/time-plans')
  const row = page.locator('.list-row').filter({ hasText: plan.name })
  await row.waitFor()
  const copy = row.getByRole('button', { name: /复制/ })
  const offered = await copy.count() === 1
  if (offered) await copy.click()
  else await page.getByRole('button', { name: '新建分配方案' }).click()
  const dialog = page.getByRole('dialog')
  console.log(JSON.stringify({ offered, name: await dialog.getByLabel('名称').inputValue(), mode: await dialog.getByLabel('分配方式').inputValue(),
    unit: await dialog.getByRole('combobox', { name: '目标用时单位' }).inputValue(), targets: await dialog.getByRole('spinbutton').evaluateAll(inputs => inputs.map(input => input.value)), assignDate: await dialog.getByLabel('同时将此方案指定给当前日期').isChecked() }))
  if (process.argv[2]) {
    await page.locator('.toast').waitFor({ state: 'hidden' })
    await dialog.screenshot({ path: process.argv[2] })
  }
  await dialog.getByRole('button', { name: '取消' }).click()
  await row.getByRole('button', { name: /编辑/ }).click()
  console.log(JSON.stringify({ originalUnit: await dialog.getByRole('combobox', { name: '目标用时单位' }).inputValue(), originalTargets: await dialog.getByRole('spinbutton').evaluateAll(inputs => inputs.map(input => input.value)),
    validTimeTargets: await dialog.getByRole('spinbutton').evaluateAll(inputs => inputs.map(input => input.checkValidity())) }))
} finally {
  await browser.close()
  await new Promise(resolve => web.httpServer.close(resolve))
  await modules.close()
}
