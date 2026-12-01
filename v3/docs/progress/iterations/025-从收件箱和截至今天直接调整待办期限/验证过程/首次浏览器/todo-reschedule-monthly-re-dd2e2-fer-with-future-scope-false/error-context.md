# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: todo-reschedule.spec.ts >> monthly rescheduling survives an archive transfer with future scope false
- Location: tests/browser/todo-reschedule.spec.ts:68:36

# Error details

```
Error: locator.fill: Error: strict mode violation: getByRole('dialog').getByLabel('新截止时间') resolved to 2 elements:
    1) <input step="any" required="" class="input" data-v-47bfb87a="" type="datetime-local"/> aka getByRole('textbox', { name: '新截止时间' })
    2) <input type="checkbox" data-v-47bfb87a=""/> aka getByRole('checkbox', { name: '后续也按新截止时间重复' })

Call log:
  - waiting for getByRole('dialog').getByLabel('新截止时间')

```

# Page snapshot

```yaml
- generic:
  - generic:
    - link [aria-hidden]:
      - /url: "#main-content"
      - text: 跳到主要内容
    - generic [aria-hidden]:
      - complementary:
        - generic:
          - link:
            - /url: "#/"
            - text: 浪兮效率生活
          - paragraph: 时间与生活，彼此关联
        - navigation:
          - link:
            - /url: "#/"
            - generic: 总览
          - link:
            - /url: "#/plans"
            - generic: 计划
          - link:
            - /url: "#/time"
            - generic: 时间
          - link:
            - /url: "#/todos"
            - generic: 待办
          - link:
            - /url: "#/more"
            - generic: 更多
        - generic:
          - paragraph: 浪兮效率生活 v3.22.0
      - generic:
        - banner:
          - generic: 浪兮效率生活 / 截至今天
          - time: 1月31日星期六
          - generic:
            - link:
              - /url: "#/inbox"
              - generic [aria-hidden]: "1"
            - button: 记录行动
        - main:
          - generic:
            - generic:
              - link:
                - /url: "#/todos"
                - text: 返回
              - heading [level=1]: 截至今天
              - paragraph: 2026年1月31日星期六
          - region:
            - region:
              - generic:
                - generic:
                  - heading [level=2]: 已到期
                - generic: "1"
              - generic:
                - button
                - link:
                  - /url: "#/todos?todo=book+/%23%25&from=due"
                  - paragraph:
                    - generic: 学习
                    - text: 交还借书
                  - generic:
                    - time: 1月31日 · GMT+0 09:15
                    - generic: 进行中
                - button
    - iframe [ref=e1]
    - status [ref=e2]:
      - generic [ref=e6]: 存档已导入
      - button "关闭" [ref=e7] [cursor=pointer]
  - dialog "调整截止时间" [ref=e12]:
    - heading "调整截止时间" [level=2] [ref=e13]
    - paragraph [ref=e14]: 交还借书
    - button "关闭" [ref=e15] [cursor=pointer]
    - generic [ref=e19]:
      - paragraph [ref=e20]: 原截止时间为 2026年1月31日 · GMT+0 09:15:32.375
      - generic [ref=e21]:
        - generic [ref=e22]: 新截止时间
        - textbox "新截止时间" [active] [ref=e23]: 2026-01-31T09:15:32.375
      - generic [ref=e24]:
        - button "明天同一时间" [ref=e25] [cursor=pointer]
        - generic [ref=e26]: UTC
      - generic [ref=e27]:
        - paragraph [ref=e28]: 默认只调整本次，后续仍按原安排重复。
        - generic [ref=e29] [cursor=pointer]:
          - checkbox "后续也按新截止时间重复" [ref=e30]
          - text: 后续也按新截止时间重复
      - generic [ref=e31]:
        - button "取消" [ref=e32] [cursor=pointer]
        - button "保存" [disabled] [ref=e33]
```

# Test source

