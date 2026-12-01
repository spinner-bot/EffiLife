# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: weekly-review.spec.ts >> weekly time and event counts explain themselves through their original sources
- Location: tests/browser/weekly-review.spec.ts:4:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText(/其中 15 分钟来自/)
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText(/其中 15 分钟来自/) with timeout 10000ms
  - waiting for getByText(/其中 15 分钟来自/)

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
  - paragraph: 浪兮效率生活 v3.4.0
- banner:
  - text: 浪兮效率生活 每周回顾
  - time: 12月2日星期三
  - button "记录行动"
- main:
  - link "返回":
    - /url: "#/"
  - heading "每周回顾" [level=1]
  - paragraph: 2024年2月26日 — 2024年3月3日
  - button "上一周"
  - text: 日期
  - textbox "日期": 2024-03-01
  - button "下一周"
  - button "本周"
  - paragraph: 已记录时间
  - strong: 30 分钟
  - paragraph: 计划日志
  - strong: "1"
  - paragraph: 完成待办
  - strong: "1"
  - heading "每天的记录用时" [level=2]
  - link "2/26周一 0 分钟":
    - /url: "#/time?date=2024-02-26&week=2024-03-01"
    - text: 2/26周一
    - strong: 0 分钟
  - link "2/27周二 0 分钟":
    - /url: "#/time?date=2024-02-27&week=2024-03-01"
    - text: 2/27周二
    - strong: 0 分钟
  - link "2/28周三 0 分钟":
    - /url: "#/time?date=2024-02-28&week=2024-03-01"
    - text: 2/28周三
    - strong: 0 分钟
  - link "2/29周四 0 分钟":
    - /url: "#/time?date=2024-02-29&week=2024-03-01"
    - text: 2/29周四
    - strong: 0 分钟
  - link "3/1周五 0 分钟":
    - /url: "#/time?date=2024-03-01&week=2024-03-01"
    - text: 3/1周五
    - strong: 0 分钟
  - link "3/2周六 0 分钟":
    - /url: "#/time?date=2024-03-02&week=2024-03-01"
    - text: 3/2周六
    - strong: 0 分钟
  - link "3/3周日 日志 1 · 完成待办 1 30 分钟":
    - /url: "#/time?date=2024-03-03&week=2024-03-01"
    - text: 3/3周日 日志 1 · 完成待办 1
    - strong: 30 分钟
  - paragraph: 重叠时间只计算一次。仅有进展的日志不增加用时。 其中 15 分钟 来自已确认的参考区间。
  - heading "本周的进展与完成" [level=2]
  - button "查看明细"
  - heading "本周时间分配" [level=2]
  - text: 学习
  - strong: 30 分钟
  - text: 工作
  - strong: 15 分钟
  - paragraph: 各类别分别合并重叠区间。并行进行的不同类别都计入各自用时。
