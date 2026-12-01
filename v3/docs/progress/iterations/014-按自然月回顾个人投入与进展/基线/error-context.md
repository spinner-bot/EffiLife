# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: monthly-review.spec.ts >> reviews one calendar month across partial weeks and returns from leap day to that month
- Location: tests/browser/monthly-review.spec.ts:5:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('link', { name: '月度回顾', exact: true })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('link', { name: '月度回顾', exact: true }) with timeout 10000ms
  - waiting for getByRole('link', { name: '月度回顾', exact: true })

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
  - paragraph: 浪兮效率生活 v3.12.0
- banner:
  - text: 浪兮效率生活 每周回顾
  - time: 12月1日星期二
  - link "收件箱，0 条未读":
    - /url: "#/inbox"
  - button "记录行动"
- main:
  - link "返回":
    - /url: "#/"
  - heading "每周回顾" [level=1]
  - paragraph: 2024年2月12日 — 2024年2月18日
  - button "上一周"
  - text: 日期
  - textbox "日期": 2024-02-15
  - button "下一周"
  - button "本周"
  - paragraph: 已记录时间
  - strong: 30 分钟
  - paragraph: 计划日志
  - strong: "1"
  - paragraph: 完成待办
  - strong: "0"
  - heading "每天的记录用时" [level=2]
  - link "2/12周一 0 分钟":
    - /url: "#/time?date=2024-02-12&week=2024-02-15"
    - text: 2/12周一
    - strong: 0 分钟
  - link "2/13周二 0 分钟":
    - /url: "#/time?date=2024-02-13&week=2024-02-15"
    - text: 2/13周二
    - strong: 0 分钟
  - link "2/14周三 0 分钟":
    - /url: "#/time?date=2024-02-14&week=2024-02-15"
    - text: 2/14周三
    - strong: 0 分钟
  - link "2/15周四 日志 1 · 完成待办 0 30 分钟":
    - /url: "#/time?date=2024-02-15&week=2024-02-15"
    - text: 2/15周四 日志 1 · 完成待办 0
    - strong: 30 分钟
  - link "2/16周五 0 分钟":
    - /url: "#/time?date=2024-02-16&week=2024-02-15"
    - text: 2/16周五
    - strong: 0 分钟
  - link "2/17周六 0 分钟":
    - /url: "#/time?date=2024-02-17&week=2024-02-15"
    - text: 2/17周六
    - strong: 0 分钟
  - link "2/18周日 0 分钟":
    - /url: "#/time?date=2024-02-18&week=2024-02-15"
    - text: 2/18周日
    - strong: 0 分钟
  - paragraph: 重叠时间只计算一次。仅有进展的日志不增加用时。 其中 10 分钟 来自已确认的参考区间。
  - heading "本周的进展与完成" [level=2]
  - button "查看明细"
  - heading "本周时间分配" [level=2]
  - text: 工作
  - strong: 30 分钟
  - paragraph: 各类别分别合并重叠区间。并行进行的不同类别都计入各自用时。
- iframe
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test'
  2  | import { emptyWorkspace } from '../../src/domain/initial'
  3  | import { restoreForTest } from '../helpers/workspace-archive'
  4  |
  5  | test('reviews one calendar month across partial weeks and returns from leap day to that month', async ({ page }, info) => {
  6  |   const at = '2024-02-15T09:30:00Z'
  7  |   const state = emptyWorkspace('3.2.6', at, 'UTC')
  8  |   const actual = { title: '校样', note: '', categoryId: 'work', timing: 'actual' as const, source: 'manual' as const }
  9  |   state.records.push(
  10 |     { ...actual, id: 'enter', startAt: '2024-01-31T23:50:00Z', endAt: '2024-02-01T00:10:00Z' },
  11 |     { ...actual, id: 'middle', startAt: '2024-02-15T09:00:00Z', endAt: at },
  12 |     { ...actual, id: 'ref', startAt: '2024-02-15T09:10:00Z', endAt: '2024-02-15T09:20:00Z', timing: 'confirmed-reference' },
  13 |     { ...actual, id: 'leave', startAt: '2024-02-29T23:40:00Z', endAt: '2024-03-01T00:10:00Z' },
  14 |     { ...actual, id: 'next-month', startAt: '2024-03-01T12:00:00Z', endAt: '2024-03-01T12:20:00Z' })
  15 |   state.plans.push({ id: 'proof', title: '校样', description: '', nodes: [], updatedAt: at, createdAt: at,
  16 |     logs: [{ id: 'unmeasured', content: '找到了作者出处', occurredAt: at, kind: 'progress', recordIds: [] }] })
  17 |   await restoreForTest(page, state)
  18 |   await page.goto('/#/weekly?date=2024-02-15')
  19 |   const monthly = page.getByRole('link', { name: '月度回顾', exact: true })
> 20 |   await expect(monthly).toBeVisible()
     |                         ^ Error: expect(locator).toBeVisible() failed
  21 |   await monthly.click()
  22 |   await expect(page.getByRole('heading', { name: '月度回顾', exact: true })).toBeVisible()
  23 |   await expect(page.locator('.stats-grid .stat-value')).toHaveText(['1 小时', '1', '0'])
  24 |   await expect(page.getByText(/其中 10 分钟.*已确认的参考区间/)).toBeVisible()
  25 |   const leapDay = page.locator('[data-date="2024-02-29"]').getByRole('link')
  26 |   await expect(leapDay).toContainText('20 分钟')
  27 |   await page.setViewportSize({ width: 390, height: 844 })
  28 |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  29 |   await page.screenshot({ path: info.outputPath('monthly-mobile.png') })
  30 |   await leapDay.click()
  31 |   await expect(page.locator('.daily-review dd').first()).toHaveText('20 分钟')
  32 |   await page.reload()
  33 |   await page.getByRole('link', { name: '返回', exact: true }).click()
  34 |   await expect(leapDay).toBeFocused()
  35 | })
  36 |
```
