import { expect, test, type Page } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'
import { restoreForTest } from '../helpers/workspace-archive'

async function loadHistory(page: Page) {
  const now = '2026-11-11T15:20:00.000Z'
  await page.clock.setFixedTime(new Date(now))
  const workspace = emptyWorkspace('3.2.6', now, 'America/New_York')
  workspace.preferences.weekStartsOn = 0
  function record(id: string, endAt: string) {
    workspace.records.push({ id, title: id, note: '阅读', categoryId: 'study', source: 'archive', timing: 'actual',
      startAt: new Date(Date.parse(endAt) - 1000).toISOString(), endAt })
  }
  record('界限前', '2026-11-01T03:59:59.999Z')
  record('旧页起点', '2026-11-01T04:00:00.000Z')
  record('第一次一点', '2026-11-01T05:30:00.000Z')
  record('第二次一点', '2026-11-01T06:30:00.000Z')
  record('界限内', '2026-11-08T04:59:59.999Z')
  record('界限后', '2026-11-08T05:00:00.000Z')
  for (let i = 0; i < 30; i++) record('同周阅读 ' + i, '2026-11-03T17:00:00.000Z')
  workspace.plans.push({ id: 'plan', title: '阅读计划', description: '', createdAt: now, updatedAt: now, nodes: [],
    logs: [{ id: 'note', occurredAt: '2026-11-01T04:00:00.000Z', timePrecision: 'date', content: '阅读原书', kind: 'progress', recordIds: [] }] })
  await restoreForTest(page, workspace)
}

test('last week follows the workspace calendar and returns focus to the original expanded result', async ({ page }, info) => {
  await loadHistory(page)
  await page.goto('/#/history')
  await page.getByRole('searchbox').fill('阅读')
  const previous = page.getByRole('button', { name: '上周', exact: true })
  await expect(previous).toBeVisible()
  await previous.click()
  await expect(page.getByLabel('起始日期')).toHaveValue('2026-11-01')
  await expect(page.getByLabel('截止日期')).toHaveValue('2026-11-07')
  await page.getByLabel('记录来源').selectOption('record')
  const rows = page.locator('.activity-row')
  await expect(rows).toHaveCount(30)
  await page.getByRole('button', { name: '显示更早的行动' }).click()
  await expect(rows).toHaveCount(34)
  const oldest = rows.filter({ hasText: '旧页起点' })
  await oldest.click()
  await page.reload()
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(rows).toHaveCount(34)
  await expect(oldest).toBeFocused()
  await expect(oldest).toBeInViewport()
  await expect(page.getByLabel('起始日期')).toHaveValue('2026-11-01')
  await expect(page.getByLabel('记录来源')).toHaveValue('record')
  await expect(page.getByRole('searchbox')).toHaveValue('阅读')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByLabel('起始日期').scrollIntoViewIfNeeded()
  await page.screenshot({ path: info.outputPath('date-range-mobile.png') })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: '全部日期', exact: true }).click()
  await expect(page.getByLabel('记录来源')).toHaveValue('record')
  await expect(page.getByRole('searchbox')).toHaveValue('阅读')
  await expect(page.getByLabel('截止日期')).toHaveValue('')
  await expect(rows).toHaveCount(30)
})

test('shared dates, open bounds and invalid ranges operate on the action day', async ({ page }) => {
  await loadHistory(page)
  await page.goto('/#/history?since=2026-11-01&until=2026-11-01')
  const rows = page.locator('.activity-row')
  await expect(rows).toHaveCount(4)
  await expect(rows.filter({ hasText: '第一次一点' })).toBeVisible()
  await expect(rows.filter({ hasText: '第二次一点' })).toBeVisible()
  await rows.filter({ hasText: '阅读原书' }).click()
  await page.getByRole('link', { name: /返回 · 行动历史/ }).click()
  await expect(rows.filter({ hasText: '阅读原书' })).toBeFocused()
  await page.getByLabel('起始日期').fill('')
  await expect(rows).toHaveCount(5)
  await page.getByLabel('起始日期').fill('2026-11-03')
  await expect(page.getByRole('alert')).toContainText('检查日期范围')
  await expect(rows).toHaveCount(0)
  await page.getByLabel('截止日期').fill('')
  await expect(rows).toHaveCount(30)
  await page.getByRole('button', { name: '本周', exact: true }).click()
  await expect(page.getByLabel('起始日期')).toHaveValue('2026-11-08')
  await expect(rows).toHaveCount(1)
  await expect(rows).toContainText('界限后')
})
