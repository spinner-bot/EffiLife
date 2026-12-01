# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: history-dates.spec.ts >> last week follows the workspace calendar and returns focus to the original expanded result
- Location: tests/browser/history-dates.spec.ts:26:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('button', { name: '上周', exact: true })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('button', { name: '上周', exact: true }) with timeout 10000ms
  - waiting for getByRole('button', { name: '上周', exact: true })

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
  - paragraph: 浪兮效率生活 v3.7.1
- banner:
  - text: 浪兮效率生活 行动历史
  - time: 11月11日星期三
  - link "收件箱，0 条未读":
    - /url: "#/inbox"
  - button "记录行动"
- main:
  - link "返回":
    - /url: "#/"
  - heading "行动历史" [level=1]
  - text: 搜索行动、备注或关联目标
  - searchbox "搜索行动、备注或关联目标": 阅读
  - text: 记录来源
  - combobox "记录来源":
    - option "全部" [selected]
    - option "时间记录"
    - option "计划日志"
    - option "完成待办"
  - status: 共 37 条
  - heading "2026年11月8日周日" [level=2]
  - link "学习 界限后 00:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E7%95%8C%E9%99%90%E5%90%8E?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 界限后
    - strong: 00:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - heading "2026年11月7日周六" [level=2]
  - link "学习 界限内 23:59 不足 1 分钟 阅读":
    - /url: "#/time/records/%E7%95%8C%E9%99%90%E5%86%85?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 界限内
    - strong: 23:59
    - text: 不足 1 分钟
    - paragraph: 阅读
  - heading "2026年11月3日周二" [level=2]
  - link "学习 同周阅读 0 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%200?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 0
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 1 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%201?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 1
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 10 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2010?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 10
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 11 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2011?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 11
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 12 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2012?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 12
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 13 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2013?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 13
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 14 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2014?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 14
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 15 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2015?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 15
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 16 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2016?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 16
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 17 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2017?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 17
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 18 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2018?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 18
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 19 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2019?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 19
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 2 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%202?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 2
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 20 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2020?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 20
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 21 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2021?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 21
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 22 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2022?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 22
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 23 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2023?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 23
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 24 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2024?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 24
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 25 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2025?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 25
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 26 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2026?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 26
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 27 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2027?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 27
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 28 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2028?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 28
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 29 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2029?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 29
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 3 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%203?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 3
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 4 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%204?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 4
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 5 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%205?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 5
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 6 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%206?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 6
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - link "学习 同周阅读 7 12:00 不足 1 分钟 阅读":
    - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%207?q=%E9%98%85%E8%AF%BB&from=history"
    - paragraph: 学习 同周阅读 7
    - strong: 12:00
    - text: 不足 1 分钟
    - paragraph: 阅读
  - button "显示更早的行动"
