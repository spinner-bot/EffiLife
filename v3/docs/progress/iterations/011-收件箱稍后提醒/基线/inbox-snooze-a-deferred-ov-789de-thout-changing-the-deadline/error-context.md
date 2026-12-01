# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: inbox-snooze.spec.ts >> a deferred overdue reminder becomes unread again without changing the deadline
- Location: tests/browser/inbox-snooze.spec.ts:4:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('button', { name: /稍后提醒/ })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('button', { name: /稍后提醒/ }) with timeout 10000ms
  - waiting for getByRole('button', { name: /稍后提醒/ })

```

```yaml
- link "跳到主要内容":
  - /url: "#main-content"
- complementary "主导航":
  - link "浪兮效率生活":
    - /url: "#/"
  - paragraph: 时间与生活，彼此关联
  - navigation "主导航":
    - link "总览":
      - /url: "#/"
    - link "计划":
      - /url: "#/plans"
    - link "时间":
      - /url: "#/time"
    - link "待办":
      - /url: "#/todos"
    - link "更多":
      - /url: "#/more"
  - paragraph: 浪兮效率生活 v3.9.0
- banner:
  - text: 浪兮效率生活 收件箱
  - time: 4月9日星期四
  - link "收件箱，0 条未读":
    - /url: "#/inbox"
  - button "记录行动"
- main:
  - link "返回":
    - /url: "#/"
  - heading "收件箱" [level=1]
  - button "全部" [pressed]
  - button "未读（0）"
  - button "工作 归还借阅设备 已经到期 2026年4月9日 · 08:30":
    - text: 工作 归还借阅设备
    - strong: 已经到期
    - text: 2026年4月9日 · 08:30
- iframe
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test'
  2  | import { emptyWorkspace } from '../../src/domain/initial'
  3  |
  4  | test('a deferred overdue reminder becomes unread again without changing the deadline', async ({ page }) => {
  5  |   const at = '2026-04-09T01:00:00Z'
  6  |   await page.clock.setFixedTime(new Date(at))
  7  |   const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  8  |   state.todos.push({ id: 'delivery', title: '归还借阅设备', description: '', categoryId: 'work', status: 'pending',
  9  |     createdAt: at, updatedAt: at, startAt: at, deadline: '2026-04-09T00:30:00Z', priorityRank: 1,
  10 |     urgent: false, important: false, estimatedMinutes: 0, tags: [], recordIds: [] })
  11 |   await page.goto('/#/more/settings')
  12 |   await page.getByLabel('导入存档').setInputFiles({ name: 'old.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  13 |   await page.getByRole('button', { name: '确认替换并导入' }).click()
  14 |   await expect(page.getByRole('dialog')).toBeHidden()
  15 |   const bell = page.locator('.inbox-link')
  16 |   await expect(bell).toHaveAccessibleName('收件箱，1 条未读')
  17 |   await bell.click()
  18 |   await page.locator('.inbox-row').click()
  19 |   await expect(page.locator('.list-row[data-selected=true]')).toContainText('归还借阅设备')
  20 |   await page.getByRole('link', { name: '返回', exact: true }).click()
  21 |   const defer = page.getByRole('button', { name: /稍后提醒/ })
> 22 |   await expect(defer).toBeVisible()
     |                       ^ Error: expect(locator).toBeVisible() failed
  23 |   await defer.click()
  24 |   await page.getByRole('menuitem', { name: '30 分钟后' }).click()
  25 |   await expect(bell).toHaveAccessibleName('收件箱，0 条未读')
  26 |   await page.clock.setFixedTime(new Date('2026-04-09T01:29:59Z'))
  27 |   await page.reload()
  28 |   await expect(page.locator('.inbox-row')).toContainText('09:30')
  29 |   await expect(bell).toHaveAccessibleName('收件箱，0 条未读')
  30 |   await page.clock.setFixedTime(new Date('2026-04-09T01:30:00Z'))
  31 |   await page.reload()
  32 |   await expect(bell).toHaveAccessibleName('收件箱，1 条未读')
  33 |   await expect(page.locator('.inbox-row')).toContainText('08:30')
  34 |   await page.locator('.inbox-row').click()
  35 |   await expect(page.locator('.list-row[data-selected=true]')).toContainText('归还借阅设备')
  36 |   await expect(bell).toHaveAccessibleName('收件箱，0 条未读')
  37 | })
  38 |
```