- iframe
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test'
  2  | import { emptyWorkspace } from '../../src/domain/initial'
  3  |
  4  | test('weekly time and event counts explain themselves through their original sources', async ({ page }, info) => {
  5  |   const at = '2024-03-03T14:00:00Z'
  6  |   const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  7  |   state.records.push(
  8  |     { id: 'a', title: '阅读', note: '', categoryId: 'study', startAt: '2024-03-03T15:30:00Z', endAt: '2024-03-03T16:30:00Z', timing: 'actual', source: 'manual' },
  9  |     { id: 'b', title: '听课', note: '', categoryId: 'work', startAt: '2024-03-03T15:45:00Z', endAt: '2024-03-03T16:00:00Z', timing: 'confirmed-reference', source: 'manual' },
  10 |   )
  11 |   state.plans.push({ id: 'p', title: '语言学习', description: '', createdAt: at, updatedAt: at, nodes: [],
  12 |     logs: [{ id: 'l', occurredAt: at, content: '听完第一课', kind: 'progress', recordIds: [] }] })
  13 |   state.todos.push({ id: 't', title: '整理书桌', description: '', createdAt: at, updatedAt: at, startAt: at, completedAt: at,
  14 |     categoryId: 'life', priorityRank: 0, urgent: false, important: false, estimatedMinutes: 0, status: 'completed', tags: [], recordIds: [] })
  15 |   await page.goto('/#/more/settings')
  16 |   await page.getByLabel('导入存档').setInputFiles({ name: 'review.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  17 |   await page.getByRole('dialog').getByRole('button', { name: '确认替换并导入' }).click()
  18 |   await expect(page.getByRole('dialog')).not.toBeVisible()
  19 |   await page.goto('/#/')
  20 |   await page.getByRole('link', { name: '每周回顾' }).click()
  21 |   await page.getByLabel('日期', { exact: true }).fill('2024-03-01')
  22 |   await expect(page.locator('.stats-grid strong')).toHaveText(['30 分钟', '1', '1'])
> 23 |   await expect(page.getByText(/其中 15 分钟来自/)).toBeVisible()
     |                                              ^ Error: expect(locator).toBeVisible() failed
  24 |   const sunday = page.locator('.week-day').last()
  25 |   await expect(sunday).toContainText('日志 1 · 完成待办 1')
  26 |   await sunday.click()
  27 |   await page.locator('.compact-record-link').filter({ hasText: '阅读' }).click()
  28 |   await page.getByRole('link', { name: '返回', exact: true }).click()
  29 |   await expect(page.getByLabel('日期', { exact: true })).toHaveValue('2024-03-03')
  30 |   await page.getByRole('link', { name: '返回', exact: true }).click()
  31 |   await expect(page.getByLabel('日期', { exact: true })).toHaveValue('2024-03-01')
  32 |   await page.getByRole('button', { name: '查看明细' }).click()
  33 |   await page.locator('.activity-row').filter({ hasText: '听完第一课' }).click()
  34 |   await expect(page.locator('.log-entry[data-selected=true]')).toContainText('听完第一课')
  35 |   await page.getByRole('link', { name: /返回 · 每周回顾/ }).click()
  36 |   await expect(page.locator('.activity-row')).toHaveCount(2)
  37 |   await page.locator('.activity-row').filter({ hasText: '整理书桌' }).click()
  38 |   await expect(page.locator('.list-row[data-selected=true]')).toContainText('整理书桌')
  39 |   await page.getByRole('link', { name: '返回', exact: true }).click()
  40 |   await page.setViewportSize({ width: 390, height: 844 })
  41 |   await page.screenshot({ path: info.outputPath('weekly-review-mobile.png'), fullPage: true })
  42 |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  43 |   await page.getByRole('button', { name: '下一周' }).click()
  44 |   await expect(page.locator('.stats-grid strong')).toHaveText(['30 分钟', '0', '0'])
  45 |   await page.reload()
  46 |   await expect(page.getByLabel('日期', { exact: true })).toHaveValue('2024-03-08')
  47 |   await page.getByRole('button', { name: '本周' }).click()
  48 |   await expect(page).toHaveURL(/#\/weekly$/)
  49 | })
  50 |
  51 | test('first weekday persists and empty weeks have seven readable days', async ({ page }) => {
  52 |   await page.goto('/#/more/settings')
  53 |   await page.getByLabel('每周的第一天').selectOption('0')
  54 |   await page.reload()
  55 |   await expect(page.getByLabel('每周的第一天')).toHaveValue('0')
  56 |   await page.goto('/#/weekly?date=2024-03-01')
  57 |   await expect(page.locator('.week-day')).toHaveCount(7)
  58 |   await expect(page.locator('.week-day').first()).toContainText('周日')
  59 |   await expect(page.locator('.stats-grid strong')).toHaveText(['0 分钟', '0', '0'])
  60 |   await expect(page.getByText('这一周还没有时间记录。')).toBeVisible()
  61 | })
  62 |
```