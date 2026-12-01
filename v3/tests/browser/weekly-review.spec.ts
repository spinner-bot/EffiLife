import { expect, test } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'

test('weekly time and event counts explain themselves through their original sources', async ({ page }, info) => {
  const at = '2024-03-03T14:00:00Z'
  const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  state.records.push(
    { id: 'a', title: '阅读', note: '', categoryId: 'study', startAt: '2024-03-03T15:30:00Z', endAt: '2024-03-03T16:30:00Z', timing: 'actual', source: 'manual' },
    { id: 'b', title: '听课', note: '', categoryId: 'work', startAt: '2024-03-03T15:45:00Z', endAt: '2024-03-03T16:00:00Z', timing: 'confirmed-reference', source: 'manual' },
  )
  state.plans.push({ id: 'p', title: '语言学习', description: '', createdAt: at, updatedAt: at, nodes: [],
    logs: [{ id: 'l', occurredAt: at, content: '听完第一课', kind: 'progress', recordIds: [] }] })
  state.todos.push({ id: 't', title: '整理书桌', description: '', createdAt: at, updatedAt: at, startAt: at, completedAt: at,
    categoryId: 'life', priorityRank: 0, urgent: false, important: false, estimatedMinutes: 0, status: 'completed', tags: [], recordIds: [] })
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'review.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  await page.getByRole('dialog').getByRole('button', { name: '确认替换并导入' }).click()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await page.goto('/#/')
  await page.getByRole('link', { name: '每周回顾' }).click()
  await page.getByLabel('日期', { exact: true }).fill('2024-03-01')
  await expect(page.locator('.stats-grid strong')).toHaveText(['30 分钟', '1', '1'])
  await expect(page.getByText(/其中 15 分钟\s*来自已确认的参考区间/)).toBeVisible()
  const sunday = page.locator('.week-day').last()
  await expect(sunday).toContainText('日志 1 · 完成待办 1')
  await sunday.click()
  await page.locator('.compact-record-link').filter({ hasText: '阅读' }).click()
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(page.getByLabel('日期', { exact: true })).toHaveValue('2024-03-03')
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(page.getByLabel('日期', { exact: true })).toHaveValue('2024-03-01')
  await page.getByRole('button', { name: '查看明细' }).click()
  await page.locator('.activity-row').filter({ hasText: '听完第一课' }).click()
  await expect(page.locator('.log-entry[data-selected=true]')).toContainText('听完第一课')
  await page.getByRole('link', { name: /返回 · 每周回顾/ }).click()
  await expect(page.locator('.activity-row')).toHaveCount(2)
  await page.locator('.activity-row').filter({ hasText: '整理书桌' }).click()
  await expect(page.locator('.list-row[data-selected=true]')).toContainText('整理书桌')
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.screenshot({ path: info.outputPath('weekly-review-mobile.png'), fullPage: true })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.getByRole('button', { name: '下一周' }).click()
  await expect(page.locator('.stats-grid strong')).toHaveText(['30 分钟', '0', '0'])
  await page.reload()
  await expect(page.getByLabel('日期', { exact: true })).toHaveValue('2024-03-08')
  await page.getByRole('button', { name: '本周' }).click()
  await expect(page).toHaveURL(/#\/weekly$/)
})

test('first weekday persists and empty weeks have seven readable days', async ({ page }) => {
  await page.goto('/#/more/settings')
  await page.getByLabel('每周的第一天').selectOption('0')
  await page.reload()
  await expect(page.getByLabel('每周的第一天')).toHaveValue('0')
  await page.goto('/#/weekly?date=2024-03-01')
  await expect(page.locator('.week-day')).toHaveCount(7)
  await expect(page.locator('.week-day').first()).toContainText('周日')
  await expect(page.locator('.stats-grid strong')).toHaveText(['0 分钟', '0', '0'])
  await expect(page.getByText('这一周还没有时间记录。')).toBeVisible()
})
