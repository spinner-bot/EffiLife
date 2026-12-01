import { expect, test, type Page } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'

async function importDay(page: Page, extraLogs = 0) {
  const at = '2026-04-09T10:00:00Z'
  const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  state.plans.push({ id: 'review', title: '论文检查', description: '', createdAt: at, updatedAt: at, nodes: [],
    logs: [{ id: 'source', kind: 'progress', occurredAt: at, content: '核对了引文', recordIds: [] }] })
  state.todos.push({ id: 'delivery', title: '取回书稿', description: '', categoryId: 'work', status: 'completed', completedAt: at,
    createdAt: at, updatedAt: at, startAt: at, priorityRank: 1, urgent: false, important: false, estimatedMinutes: 0, tags: [], recordIds: [] })
  for (let i = 0; i < extraLogs; i++) state.plans[0]!.logs.push({
    id: 'earlier-' + i, kind: 'progress', occurredAt: '2026-04-09T08:00:00Z', content: '查验段落 ' + i, recordIds: [], timePrecision: 'date',
  })
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'daily.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  await page.getByRole('dialog').getByRole('button', { name: '确认替换并导入' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.goto('/#/weekly?date=2026-04-07')
  await page.locator('.week-day[href*="date=2026-04-09"]').click()
  await expect(page.getByLabel('日期', { exact: true })).toHaveValue('2026-04-09')
}

test('a day of untimed progress opens both sources and returns to the original week', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await importDay(page)
  const panel = page.locator('.daily-review')
  await expect(panel.getByRole('heading', { name: '每日回顾' })).toBeVisible()
  await expect(panel.locator('dd')).toHaveText(['0 分钟', '1', '1'])
  await expect(page.locator('.compact-record')).toHaveCount(0)
  await expect(panel.getByText('核对了引文')).toBeVisible()
  await expect(panel.getByText('取回书稿', { exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await panel.evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const panelBottom = await panel.evaluate(element => element.getBoundingClientRect().bottom)
  expect(panelBottom).toBeLessThanOrEqual(await page.locator('.app-sidebar').evaluate(element => element.getBoundingClientRect().top))
  await panel.screenshot({ path: info.outputPath('daily-review-mobile.png') })
  await panel.getByRole('link', { name: /核对了引文/ }).click()
  await expect(page.locator('.log-entry[data-selected=true]')).toContainText('核对了引文')
  await page.getByRole('link', { name: '返回 · 每日回顾' }).click()
  await expect(panel.getByRole('link', { name: /核对了引文/ })).toBeFocused()
  await panel.getByRole('link', { name: /取回书稿/ }).click()
  await expect(page.locator('.list-row[data-selected=true]')).toContainText('取回书稿')
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(panel.getByRole('link', { name: /取回书稿/ })).toBeFocused()
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(page.getByLabel('日期', { exact: true })).toHaveValue('2026-04-07')
})

test('expanded day survives source navigation and reload while changing date resets it', async ({ page }) => {
  await importDay(page, 5)
  const panel = page.locator('.daily-review')
  await expect(panel.locator('.activity-row')).toHaveCount(3)
  await panel.getByRole('button', { name: /更多/ }).click()
  await expect(panel.locator('.activity-row')).toHaveCount(7)
  const oldLog = panel.getByRole('link', { name: /查验段落 4/ })
  await expect(oldLog.locator('.row-detail strong')).toHaveCount(0)
  await oldLog.click()
  await page.getByRole('link', { name: '返回 · 每日回顾' }).click()
  await expect(oldLog).toBeFocused()
  await page.reload()
  await expect(oldLog).toBeFocused()
  await page.getByRole('button', { name: '下一天' }).click()
  await expect(page.getByLabel('日期', { exact: true })).toHaveValue('2026-04-10')
  await expect(panel.locator('dd')).toHaveText(['0 分钟', '0', '0'])
  await expect(panel.locator('.activity-row')).toHaveCount(0)
  await page.getByRole('button', { name: '上一天' }).click()
  await expect(panel.locator('.activity-row')).toHaveCount(3)
})
