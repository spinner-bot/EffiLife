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
  await page.locator('.month-calendar').evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const calendarBottom = await page.locator('.month-calendar').evaluate(node => node.getBoundingClientRect().bottom)
  expect(calendarBottom).toBeLessThanOrEqual(await page.locator('.app-sidebar').evaluate(node => node.getBoundingClientRect().top))
  await page.screenshot({ path: info.outputPath('monthly-mobile.png') })
  await page.locator('.month-calendar').screenshot({ path: info.outputPath('monthly-calendar.png') })
  await leapDay.click()
  await expect(page.locator('.daily-review dd').first()).toHaveText('20 分钟')
  await page.reload()
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(leapDay).toBeFocused()
})

test('month links survive a record round trip and the selected day receives keyboard focus', async ({ page }) => {
  const state = emptyWorkspace('3.2.6', '2024-01-01T00:00:00Z', 'America/New_York')
  state.records.push({ title: '重复小时里的核对', id: 'fold', source: 'manual', note: '', categoryId: 'work', timing: 'actual',
    startAt: '2026-11-01T05:15:00Z', endAt: '2026-11-01T06:15:30.500Z' })
  const at = '2026-11-01T06:15:30Z'
  state.plans.push({ id: 'proof', title: '审读', description: '', createdAt: at, updatedAt: at, nodes: [],
    logs: [{ id: 'log', kind: 'progress', content: '复核了回拨日的区间', occurredAt: at, recordIds: [] }] })
  state.preferences.weekStartsOn = 0
  await restoreForTest(page, state)
  await page.goto('/#/weekly?date=2026-11-03')
  await page.getByRole('button', { name: '查看明细' }).click()
  await page.getByRole('link', { name: '月度回顾', exact: true }).click()
  const first = page.locator('#month-day-2026-11-01')
  await expect(first).toHaveAccessibleName(/1 小时 30.5 秒/)
  await expect(page.locator('.weekday').first()).toHaveText('周日')
  await first.focus()
  await first.press('Enter')
  await page.locator('.compact-record-link').filter({ hasText: '重复小时里的核对' }).click()
  await expect(page.getByRole('heading', { name: '重复小时里的核对', exact: true })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: '重复小时里的核对', exact: true })).toBeVisible()
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(page.getByLabel('日期', { exact: true })).toHaveValue('2026-11-01')
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(first).toBeFocused()
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(page.getByLabel('日期', { exact: true })).toHaveValue('2026-11-03')
  await expect(page.getByRole('button', { name: '收起明细' })).toHaveAttribute('aria-expanded', 'true')
})

test('changes months across a year and preserves skipped, log-only and empty dates on a narrow English calendar', async ({ page }) => {
  const at = '2011-12-30T10:10:00Z', state = emptyWorkspace('3.2.6', at, 'Pacific/Apia')
  state.preferences.locale = 'en-US'
  state.plans.push({ id: 'p', title: 'Read', description: '', createdAt: at, updatedAt: at, nodes: [],
    logs: [{ id: 'log', content: 'Read the introduction', occurredAt: at, kind: 'progress', recordIds: [] }] })
  await restoreForTest(page, state)
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/#/monthly?month=2012-01')
  await page.getByRole('button', { name: 'Previous month' }).click()
  await expect(page.getByLabel('Month', { exact: true })).toHaveValue('2011-12')
  await expect(page.locator('[data-date="2011-12-30"]')).toContainText('30')
  await expect(page.locator('[data-date="2011-12-30"] a')).toHaveCount(0)
  const last = page.locator('#month-day-2011-12-31')
  await expect(last).toHaveAccessibleName(/0 min.*1.*0/)
  await last.click()
  await page.locator('.activity-row').filter({ hasText: 'Read the introduction' }).click()
  await expect(page.locator('.log-entry[data-selected=true]')).toContainText('Read the introduction')
  await page.getByRole('link', { name: /Back.*Daily/ }).click()
  await expect(page.locator('#daily-log-log')).toBeFocused()
  await page.getByRole('link', { name: 'Back', exact: true }).click()
  await expect(last).toBeFocused()
  await page.getByRole('button', { name: 'Next month' }).click()
  await expect(page.getByText('No time recorded this month.')).toBeVisible()
  await page.getByLabel('Month', { exact: true }).fill('2024-02')
  await expect(page).toHaveURL(/month=2024-02/)
  await page.reload()
  await expect(page.locator('.month-day')).toHaveCount(29)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
