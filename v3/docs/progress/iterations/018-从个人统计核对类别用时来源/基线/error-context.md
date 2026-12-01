# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: category-report.spec.ts >> opens both April study sources including the clipped cross-month session and recovers the exact report row
- Location: tests/browser/category-report.spec.ts:5:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('.panel').filter({ has: getByRole('heading', { name: '本月时间分配' }) }).getByRole('button', { name: /学习.*20 分钟/ })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('.panel').filter({ has: getByRole('heading', { name: '本月时间分配' }) }).getByRole('button', { name: /学习.*20 分钟/ }) with timeout 10000ms
  - waiting for locator('.panel').filter({ has: getByRole('heading', { name: '本月时间分配' }) }).getByRole('button', { name: /学习.*20 分钟/ })

```

```yaml
- link "跳到主要内容":
  - /url: "#main-content"
- complementary "主导航":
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
- banner:
  - link "浪兮效率生活":
    - /url: "#/"
  - time: 12月1日星期二
  - link "收件箱，0 条未读":
    - /url: "#/inbox"
  - button "记录行动"
- main:
  - link "返回":
    - /url: "#/"
  - heading "月度回顾" [level=1]
  - paragraph: 2026年4月
  - button "上个月"
  - text: 月份
  - textbox "月份": 2026-04
  - button "下个月"
  - button "本月"
  - paragraph: 已记录时间
  - strong: 20 分钟
  - paragraph: 计划日志
  - strong: "0"
  - paragraph: 完成待办
  - strong: "0"
  - heading "每日投入与进展" [level=2]
  - link "2026年4月1日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-01&report=/monthly?month=2026-04%23month-day-2026-04-01"
    - strong: "1"
  - link "2026年4月2日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-02&report=/monthly?month=2026-04%23month-day-2026-04-02"
    - strong: "2"
  - link "2026年4月3日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-03&report=/monthly?month=2026-04%23month-day-2026-04-03"
    - strong: "3"
  - link "2026年4月4日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-04&report=/monthly?month=2026-04%23month-day-2026-04-04"
    - strong: "4"
  - link "2026年4月5日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-05&report=/monthly?month=2026-04%23month-day-2026-04-05"
    - strong: "5"
  - link "2026年4月6日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-06&report=/monthly?month=2026-04%23month-day-2026-04-06"
    - strong: "6"
  - link "2026年4月7日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-07&report=/monthly?month=2026-04%23month-day-2026-04-07"
    - strong: "7"
  - link "2026年4月8日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-08&report=/monthly?month=2026-04%23month-day-2026-04-08"
    - strong: "8"
  - link "2026年4月9日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-09&report=/monthly?month=2026-04%23month-day-2026-04-09"
    - strong: "9"
  - link "2026年4月10日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-10&report=/monthly?month=2026-04%23month-day-2026-04-10"
    - strong: "10"
  - link "2026年4月11日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-11&report=/monthly?month=2026-04%23month-day-2026-04-11"
    - strong: "11"
  - link "2026年4月12日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-12&report=/monthly?month=2026-04%23month-day-2026-04-12"
    - strong: "12"
  - link "2026年4月13日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-13&report=/monthly?month=2026-04%23month-day-2026-04-13"
    - strong: "13"
  - link "2026年4月14日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-14&report=/monthly?month=2026-04%23month-day-2026-04-14"
    - strong: "14"
  - link "2026年4月15日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-15&report=/monthly?month=2026-04%23month-day-2026-04-15"
    - strong: "15"
  - link "2026年4月16日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-16&report=/monthly?month=2026-04%23month-day-2026-04-16"
    - strong: "16"
  - link "2026年4月17日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-17&report=/monthly?month=2026-04%23month-day-2026-04-17"
    - strong: "17"
  - link "2026年4月18日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-18&report=/monthly?month=2026-04%23month-day-2026-04-18"
    - strong: "18"
  - link "2026年4月19日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-19&report=/monthly?month=2026-04%23month-day-2026-04-19"
    - strong: "19"
  - link "2026年4月20日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-20&report=/monthly?month=2026-04%23month-day-2026-04-20"
    - strong: "20"
  - link "2026年4月21日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-21&report=/monthly?month=2026-04%23month-day-2026-04-21"
    - strong: "21"
  - link "2026年4月22日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-22&report=/monthly?month=2026-04%23month-day-2026-04-22"
    - strong: "22"
  - link "2026年4月23日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-23&report=/monthly?month=2026-04%23month-day-2026-04-23"
    - strong: "23"
  - link "2026年4月24日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-24&report=/monthly?month=2026-04%23month-day-2026-04-24"
    - strong: "24"
  - link "2026年4月25日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-25&report=/monthly?month=2026-04%23month-day-2026-04-25"
    - strong: "25"
  - link "2026年4月26日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-26&report=/monthly?month=2026-04%23month-day-2026-04-26"
    - strong: "26"
  - link "2026年4月27日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-27&report=/monthly?month=2026-04%23month-day-2026-04-27"
    - strong: "27"
  - link "2026年4月28日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-28&report=/monthly?month=2026-04%23month-day-2026-04-28"
    - strong: "28"
  - link "2026年4月29日 · 0 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-29&report=/monthly?month=2026-04%23month-day-2026-04-29"
    - strong: "29"
  - link "2026年4月30日 · 20 分钟 · 日志 0 · 完成待办 0":
    - /url: "#/time?date=2026-04-30&report=/monthly?month=2026-04%23month-day-2026-04-30"
    - strong: "30"
    - text: 20分
  - text: 有计划进展 有待办完成
  - paragraph: 重叠时间只计算一次。仅有进展的日志不增加用时。 其中 10 分钟 来自已确认的参考区间。
  - heading "本月时间分配" [level=2]
  - text: 学习
  - strong: 20 分钟
  - text: 生活
  - strong: 15 分钟
  - paragraph: 各类别分别合并重叠区间。并行进行的不同类别都计入各自用时。
