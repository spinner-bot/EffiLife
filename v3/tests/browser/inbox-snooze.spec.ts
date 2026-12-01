import { expect, test } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'
import { restoreForTest } from '../helpers/workspace-archive'

test('a deferred overdue reminder becomes unread again without changing the deadline', async ({ page }) => {
  const at = '2026-04-09T01:00:00Z'
  await page.clock.setFixedTime(new Date(at))
  const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  state.todos.push({ id: 'delivery', title: '归还借阅设备', description: '', categoryId: 'work', status: 'pending',
    createdAt: at, updatedAt: at, startAt: at, deadline: '2026-04-09T00:30:00Z', priorityRank: 1,
    urgent: false, important: false, estimatedMinutes: 0, tags: [], recordIds: [] })
  await restoreForTest(page, state)
  const bell = page.locator('.inbox-link')
  await expect(bell).toHaveAccessibleName('收件箱，1 条未读')
  await bell.click()
  await page.locator('.inbox-row').click()
  await expect(page.locator('.list-row[data-selected=true]')).toContainText('归还借阅设备')
  await page.getByRole('link', { name: '返回', exact: true }).click()
  const defer = page.getByRole('button', { name: /稍后提醒/ })
  await expect(defer).toBeVisible()
  await defer.click()
  await page.getByRole('menuitem', { name: '30 分钟后' }).click()
  await expect(page.locator('.inbox-row .wake-time time')).toHaveAttribute('datetime', '2026-04-09T01:30:00.000Z')
  await expect(bell).toHaveAccessibleName('收件箱，0 条未读')
  await page.clock.setFixedTime(new Date('2026-04-09T01:29:59Z'))
  await page.reload()
  await expect(page.locator('.inbox-row')).toContainText('09:30')
  await expect(bell).toHaveAccessibleName('收件箱，0 条未读')
  await page.clock.setFixedTime(new Date('2026-04-09T01:30:00Z'))
  await expect(bell).toHaveAccessibleName('收件箱，1 条未读', { timeout: 4500 })
  await expect(page.locator('.inbox-row')).toContainText('08:30')
  await page.locator('.inbox-row').click()
  await expect(page.locator('.list-row[data-selected=true]')).toContainText('归还借阅设备')
  await expect(bell).toHaveAccessibleName('收件箱，0 条未读')
})

test('two windows can reschedule or restore a reminder across a repeated local hour', async ({ page, context }, info) => {
  const at = '2026-11-01T05:50:00Z'
  await page.clock.setFixedTime(new Date(at))
  const state = emptyWorkspace('3.2.6', at, 'America/New_York')
  state.preferences.locale = 'en-US'
  const fields = { createdAt: at, updatedAt: at, startAt: at, categoryId: 'work', description: '', priorityRank: 1,
    urgent: false, important: false, estimatedMinutes: 0, status: 'pending' as const, tags: [], recordIds: [] }
  state.todos.push({ ...fields, id: 'return', title: 'Return the equipment', deadline: '2026-11-01T05:30:00Z' },
    { ...fields, id: 'checkout', title: 'Confirm the reservation', deadline: '2026-11-01T06:00:00Z' })
  await restoreForTest(page, state)
  await page.locator('.inbox-link').click()
  const other = await context.newPage()
  await other.goto('/#/inbox')
  await expect(other.locator('.inbox-link')).toHaveAccessibleName('Inbox, 2 unread')
  const defer = page.getByRole('button', { name: 'Remind me later · Return the equipment' })
  await defer.click()
  await page.getByRole('menuitem', { name: 'In 30 min' }).click()
  const row = page.locator('.inbox-row').filter({ hasText: 'Return the equipment' })
  await expect(row.locator('time').first()).toContainText('01:30 GMT-4')
  await expect(row.locator('.wake-time')).toContainText('01:20 GMT-5')
  await expect(other.locator('.inbox-link')).toHaveAccessibleName('Inbox, 1 unread')
  await other.getByRole('button', { name: 'Mark all as read' }).click()
  await expect(page.locator('.inbox-link')).toHaveAccessibleName('Inbox, 0 unread')
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator('.app-sidebar')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await expect(page.locator('.toast')).toHaveCount(0)
  await expect(row.getByText('Return the equipment', { exact: true })).toBeVisible()
  await page.screenshot({ path: info.outputPath('snoozed-inbox-mobile.png') })
  const otherDefer = other.getByRole('button', { name: 'Remind me later · Return the equipment' })
  await otherDefer.click()
  await other.getByRole('menuitem', { name: 'In 2 h' }).click()
  await expect(row.locator('.wake-time')).toContainText('02:50 GMT-5')
  await defer.click()
  await page.getByRole('menuitem', { name: 'Remind me now' }).click()
  await expect(other.locator('.inbox-link')).toHaveAccessibleName('Inbox, 1 unread')
  const upcoming = other.getByRole('button', { name: 'Remind me later · Confirm the reservation' })
  await upcoming.click()
  await expect(other.getByRole('menuitem')).toHaveText(['At the deadline', 'Choose date and time'])
  await other.getByRole('menuitem', { name: 'At the deadline' }).click()
  await expect(page.locator('.inbox-row').filter({ hasText: 'Confirm the reservation' }).locator('.wake-time')).toContainText('01:00 GMT-5')
  await other.close()
})
