# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: monthly-review.spec.ts >> month links survive a record round trip and the selected day receives keyboard focus
- Location: tests/browser/monthly-review.spec.ts:41:1

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: getByRole('button', { name: '收起明细' })
Expected: "true"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" getByRole('button', { name: '收起明细' }) with timeout 10000ms
  - waiting for getByRole('button', { name: '收起明细' })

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
  - paragraph: 2026年11月1日 — 2026年11月7日
  - link "月度回顾":
    - /url: "#/monthly?month=2026-11&week=2026-11-03&events=1"
  - button "上一周"
  - text: 日期
  - textbox "日期": 2026-11-03
  - button "下一周"
  - button "本周"
  - paragraph: 已记录时间
  - strong: 1 小时 1 分钟
  - paragraph: 计划日志
  - strong: "0"
  - paragraph: 完成待办
  - strong: "0"
  - heading "每天的记录用时" [level=2]
  - link "11/1周日 1 小时 1 分钟":
    - /url: "#/time?date=2026-11-01&week=2026-11-03"
    - text: 11/1周日
    - strong: 1 小时 1 分钟
  - link "11/2周一 0 分钟":
    - /url: "#/time?date=2026-11-02&week=2026-11-03"
    - text: 11/2周一
    - strong: 0 分钟
  - link "11/3周二 0 分钟":
    - /url: "#/time?date=2026-11-03&week=2026-11-03"
    - text: 11/3周二
    - strong: 0 分钟
  - link "11/4周三 0 分钟":
    - /url: "#/time?date=2026-11-04&week=2026-11-03"
    - text: 11/4周三
    - strong: 0 分钟
  - link "11/5周四 0 分钟":
    - /url: "#/time?date=2026-11-05&week=2026-11-03"
    - text: 11/5周四
    - strong: 0 分钟
  - link "11/6周五 0 分钟":
    - /url: "#/time?date=2026-11-06&week=2026-11-03"
    - text: 11/6周五
    - strong: 0 分钟
  - link "11/7周六 0 分钟":
    - /url: "#/time?date=2026-11-07&week=2026-11-03"
    - text: 11/7周六
    - strong: 0 分钟
  - paragraph: 重叠时间只计算一次。仅有进展的日志不增加用时。
  - heading "本周时间分配" [level=2]
  - text: 工作
  - strong: 1 小时 1 分钟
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
  20 |   await expect(monthly).toBeVisible()
  21 |   await monthly.click()
  22 |   await expect(page.getByRole('heading', { name: '月度回顾', exact: true })).toBeVisible()
  23 |   await expect(page.locator('.stats-grid .stat-value')).toHaveText(['1 小时', '1', '0'])
  24 |   await expect(page.getByText(/其中 10 分钟.*已确认的参考区间/)).toBeVisible()
  25 |   const leapDay = page.locator('[data-date="2024-02-29"]').getByRole('link')
  26 |   await expect(leapDay).toHaveAccessibleName(/20 分钟/)
  27 |   await expect(leapDay.locator('.calendar-time')).toHaveText('20分')
  28 |   await page.setViewportSize({ width: 390, height: 844 })
  29 |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  30 |   await expect(page.locator('.toast')).toHaveCount(0)
  31 |   await page.locator('.month-calendar').scrollIntoViewIfNeeded()
  32 |   await page.screenshot({ path: info.outputPath('monthly-mobile.png') })
  33 |   await page.locator('.month-calendar').screenshot({ path: info.outputPath('monthly-calendar.png') })
  34 |   await leapDay.click()
  35 |   await expect(page.locator('.daily-review dd').first()).toHaveText('20 分钟')
  36 |   await page.reload()
  37 |   await page.getByRole('link', { name: '返回', exact: true }).click()
  38 |   await expect(leapDay).toBeFocused()
  39 | })
  40 |
  41 | test('month links survive a record round trip and the selected day receives keyboard focus', async ({ page }) => {
  42 |   const state = emptyWorkspace('3.2.6', '2024-01-01T00:00:00Z', 'America/New_York')
  43 |   state.records.push({ title: '重复小时里的核对', id: 'fold', source: 'manual', note: '', categoryId: 'work', timing: 'actual',
  44 |     startAt: '2026-11-01T05:15:00Z', endAt: '2026-11-01T06:15:30.500Z' })
  45 |   state.preferences.weekStartsOn = 0
  46 |   await restoreForTest(page, state)
  47 |   await page.goto('/#/weekly?date=2026-11-03&events=1')
  48 |   await page.getByRole('link', { name: '月度回顾', exact: true }).click()
  49 |   const first = page.locator('#month-day-2026-11-01')
  50 |   await expect(first).toHaveAccessibleName(/1 小时 30.5 秒/)
  51 |   await expect(page.locator('.weekday').first()).toHaveText('周日')
  52 |   await first.focus()
  53 |   await first.press('Enter')
  54 |   await page.locator('.compact-record-link').filter({ hasText: '重复小时里的核对' }).click()
  55 |   await expect(page.getByRole('heading', { name: '重复小时里的核对', exact: true })).toBeVisible()
  56 |   await page.reload()
  57 |   await expect(page.getByRole('heading', { name: '重复小时里的核对', exact: true })).toBeVisible()
  58 |   await page.getByRole('link', { name: '返回', exact: true }).click()
  59 |   await expect(page.getByLabel('日期', { exact: true })).toHaveValue('2026-11-01')
  60 |   await page.getByRole('link', { name: '返回', exact: true }).click()
  61 |   await expect(first).toBeFocused()
  62 |   await page.getByRole('link', { name: '返回', exact: true }).click()
  63 |   await expect(page.getByLabel('日期', { exact: true })).toHaveValue('2026-11-03')
> 64 |   await expect(page.getByRole('button', { name: '收起明细' })).toHaveAttribute('aria-expanded', 'true')
     |                                                            ^ Error: expect(locator).toHaveAttribute(expected) failed
  65 | })
  66 |
  67 | test('changes months across a year and preserves skipped, log-only and empty dates on a narrow English calendar', async ({ page }) => {
  68 |   const at = '2011-12-30T10:10:00Z', state = emptyWorkspace('3.2.6', at, 'Pacific/Apia')
  69 |   state.preferences.locale = 'en-US'
  70 |   state.plans.push({ id: 'p', title: 'Read', description: '', createdAt: at, updatedAt: at, nodes: [],
  71 |     logs: [{ id: 'log', content: 'Read the introduction', occurredAt: at, kind: 'progress', recordIds: [] }] })
  72 |   await restoreForTest(page, state)
  73 |   await page.setViewportSize({ width: 360, height: 800 })
  74 |   await page.goto('/#/monthly?month=2012-01')
  75 |   await page.getByRole('button', { name: 'Previous month' }).click()
  76 |   await expect(page.getByLabel('Month', { exact: true })).toHaveValue('2011-12')
  77 |   await expect(page.locator('[data-date="2011-12-30"]')).toContainText('30')
  78 |   await expect(page.locator('[data-date="2011-12-30"] a')).toHaveCount(0)
  79 |   const last = page.locator('#month-day-2011-12-31')
  80 |   await expect(last).toHaveAccessibleName(/0 min.*1.*0/)
  81 |   await last.click()
  82 |   await page.locator('.activity-row').filter({ hasText: 'Read the introduction' }).click()
  83 |   await expect(page.locator('.log-entry[data-selected=true]')).toContainText('Read the introduction')
  84 |   await page.getByRole('link', { name: /Back.*Daily/ }).click()
  85 |   await expect(page.locator('#daily-log-log')).toBeFocused()
  86 |   await page.getByRole('link', { name: 'Back', exact: true }).click()
  87 |   await expect(last).toBeFocused()
  88 |   await page.getByRole('button', { name: 'Next month' }).click()
  89 |   await expect(page.getByText('No time recorded this month.')).toBeVisible()
  90 |   await page.getByLabel('Month', { exact: true }).fill('2024-02')
  91 |   await expect(page).toHaveURL(/month=2024-02/)
  92 |   await page.reload()
  93 |   await expect(page.locator('.month-day')).toHaveCount(29)
  94 |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  95 | })
  96 |
```