```ts
  1   | import { expect, test, type Page } from '@playwright/test'
  2   | import { emptyWorkspace } from '../../src/domain/initial'
  3   | import type { Todo } from '../../src/domain/models'
  4   | import { exportForTest, restoreForTest } from '../helpers/workspace-archive'
  5   |
  6   | const now = '2026-12-02T03:00:00Z', deadline = '2026-12-02T02:12:48.375Z'
  7   | function fixture(at = now, due = deadline, zone = 'Asia/Shanghai') {
  8   |   const ws = emptyWorkspace('3.2.6', at, zone)
  9   |   const todo: Todo = { id: 'book /#%', title: '交还借书', description: '带借书证', categoryId: 'study', status: 'in-progress',
  10  |     deadline: due, startAt: at, createdAt: at, updatedAt: at, priorityRank: 3, urgent: false, important: true,
  11  |     estimatedMinutes: 10, tags: ['图书馆'], recordIds: ['walk'], pinned: true, subtasks: [{ id: 'card', title: '带借书证', completed: true, completedAt: at }] }
  12  |   ws.todos.push(todo)
  13  |   ws.records.push({ id: 'walk', title: '去图书馆', categoryId: 'study', todoId: todo.id, note: '', source: 'manual', timing: 'actual', startAt: '2026-01-02T10:00:00Z', endAt: '2026-01-02T10:05:00Z' })
  14  |   return { ws, todo }
  15  | }
  16  | async function fixed(page: Page, at = now) { await page.clock.setFixedTime(new Date(at)) }
  17  |
  18  | test('moves an overdue reminder to tomorrow without losing its seconds, history, or the open agenda in another window', async ({ page, context }, info) => {
  19  |   const { ws, todo } = fixture()
  20  |   todo.readReminder = { stage: 'overdue', deadline, snoozedUntil: '2026-12-02T05:00:00Z' }
  21  |   await fixed(page)
  22  |   await restoreForTest(page, ws)
  23  |   await page.setViewportSize({ width: 320, height: 760 })
  24  |   const agenda = await context.newPage()
  25  |   await fixed(agenda)
  26  |   await agenda.goto('/#/todos/due?entry=home')
  27  |   await expect(agenda.locator('.due-link')).toHaveText(/交还借书/)
  28  |   await page.goto('/#/inbox')
  29  |   const action = page.getByRole('button', { name: '调整截止时间 · 交还借书' })
  30  |   const form = page.getByRole('dialog', { name: '调整截止时间' })
  31  |   await action.press('Enter')
  32  |   const field = form.getByLabel('新截止时间', { exact: true })
  33  |   await expect(field).toBeFocused()
  34  |   await expect(field).toHaveValue('2026-12-02T10:12:48.375')
  35  |   await expect(form.getByRole('button', { name: '保存' })).toBeDisabled()
  36  |   await form.getByRole('button', { name: '明天同一时间' }).click()
  37  |   await expect(field).toHaveValue('2026-12-03T10:12:48.375')
  38  |   await form.getByRole('button', { name: '取消' }).click()
  39  |   await expect(action).toBeFocused()
  40  |   await expect(page.locator('.wake-time time')).toHaveAttribute('datetime', todo.readReminder.snoozedUntil!)
  41  |   await action.click()
  42  |   await form.getByRole('button', { name: '明天同一时间' }).click()
  43  |   await page.locator('.toast').waitFor({ state: 'hidden' })
  44  |   await form.screenshot({ path: info.outputPath('mobile-deadline.png') })
  45  |   expect(await form.evaluate(el => el.scrollWidth <= el.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
  46  |   await form.getByRole('button', { name: '保存' }).click()
  47  |   await expect(action).toBeFocused()
  48  |   await expect(page.locator('.inbox-row time')).toHaveAttribute('datetime','2026-12-03T02:12:48.375Z')
  49  |   await expect(page.locator('.inbox-link')).toHaveAccessibleName('收件箱，1 条未读')
  50  |   await expect(agenda.locator('.due-row')).toHaveCount(0)
  51  |   await agenda.goto('/#/')
  52  |   await expect(agenda.locator('.due-queue-link')).toHaveCount(0)
  53  |   await page.reload()
  54  |   await expect(page.locator('.wake-time')).toHaveCount(0)
  55  |   await page.locator('.filter-tab').last().click()
  56  |   await action.click()
  57  |   await field.fill('2026-12-20T09:15')
  58  |   await form.getByRole('button', { name: '保存' }).click()
  59  |   await expect(page.locator('.filter-tab').last()).toBeFocused()
  60  |   await expect(page.locator('.inbox-row')).toHaveCount(0)
  61  |   const stored = await exportForTest(page)
  62  |   expect(stored.todos[0]).toMatchObject({ id: todo.id, title: todo.title, description: todo.description, pinned: true, status: 'in-progress', deadline: '2026-12-20T01:15:00.000Z', subtasks: todo.subtasks, recordIds: ['walk'] })
  63  |   expect(stored.todos[0]?.readReminder).toBeUndefined()
  64  |   expect(stored.records).toEqual(ws.records)
  65  |   await agenda.close()
  66  | })
  67  |
  68  | for (const series of [false,true]) test('monthly rescheduling survives an archive transfer with future scope ' + series, async ({ page, browser }) => {
  69  |   const at = '2026-01-31T12:00:00Z', old = '2026-01-31T09:15:32.375Z'
  70  |   const { ws, todo } = fixture(at, old, 'UTC')
  71  |   todo.recurrence = { frequency: 'month', interval: 1, anchorDay: 31 }
  72  |   await fixed(page, at)
  73  |   await restoreForTest(page, ws)
  74  |   await page.goto('/#/todos/due')
  75  |   await page.getByRole('button', { name: /调整截止时间/ }).click()
  76  |   const form = page.getByRole('dialog')
> 77  |   await form.getByLabel('新截止时间').fill('2026-02-02T10:20:49.501')
      |                                  ^ Error: locator.fill: Error: strict mode violation: getByRole('dialog').getByLabel('新截止时间') resolved to 2 elements:
  78  |   const future = form.getByRole('checkbox', { name: '后续也按新截止时间重复' })
  79  |   await expect(future).not.toBeChecked()
  80  |   if (series) await future.check()
  81  |   await form.getByRole('button', { name: '保存' }).click()
  82  |   await expect(page.locator('.due-agenda')).toBeFocused()
  83  |   const saved = await exportForTest(page)
  84  |   const receiving = await browser.newContext({ timezoneId: 'Asia/Tokyo' })
  85  |   try {
  86  |     const other = await receiving.newPage()
  87  |     await fixed(other, '2026-02-02T11:00:00Z')
  88  |     await restoreForTest(other, saved)
  89  |     await other.goto('/#/todos/due')
  90  |     await other.getByRole('button', { name: '完成: 交还借书' }).click()
  91  |     await expect(other.locator('.due-row')).toHaveCount(0)
  92  |     const after = await exportForTest(other)
  93  |     expect(after.todos).toHaveLength(2)
  94  |     expect(after.todos[0]).toMatchObject({ deadline: '2026-02-02T10:20:49.501Z', status:'completed', recordIds:['walk'] })
  95  |     expect(after.todos[1]).toMatchObject({ previousOccurrenceId:todo.id, recordIds:[], deadline: series ? '2026-03-02T10:20:49.501Z' : '2026-02-28T09:15:32.375Z' })
  96  |   } finally { await receiving.close() }
  97  | })
  98  |
  99  | test('selects an exact occurrence in English and rejects a skipped hour or an older schedule after another window saves', async ({ page, context }, info) => {
  100 |   const at = '2026-11-01T03:00:00Z'
  101 |   const { ws } = fixture(at,'2026-10-31T22:15:00Z','America/New_York')
  102 |   ws.preferences.locale = 'en-US'
  103 |   await fixed(page, at)
  104 |   await restoreForTest(page, ws)
  105 |   const other = await context.newPage()
  106 |   await fixed(other, at)
  107 |   for (const tab of [page,other]) {
  108 |     await tab.goto('/#/inbox')
  109 |     await tab.getByRole('button', { name: /Change deadline/ }).click()
  110 |     await expect(tab.getByRole('dialog')).toBeVisible()
  111 |   }
  112 |   const form = page.getByRole('dialog'), field = form.getByLabel('New deadline')
  113 |   await field.fill('2026-03-08T02:15:32.375')
  114 |   await form.getByRole('button', { name: 'Save', exact:true }).click()
  115 |   await expect(form.getByRole('alert')).toContainText(/time zone|local time/i)
  116 |   await field.fill('2026-11-01T01:15:32.375')
  117 |   const pick = form.getByRole('combobox')
  118 |   await expect(pick).toHaveValue('')
  119 |   await expect(pick.locator('option')).toHaveText([/UTC offset/, /GMT-4/, /GMT-5/])
  120 |   await pick.selectOption('2026-11-01T06:15:32.375Z')
  121 |   await form.screenshot({ path: info.outputPath('repeat-hour.png') })
  122 |   await form.getByRole('button', { name: 'Save', exact:true }).click()
  123 |   await expect(page.locator('.inbox-row time')).toHaveAttribute('datetime','2026-11-01T06:15:32.375Z')
  124 |   await other.getByLabel('New deadline').fill('2026-11-02T09:00')
  125 |   await other.getByRole('dialog').getByRole('button', { name:'Save',exact:true }).click()
  126 |   await expect(other.getByRole('alert')).toContainText('changed')
  127 |   await other.close()
  128 |   const saved = await exportForTest(page)
  129 |   expect(saved.todos[0]?.deadline).toBe('2026-11-01T06:15:32.375Z')
  130 | })
  131 |
```
