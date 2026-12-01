import { createServer, preview } from 'vite'
import { chromium } from 'playwright'

const modules = await createServer({ configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null } })
const web = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 3450, strictPort: true } })
const browser = await chromium.launch({ args: ['--no-sandbox'] })
try {
  const { emptyWorkspace } = await modules.ssrLoadModule('/src/domain/initial.ts')
  const now = '2026-12-02T05:00:00Z', state = emptyWorkspace('3.2.6', now, 'Asia/Shanghai')
  state.checkIns = [{ kind: 'category', targetId: 'study', daysPerWeek: 3 }]
  for (const day of ['2026-12-01','2026-11-23','2026-11-24','2026-11-26','2026-11-16','2026-11-18','2026-11-09','2026-11-10','2026-11-12']) {
    state.records.push({ id: day, title: '早读', categoryId: 'study', note: '', source: 'manual', timing: 'actual',
      startAt: day + 'T00:00:00Z', endAt: day + 'T00:20:00Z' })
  }
  const page = await browser.newPage({ baseURL: 'http://127.0.0.1:3450' })
  await page.clock.setFixedTime(new Date(now))
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'habit.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  await page.getByRole('button', { name: '确认替换并导入' }).click()
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  await page.goto('/#/check-ins?date=2026-12-02')
  const panel = page.locator('.panel').filter({ has: page.getByRole('heading', { name: '学习', exact: true }) })
  await panel.waitFor()
  await panel.getByRole('button', { name: /过去六周/ }).click()
  const weeks = panel.getByRole('list', { name: '过去六周的打卡天数' })
  const links = weeks.getByRole('link')
  await links.first().waitFor()
  console.log(JSON.stringify({ actionsToCompare: 1, visibleWeeks: await links.count(), rows: await links.allInnerTexts() }))
  await links.nth(1).click()
  await page.waitForURL('**/check-ins?date=2026-11-16*')
  console.log(JSON.stringify({ selectedWeek: '2026-11-16', credited: await panel.locator('.checkin-day.credited').count(),
    focused: await page.evaluate(() => document.activeElement?.id) }))
} finally {
  await browser.close()
  await new Promise(resolve => web.httpServer.close(resolve))
  await modules.close()
}