- iframe
```

# Test source

```ts
  1  | import { expect, test, type Page } from '@playwright/test'
  2  | import { emptyWorkspace } from '../../src/domain/initial'
  3  | import { restoreForTest } from '../helpers/workspace-archive'
  4  |
  5  | async function loadHistory(page: Page) {
  6  |   const now = '2026-11-11T15:20:00.000Z'
  7  |   await page.clock.setFixedTime(new Date(now))
  8  |   const workspace = emptyWorkspace('3.2.6', now, 'America/New_York')
  9  |   workspace.preferences.weekStartsOn = 0
  10 |   function record(id: string, endAt: string) {
  11 |     workspace.records.push({ id, title: id, note: '阅读', categoryId: 'study', source: 'archive', timing: 'actual',
  12 |       startAt: new Date(Date.parse(endAt) - 1000).toISOString(), endAt })
  13 |   }
  14 |   record('界限前', '2026-11-01T03:59:59.999Z')
  15 |   record('旧页起点', '2026-11-01T04:00:00.000Z')
  16 |   record('第一次一点', '2026-11-01T05:30:00.000Z')
  17 |   record('第二次一点', '2026-11-01T06:30:00.000Z')
  18 |   record('界限内', '2026-11-08T04:59:59.999Z')
  19 |   record('界限后', '2026-11-08T05:00:00.000Z')
  20 |   for (let i = 0; i < 30; i++) record('同周阅读 ' + i, '2026-11-03T17:00:00.000Z')
  21 |   workspace.plans.push({ id: 'plan', title: '阅读计划', description: '', createdAt: now, updatedAt: now, nodes: [],
  22 |     logs: [{ id: 'note', occurredAt: '2026-11-01T04:00:00.000Z', timePrecision: 'date', content: '阅读原书', kind: 'progress', recordIds: [] }] })
  23 |   await restoreForTest(page, workspace)
  24 | }
  25 |
  26 | test('last week follows the workspace calendar and returns focus to the original expanded result', async ({ page }, info) => {
  27 |   await loadHistory(page)
  28 |   await page.goto('/#/history')
  29 |   await page.getByRole('searchbox').fill('阅读')
  30 |   const previous = page.getByRole('button', { name: '上周', exact: true })
> 31 |   await expect(previous).toBeVisible()
     |                          ^ Error: expect(locator).toBeVisible() failed
  32 |   await previous.click()
  33 |   await expect(page.getByLabel('起始日期')).toHaveValue('2026-11-01')
  34 |   await expect(page.getByLabel('截止日期')).toHaveValue('2026-11-07')
  35 |   await page.getByLabel('记录来源').selectOption('record')
  36 |   const rows = page.locator('.activity-row')
  37 |   await expect(rows).toHaveCount(30)
  38 |   await page.getByRole('button', { name: '显示更早的行动' }).click()
  39 |   await expect(rows).toHaveCount(34)
  40 |   const oldest = rows.filter({ hasText: '旧页起点' })
  41 |   await oldest.click()
  42 |   await page.reload()
  43 |   await page.getByRole('link', { name: '返回', exact: true }).click()
  44 |   await expect(rows).toHaveCount(34)
  45 |   await expect(oldest).toBeFocused()
  46 |   await expect(oldest).toBeInViewport()
  47 |   await expect(page.getByLabel('起始日期')).toHaveValue('2026-11-01')
  48 |   await expect(page.getByLabel('记录来源')).toHaveValue('record')
  49 |   await expect(page.getByRole('searchbox')).toHaveValue('阅读')
  50 |   await page.setViewportSize({ width: 390, height: 844 })
  51 |   await page.getByLabel('起始日期').scrollIntoViewIfNeeded()
  52 |   await page.screenshot({ path: info.outputPath('date-range-mobile.png') })
  53 |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  54 |   await page.getByRole('button', { name: '全部日期', exact: true }).click()
  55 |   await expect(page.getByLabel('记录来源')).toHaveValue('record')
  56 |   await expect(page.getByRole('searchbox')).toHaveValue('阅读')
  57 |   await expect(page.getByLabel('截止日期')).toHaveValue('')
  58 |   await expect(rows).toHaveCount(30)
  59 | })
  60 |
  61 | test('shared dates, open bounds and invalid ranges operate on the action day', async ({ page }) => {
  62 |   await loadHistory(page)
  63 |   await page.goto('/#/history?since=2026-11-01&until=2026-11-01')
  64 |   const rows = page.locator('.activity-row')
  65 |   await expect(rows).toHaveCount(4)
  66 |   await expect(rows.filter({ hasText: '第一次一点' })).toBeVisible()
  67 |   await expect(rows.filter({ hasText: '第二次一点' })).toBeVisible()
  68 |   await rows.filter({ hasText: '阅读原书' }).click()
  69 |   await page.getByRole('link', { name: /返回 · 行动历史/ }).click()
  70 |   await expect(rows.filter({ hasText: '阅读原书' })).toBeFocused()
  71 |   await page.getByLabel('起始日期').fill('')
  72 |   await expect(rows).toHaveCount(5)
  73 |   await page.getByLabel('起始日期').fill('2026-11-03')
  74 |   await expect(page.getByRole('alert')).toContainText('检查日期范围')
  75 |   await expect(rows).toHaveCount(0)
  76 |   await page.getByLabel('截止日期').fill('')
  77 |   await expect(rows).toHaveCount(30)
  78 |   await page.getByRole('button', { name: '本周', exact: true }).click()
  79 |   await expect(page.getByLabel('起始日期')).toHaveValue('2026-11-08')
  80 |   await expect(rows).toHaveCount(1)
  81 |   await expect(rows).toContainText('界限后')
  82 | })
  83 |
```