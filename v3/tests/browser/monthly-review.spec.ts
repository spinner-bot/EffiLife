import { expect, test } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'
import { restoreForTest } from '../helpers/workspace-archive'

test('reviews one calendar month across partial weeks and returns from leap day to that month', async ({ page }, info) => {
  const at = '2024-02-15T09:30:00Z'
  const state = emptyWorkspace('3.2.6', at, 'UTC')
  const actual = { title: '校样', note: '', categoryId: 'work', timing: 'actual' as const, source: 'manual' as const }
  state.records.push(
    { ...actual, id: 'enter', startAt: '2024-01-31T23:50:00Z', endAt: '2024-02-01T00:10:00Z' },
    { ...actual, id: 'middle', startAt: '2024-02-15T09:00:00Z', endAt: at },
    { ...actual, id: 'ref', startAt: '2024-02-15T09:10:00Z', endAt: '2024-02-15T09:20:00Z', timing: 'confirmed-reference' },
    { ...actual, id: 'leave', startAt: '2024-02-29T23:40:00Z', endAt: '2024-03-01T00:10:00Z' },
    { ...actual, id: 'next-month', startAt: '2024-03-01T12:00:00Z', endAt: '2024-03-01T12:20:00Z' })
  state.plans.push({ id: 'proof', title: '校样', description: '', nodes: [], updatedAt: at, createdAt: at,
    logs: [{ id: 'unmeasured', content: '找到了作者出处', occurredAt: at, kind: 'progress', recordIds: [] }] })
  await restoreForTest(page, state)
  await page.goto('/#/weekly?date=2024-02-15')
  const monthly = page.getByRole('link', { name: '月度回顾', exact: true })
  await expect(monthly).toBeVisible()
  await monthly.click()
  await expect(page.getByRole('heading', { name: '月度回顾', exact: true })).toBeVisible()
  await expect(page.locator('.stats-grid .stat-value')).toHaveText(['1 小时', '1', '0'])
  await expect(page.getByText(/其中 10 分钟.*已确认的参考区间/)).toBeVisible()
  const leapDay = page.locator('[data-date="2024-02-29"]').getByRole('link')
  await expect(leapDay).toHaveAccessibleName(/20 分钟/)
  await expect(leapDay.locator('.calendar-time')).toHaveText('20分')
  await page.setViewportSize({ width: 390, height: 844 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await expect(page.locator('.toast')).toHaveCount(0)
  await page.locator('.month-calendar').scrollIntoViewIfNeeded()
  await page.screenshot({ path: info.outputPath('monthly-mobile.png') })
  await page.locator('.month-calendar').screenshot({ path: info.outputPath('monthly-calendar.png') })
  await leapDay.click()
  await expect(page.locator('.daily-review dd').first()).toHaveText('20 分钟')
  await page.reload()
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(leapDay).toBeFocused()
})
