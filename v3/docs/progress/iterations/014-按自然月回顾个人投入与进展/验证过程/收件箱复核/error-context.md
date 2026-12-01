# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: inbox-snooze.spec.ts >> a deferred overdue reminder becomes unread again without changing the deadline
- Location: tests/browser/inbox-snooze.spec.ts:5:1

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('.inbox-row')
Expected substring: "09:30"
Received string:    "工作 归还借阅设备已经到期 · 2026年4月9日 · GMT+8 08:30"
Timeout: 10000ms

Call log:
  - Expect "toContainText" locator('.inbox-row') with timeout 10000ms
  - waiting for locator('.inbox-row')
    24 × locator resolved to <button type="button" data-v-b04c8f84="" class="list-row inbox-row">…</button>
       - unexpected value "工作 归还借阅设备已经到期 · 2026年4月9日 · GMT+8 08:30"

```

```yaml
- button "工作 归还借阅设备 已经到期 · 2026年4月9日 · GMT+8 08:30":
  - text: 工作 归还借阅设备
  - strong: 已经到期
  - text: ·
  - time: 2026年4月9日 · GMT+8 08:30
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test'
  2  | import { emptyWorkspace } from '../../src/domain/initial'
  3  | import { restoreForTest } from '../helpers/workspace-archive'
  4  |
  5  | test('a deferred overdue reminder becomes unread again without changing the deadline', async ({ page }) => {
  6  |   const at = '2026-04-09T01:00:00Z'
  7  |   await page.clock.setFixedTime(new Date(at))
  8  |   const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  9  |   state.todos.push({ id: 'delivery', title: '归还借阅设备', description: '', categoryId: 'work', status: 'pending',
  10 |     createdAt: at, updatedAt: at, startAt: at, deadline: '2026-04-09T00:30:00Z', priorityRank: 1,
  11 |     urgent: false, important: false, estimatedMinutes: 0, tags: [], recordIds: [] })
  12 |   await restoreForTest(page, state)
  13 |   const bell = page.locator('.inbox-link')
  14 |   await expect(bell).toHaveAccessibleName('收件箱，1 条未读')
  15 |   await bell.click()
  16 |   await page.locator('.inbox-row').click()
  17 |   await expect(page.locator('.list-row[data-selected=true]')).toContainText('归还借阅设备')
  18 |   await page.getByRole('link', { name: '返回', exact: true }).click()
  19 |   const defer = page.getByRole('button', { name: /稍后提醒/ })
  20 |   await expect(defer).toBeVisible()
  21 |   await defer.click()
  22 |   await page.getByRole('menuitem', { name: '30 分钟后' }).click()
  23 |   await expect(bell).toHaveAccessibleName('收件箱，0 条未读')
  24 |   await page.clock.setFixedTime(new Date('2026-04-09T01:29:59Z'))
  25 |   await page.reload()
> 26 |   await expect(page.locator('.inbox-row')).toContainText('09:30')
     |                                            ^ Error: expect(locator).toContainText(expected) failed
  27 |   await expect(bell).toHaveAccessibleName('收件箱，0 条未读')
  28 |   await page.clock.setFixedTime(new Date('2026-04-09T01:30:00Z'))
  29 |   await expect(bell).toHaveAccessibleName('收件箱，1 条未读', { timeout: 4500 })
  30 |   await expect(page.locator('.inbox-row')).toContainText('08:30')
  31 |   await page.locator('.inbox-row').click()
  32 |   await expect(page.locator('.list-row[data-selected=true]')).toContainText('归还借阅设备')
  33 |   await expect(bell).toHaveAccessibleName('收件箱，0 条未读')
  34 | })
  35 |
  36 | test('two windows can reschedule or restore a reminder across a repeated local hour', async ({ page, context }, info) => {
  37 |   const at = '2026-11-01T05:50:00Z'
  38 |   await page.clock.setFixedTime(new Date(at))
  39 |   const state = emptyWorkspace('3.2.6', at, 'America/New_York')
  40 |   state.preferences.locale = 'en-US'
  41 |   const fields = { createdAt: at, updatedAt: at, startAt: at, categoryId: 'work', description: '', priorityRank: 1,
  42 |     urgent: false, important: false, estimatedMinutes: 0, status: 'pending' as const, tags: [], recordIds: [] }
  43 |   state.todos.push({ ...fields, id: 'return', title: 'Return the equipment', deadline: '2026-11-01T05:30:00Z' },
  44 |     { ...fields, id: 'checkout', title: 'Confirm the reservation', deadline: '2026-11-01T06:00:00Z' })
  45 |   await restoreForTest(page, state)
  46 |   await page.locator('.inbox-link').click()
  47 |   const other = await context.newPage()
  48 |   await other.goto('/#/inbox')
  49 |   await expect(other.locator('.inbox-link')).toHaveAccessibleName('Inbox, 2 unread')
  50 |   const defer = page.getByRole('button', { name: 'Remind me later · Return the equipment' })
  51 |   await defer.click()
  52 |   await page.getByRole('menuitem', { name: 'In 30 min' }).click()
  53 |   const row = page.locator('.inbox-row').filter({ hasText: 'Return the equipment' })
  54 |   await expect(row.locator('time').first()).toContainText('01:30 GMT-4')
  55 |   await expect(row.locator('.wake-time')).toContainText('01:20 GMT-5')
  56 |   await expect(other.locator('.inbox-link')).toHaveAccessibleName('Inbox, 1 unread')
  57 |   await other.getByRole('button', { name: 'Mark all as read' }).click()
  58 |   await expect(page.locator('.inbox-link')).toHaveAccessibleName('Inbox, 0 unread')
  59 |   await page.setViewportSize({ width: 390, height: 844 })
  60 |   await expect(page.locator('.app-sidebar')).toBeVisible()
  61 |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  62 |   await expect(page.locator('.toast')).toHaveCount(0)
  63 |   await expect(row.getByText('Return the equipment', { exact: true })).toBeVisible()
  64 |   await page.screenshot({ path: info.outputPath('snoozed-inbox-mobile.png') })
  65 |   const otherDefer = other.getByRole('button', { name: 'Remind me later · Return the equipment' })
  66 |   await otherDefer.click()
  67 |   await other.getByRole('menuitem', { name: 'In 2 h' }).click()
  68 |   await expect(row.locator('.wake-time')).toContainText('02:50 GMT-5')
  69 |   await defer.click()
  70 |   await page.getByRole('menuitem', { name: 'Remind me now' }).click()
  71 |   await expect(other.locator('.inbox-link')).toHaveAccessibleName('Inbox, 1 unread')
  72 |   const upcoming = other.getByRole('button', { name: 'Remind me later · Confirm the reservation' })
  73 |   await upcoming.click()
  74 |   await expect(other.getByRole('menuitem')).toHaveCount(1)
  75 |   await other.getByRole('menuitem', { name: 'At the deadline' }).click()
  76 |   await expect(page.locator('.inbox-row').filter({ hasText: 'Confirm the reservation' }).locator('.wake-time')).toContainText('01:00 GMT-5')
  77 |   await other.close()
  78 | })
  79 |
```
