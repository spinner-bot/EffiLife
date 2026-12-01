# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: reminder-time.spec.ts >> moves an overdue inbox reminder to tomorrow at nine while keeping the original deadline
- Location: tests/browser/reminder-time.spec.ts:5:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('menuitem', { name: '选择日期和时间' })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('menuitem', { name: '选择日期和时间' }) with timeout 10000ms
  - waiting for getByRole('menuitem', { name: '选择日期和时间' })

```

```yaml
- menu "稍后提醒 · 归还借阅设备":
  - menuitem "30 分钟后"
  - menuitem "2 小时后"
  - menuitem "24 小时后"
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test'
  2  | import { emptyWorkspace } from '../../src/domain/initial'
  3  | import { exportForTest, restoreForTest } from '../helpers/workspace-archive'
  4  |
  5  | test('moves an overdue inbox reminder to tomorrow at nine while keeping the original deadline', async ({ page }) => {
  6  |   const now = '2026-04-09T12:15:26Z', deadline = '2026-04-09T11:00:00Z'
  7  |   await page.clock.setFixedTime(new Date(now))
  8  |   const state = emptyWorkspace('3.2.6', now, 'Asia/Shanghai')
  9  |   state.todos.push({ id: 'library', title: '归还借阅设备', description: '', categoryId: 'work', status: 'pending', createdAt: now, updatedAt: now,
  10 |     startAt: now, deadline, priorityRank: 1, urgent: false, important: false, estimatedMinutes: 0, tags: [], recordIds: [] })
  11 |   await restoreForTest(page, state)
  12 |   await page.goto('/#/inbox')
  13 |   await page.getByRole('button', { name: /稍后提醒.*归还借阅设备/ }).click()
  14 |   const choose = page.getByRole('menuitem', { name: '选择日期和时间' })
> 15 |   await expect(choose).toBeVisible()
     |                        ^ Error: expect(locator).toBeVisible() failed
  16 |   await choose.click()
  17 |   const dialog = page.getByRole('dialog')
  18 |   await dialog.getByLabel('提醒时刻', { exact: true }).fill('2026-04-10T09:00')
  19 |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  20 |   await expect(dialog).toBeHidden()
  21 |   const wake = page.locator('.wake-time time'), bell = page.locator('.inbox-link')
  22 |   await expect(wake).toHaveAttribute('datetime', '2026-04-10T01:00:00.000Z')
  23 |   await page.clock.setFixedTime(new Date('2026-04-10T00:59:59Z'))
  24 |   await page.reload()
  25 |   await expect(bell).toHaveAccessibleName('收件箱，0 条未读')
  26 |   await expect(wake).toContainText('09:00')
  27 |   await page.clock.setFixedTime(new Date('2026-04-10T01:00:00Z'))
  28 |   await expect(bell).toHaveAccessibleName('收件箱，1 条未读', { timeout: 5000 })
  29 |   const saved = await exportForTest(page)
  30 |   expect(saved.todos[0]).toMatchObject({ id: 'library', status: 'pending', deadline,
  31 |     readReminder: { snoozedUntil: '2026-04-10T01:00:00.000Z', stage: 'overdue' } })
  32 | })
  33 |
```
