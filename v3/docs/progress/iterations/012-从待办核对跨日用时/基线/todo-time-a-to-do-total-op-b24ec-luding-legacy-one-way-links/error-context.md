# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: todo-time.spec.ts >> a to-do total opens its sessions across dates, including legacy one-way links
- Location: tests/browser/todo-time.spec.ts:5:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('link', { name: /校对第一页/ })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('link', { name: /校对第一页/ }) with timeout 10000ms
  - waiting for getByRole('link', { name: /校对第一页/ })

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
  - paragraph: 浪兮效率生活 v3.10.0
- banner:
  - text: 浪兮效率生活 时间
  - time: 12月2日星期三
  - link "收件箱，0 条未读":
    - /url: "#/inbox"
  - button "记录行动"
- main:
  - heading "看清时间，也照顾生活。" [level=1]
  - paragraph: 按日期回看实际投入，理解每天的分配。
  - button "上一天"
  - text: 日期
  - textbox "日期": 2026-04-09
  - button "下一天"
  - button "今天"
  - heading "每日回顾" [level=2]
  - term: 已记录时间
  - definition: 45 分钟
  - term: 计划日志
  - definition: "0"
  - term: 完成待办
  - definition: "2"
  - link "工作 交校样 09:40 完成待办":
    - /url: "#/todos?from=daily&date=2026-04-09&returnRow=daily-todo-paper&todo=paper"
    - paragraph: 工作 交校样
    - strong: 09:40
    - text: 完成待办
  - link "工作 交校样 09:40 完成待办":
    - /url: "#/todos?from=daily&date=2026-04-09&returnRow=daily-todo-unrelated&todo=unrelated"
    - paragraph: 工作 交校样
    - strong: 09:40
    - text: 完成待办
  - heading "类别用时与行动" [level=2]
  - heading "工作" [level=3]
  - 'img "工作: 45 分钟"':
    - strong: 45 分钟
    - text: 已记录时间
  - link "核对参考文献 40 分钟":
    - /url: "#/time/records/latest?date=2026-04-09"
  - link "接听物业电话 5 分钟":
    - /url: "#/time/records/other?date=2026-04-09"
  - heading "分配方案" [level=2]
  - button "更多操作"
  - heading "给这一天，一份合理的安排" [level=3]
  - paragraph: 设置工作、学习、休息与生活的目标分配，并与实际记录对照。
  - button "新建分配方案"
  - heading "时间记录" [level=2]
  - 'link "查看详情: 接听物业电话"':
    - /url: "#/time/records/other?date=2026-04-09"
    - paragraph: 工作 接听物业电话
    - link "交校样":
      - /url: "#/todos?todo=unrelated"
    - paragraph:
      - strong: 11:00 — 11:05 · 5 分钟
      - text: 实际区间
  - button "更多操作"
  - 'link "查看详情: 核对参考文献"':
    - /url: "#/time/records/latest?date=2026-04-09"
    - paragraph: 工作 核对参考文献
    - link "交校样":
      - /url: "#/todos?todo=paper"
    - paragraph:
      - strong: 09:00 — 09:40 · 40 分钟
      - text: 实际区间
  - button "更多操作"
- iframe
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test'
  2  | import { emptyWorkspace } from '../../src/domain/initial'
  3  | import { restoreForTest } from '../helpers/workspace-archive'
  4  |
  5  | test('a to-do total opens its sessions across dates, including legacy one-way links', async ({ page }) => {
  6  |   const at = '2026-04-08T01:00:00Z'
  7  |   const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  8  |   const fields = { note: '', categoryId: 'work', source: 'manual' as const, timing: 'actual' as const }
  9  |   state.records.push({ ...fields, id: 'early', title: '校对第一页', startAt: at, endAt: '2026-04-08T01:20:00Z' },
  10 |     { ...fields, id: 'latest', title: '核对参考文献', todoId: 'paper', startAt: '2026-04-09T01:00:00Z', endAt: '2026-04-09T01:40:00Z' },
  11 |     { ...fields, id: 'other', title: '接听物业电话', todoId: 'unrelated', startAt: '2026-04-09T03:00:00Z', endAt: '2026-04-09T03:05:00Z' })
  12 |   const item = { title: '交校样', description: '', categoryId: 'work', status: 'completed' as const, createdAt: at, updatedAt: at, startAt: at,
  13 |     completedAt: '2026-04-09T01:40:00Z', priorityRank: 1, urgent: false, important: false, estimatedMinutes: 0, tags: [] }
  14 |   state.todos.push({ ...item, id: 'paper', recordIds: ['early', 'latest'] }, { ...item, id: 'unrelated', recordIds: ['other'] })
  15 |   await restoreForTest(page, state)
  16 |   await page.goto('/#/todos?todo=paper')
  17 |   const original = page.locator('[data-todo-id="paper"]')
  18 |   await original.getByRole('link', { name: '已记录 1 小时', exact: true }).click()
  19 |   const early = page.getByRole('link', { name: /校对第一页/ })
> 20 |   await expect(early).toBeVisible()
     |                       ^ Error: expect(locator).toBeVisible() failed
  21 |   await expect(page.getByRole('link', { name: /核对参考文献/ })).toBeVisible()
  22 |   await expect(page.getByRole('link', { name: /接听物业电话/ })).toHaveCount(0)
  23 |   await early.click()
  24 |   await expect(page.getByRole('heading', { level: 1 })).toHaveText('校对第一页')
  25 |   await page.reload()
  26 |   await page.getByRole('link', { name: '返回', exact: true }).click()
  27 |   await expect(early).toBeFocused()
  28 |   await page.getByRole('link', { name: '返回', exact: true }).click()
  29 |   await expect(original).toHaveAttribute('data-selected', 'true')
  30 |   await expect(page.getByRole('button', { name: '已完成', exact: true })).toHaveAttribute('aria-pressed', 'true')
  31 | })
  32 |
```