- iframe
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test'
  2  | import { emptyWorkspace } from '../../src/domain/initial'
  3  | import { restoreForTest } from '../helpers/workspace-archive'
  4  |
  5  | test('opens both April study sources including the clipped cross-month session and recovers the exact report row', async ({ page }, info) => {
  6  |   const state = emptyWorkspace('3.2.6', '2026-05-02T12:00:00Z', 'UTC')
  7  |   const source = { categoryId: 'study', note: '', source: 'manual' as const, timing: 'actual' as const }
  8  |   state.records.push(
  9  |     { ...source, id: 'index', title: '编写索引', startAt: '2026-04-30T23:40:00Z', endAt: '2026-04-30T23:55:00Z' },
  10 |     { ...source, id: 'proof', title: '跨月校样', timing: 'confirmed-reference', startAt: '2026-04-30T23:50:00Z', endAt: '2026-05-01T00:20:00Z' },
  11 |     { ...source, id: 'may', title: '五月的笔记', startAt: '2026-05-01T00:20:00Z', endAt: '2026-05-01T00:25:00Z' },
  12 |     { ...source, id: 'meal', title: '晚餐', categoryId: 'life', startAt: '2026-04-30T23:40:00Z', endAt: '2026-04-30T23:55:00Z' },
  13 |   )
  14 |   await restoreForTest(page, state)
  15 |   await page.setViewportSize({ width: 390, height: 844 })
  16 |   await page.goto('/#/monthly?month=2026-04')
  17 |   const panel = page.locator('.panel').filter({ has: page.getByRole('heading', { name: '本月时间分配' }) })
  18 |   const study = panel.getByRole('button', { name: /学习.*20 分钟/ })
> 19 |   await expect(study).toBeVisible()
     |                       ^ Error: expect(locator).toBeVisible() failed
  20 |   await study.focus()
  21 |   await study.press('Enter')
  22 |   await expect(study).toHaveAttribute('aria-expanded', 'true')
  23 |   const proof = panel.getByRole('link', { name: /跨月校样/ })
  24 |   await expect(proof).toContainText('10 分钟')
  25 |   await expect(panel.getByRole('link', { name: /编写索引/ })).toContainText('15 分钟')
  26 |   await expect(panel.getByRole('link')).toHaveCount(2)
  27 |   await expect(panel).toContainText(/重叠.*5 分钟/)
  28 |   await expect(proof).toContainText(/参考/)
  29 |   await panel.screenshot({ path: info.outputPath('category-month-sources.png') })
  30 |   await proof.click()
  31 |   await expect(page.getByRole('heading', { name: '跨月校样', exact: true })).toBeVisible()
  32 |   await expect(page.locator('.detail-grid')).toContainText('30 分钟')
  33 |   await page.reload()
  34 |   await page.locator('.back-link').click()
  35 |   await expect(page).toHaveURL(/monthly.*2026-04/)
  36 |   await expect(proof).toBeFocused()
  37 | })
  38 |
```
