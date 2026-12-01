# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: reminder-time.spec.ts >> rejects a skipped hour and a post-deadline appointment, then cancels without marking the reminder read
- Location: tests/browser/reminder-time.spec.ts:67:1

# Error details

```
Error: expect(locator).toBeFocused() failed

Locator:  getByRole('button', { name: 'Remind me later · Pick up the keys' })
Expected: focused
Received: inactive
Timeout:  10000ms

Call log:
  - Expect "toBeFocused" getByRole('button', { name: 'Remind me later · Pick up the keys' }) with timeout 10000ms
  - waiting for getByRole('button', { name: 'Remind me later · Pick up the keys' })
    24 × locator resolved to <button type="button" data-v-9b861264="" data-state="closed" aria-haspopup="menu" aria-expanded="false" class="button ghost snooze-button" id="reka-dropdown-menu-trigger-v-2" aria-label="Remind me later · Pick up the keys">…</button>
       - unexpected value "inactive"

```

```yaml
- button "Remind me later · Pick up the keys": Remind me later
```

# Test source

```ts
  1   | import { expect, test } from '@playwright/test'
  2   | import { emptyWorkspace } from '../../src/domain/initial'
  3   | import { exportForTest, restoreForTest } from '../helpers/workspace-archive'
  4   |
  5   | test('moves an overdue inbox reminder to tomorrow at nine while keeping the original deadline', async ({ page }) => {
  6   |   const now = '2026-04-09T12:15:26Z', deadline = '2026-04-09T11:00:00Z'
  7   |   await page.clock.setFixedTime(new Date(now))
  8   |   const state = emptyWorkspace('3.2.6', now, 'Asia/Shanghai')
  9   |   state.todos.push({ id: 'library', title: '归还借阅设备', description: '', categoryId: 'work', status: 'pending', createdAt: now, updatedAt: now,
  10  |     startAt: now, deadline, priorityRank: 1, urgent: false, important: false, estimatedMinutes: 0, tags: [], recordIds: [] })
  11  |   await restoreForTest(page, state)
  12  |   await page.goto('/#/inbox')
  13  |   await page.getByRole('button', { name: /稍后提醒.*归还借阅设备/ }).click()
  14  |   const choose = page.getByRole('menuitem', { name: '选择日期和时间' })
  15  |   await expect(choose).toBeVisible()
  16  |   await choose.click()
  17  |   const dialog = page.getByRole('dialog')
  18  |   await dialog.getByLabel('提醒时刻', { exact: true }).fill('2026-04-10T09:00')
  19  |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  20  |   await expect(dialog).toBeHidden()
  21  |   const wake = page.locator('.wake-time time'), bell = page.locator('.inbox-link')
  22  |   await expect(wake).toHaveAttribute('datetime', '2026-04-10T01:00:00.000Z')
  23  |   await page.clock.setFixedTime(new Date('2026-04-10T00:59:59Z'))
  24  |   await page.reload()
  25  |   await expect(bell).toHaveAccessibleName('收件箱，0 条未读')
  26  |   await expect(wake).toContainText('09:00')
  27  |   await page.clock.setFixedTime(new Date('2026-04-10T01:00:00Z'))
  28  |   await expect(bell).toHaveAccessibleName('收件箱，1 条未读', { timeout: 5000 })
  29  |   const saved = await exportForTest(page)
  30  |   expect(saved.todos[0]).toMatchObject({ id: 'library', status: 'pending', deadline,
  31  |     readReminder: { snoozedUntil: '2026-04-10T01:00:00.000Z', stage: 'overdue' } })
  32  | })
  33  |
  34  | test('selects the second repeated hour and holds the draft time zone if another window changes settings', async ({ page, context }, info) => {
  35  |   const now = '2026-11-01T04:30:00Z', deadline = '2026-11-01T07:00:00Z'
  36  |   await page.clock.setFixedTime(new Date(now))
  37  |   const state = emptyWorkspace('3.2.6', now, 'America/New_York')
  38  |   state.todos.push({ id: 'train', title: '确认凌晨车次', description: '', categoryId: 'life', status: 'pending', createdAt: now, updatedAt: now,
  39  |     startAt: now, deadline, priorityRank: 1, urgent: false, important: false, estimatedMinutes: 0, tags: [], recordIds: [] })
  40  |   await restoreForTest(page, state)
  41  |   await page.setViewportSize({ width: 390, height: 844 })
  42  |   await page.goto('/#/inbox')
  43  |   await page.getByRole('button', { name: /稍后提醒/ }).click()
  44  |   await page.getByRole('menuitem', { name: '选择日期和时间' }).click()
  45  |   const dialog = page.getByRole('dialog')
  46  |   const field = dialog.getByLabel('提醒时刻', { exact: true })
  47  |   await field.fill('2026-11-01T01:30')
  48  |   const pick = dialog.getByRole('combobox')
  49  |   await expect(pick).toHaveValue('')
  50  |   await expect(pick.locator('option')).toHaveText([/选择/, /GMT-4/, /GMT-5/])
  51  |   await pick.selectOption('2026-11-01T06:30:00.000Z')
  52  |   const second = await context.newPage()
  53  |   await second.goto('/#/more/settings')
  54  |   const settings = second.getByLabel('时区', { exact: true })
  55  |   await settings.fill('Asia/Shanghai')
  56  |   await settings.press('Tab')
  57  |   await expect(dialog).toContainText('America/New_York')
  58  |   await expect(page.locator('.toast')).toHaveCount(0)
  59  |   await dialog.screenshot({ path: info.outputPath('repeated-hour-reminder.png') })
  60  |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  61  |   await expect(dialog).toBeHidden()
  62  |   const saved = await exportForTest(page)
  63  |   expect(saved.preferences.timeZone).toBe('Asia/Shanghai')
  64  |   expect(saved.todos[0]!.readReminder?.snoozedUntil).toBe('2026-11-01T06:30:00.000Z')
  65  | })
  66  |
  67  | test('rejects a skipped hour and a post-deadline appointment, then cancels without marking the reminder read', async ({ page }) => {
  68  |   const now = '2026-03-08T05:15:00Z', deadline = '2026-03-08T08:00:00Z'
  69  |   await page.clock.setFixedTime(new Date(now))
  70  |   const state = emptyWorkspace('3.2.6', now, 'America/New_York')
  71  |   state.preferences.locale = 'en-US'
  72  |   state.todos.push({ id: 'keys', title: 'Pick up the keys', description: '', categoryId: 'work', status: 'pending', createdAt: now, updatedAt: now,
  73  |     startAt: now, deadline, priorityRank: 1, urgent: false, important: false, estimatedMinutes: 0, tags: [], recordIds: [] })
  74  |   await restoreForTest(page, state)
  75  |   await page.goto('/#/inbox')
  76  |   const button = page.getByRole('button', { name: 'Remind me later · Pick up the keys' })
  77  |   await button.focus()
  78  |   await button.press('Enter')
  79  |   await page.getByRole('menuitem', { name: 'Choose date and time' }).click()
  80  |   const dialog = page.getByRole('dialog')
  81  |   const input = dialog.getByLabel('Reminder time', { exact: true })
  82  |   await expect(input).toBeFocused()
  83  |   await input.fill('2026-03-08T02:30')
  84  |   await dialog.getByRole('button', { name: 'Save' }).click()
  85  |   await expect(dialog.getByRole('alert')).toContainText('skipped')
  86  |   await input.fill('2026-03-08T05:00')
  87  |   await dialog.getByRole('button', { name: 'Save' }).click()
  88  |   await expect(dialog.getByRole('alert')).toContainText('deadline')
  89  |   await page.keyboard.press('Escape')
  90  |   await expect(dialog).toBeHidden()
> 91  |   await expect(button).toBeFocused()
      |                        ^ Error: expect(locator).toBeFocused() failed
  92  |   await expect(page.locator('.wake-time')).toHaveCount(0)
  93  |   await expect(page.locator('.inbox-link')).toHaveAccessibleName('Inbox, 1 unread')
  94  | })
  95  |
  96  | test('keeps a newer reminder from another window when a stale appointment draft is submitted', async ({ page, context }) => {
  97  |   const now = '2026-04-09T12:15:26Z', deadline = '2026-04-09T11:00:00Z'
  98  |   await page.clock.setFixedTime(new Date(now))
  99  |   const state = emptyWorkspace('3.2.6', now, 'Asia/Shanghai')
  100 |   state.todos.push({ id: 'book', title: '还工具书', description: '', categoryId: 'study', status: 'pending', createdAt: now, updatedAt: now,
  101 |     startAt: now, deadline, priorityRank: 1, urgent: false, important: false, estimatedMinutes: 0, tags: [], recordIds: [] })
  102 |   await restoreForTest(page, state)
  103 |   await page.goto('/#/inbox')
  104 |   await page.getByRole('button', { name: /稍后提醒/ }).click()
  105 |   await page.getByRole('menuitem', { name: '选择日期和时间' }).click()
  106 |   const dialog = page.getByRole('dialog')
  107 |   await dialog.getByLabel('提醒时刻', { exact: true }).fill('2026-04-10T09:00')
  108 |   const other = await context.newPage()
  109 |   await other.clock.setFixedTime(new Date(now))
  110 |   await other.goto('/#/inbox')
  111 |   await other.getByRole('button', { name: /稍后提醒/ }).click()
  112 |   await other.getByRole('menuitem', { name: '30 分钟后' }).click()
  113 |   const retained = '2026-04-09T12:45:26.000Z'
  114 |   await expect(other.locator('.wake-time time')).toHaveAttribute('datetime', retained)
  115 |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  116 |   await expect(dialog.getByRole('alert')).toHaveText('这条提醒已更新，请查看当前状态。')
  117 |   await dialog.getByRole('button', { name: '取消' }).click()
  118 |   await expect(page.locator('.wake-time time')).toHaveAttribute('datetime', retained)
  119 |   await page.getByRole('button', { name: /稍后提醒/ }).click()
  120 |   await page.getByRole('menuitem', { name: '选择日期和时间' }).click()
  121 |   await expect(dialog.getByLabel('提醒时刻', { exact: true })).toHaveValue('2026-04-09T20:45')
  122 |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  123 |   await expect(dialog).toBeHidden()
  124 |   await expect(page.locator('.wake-time time')).toHaveAttribute('datetime', retained)
  125 | })
  126 |
```
