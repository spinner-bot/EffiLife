# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: daily-review.spec.ts >> a day of untimed progress opens both sources and returns to the original week
- Location: tests/browser/daily-review.spec.ts:23:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('.daily-review').getByRole('heading', { name: '每日回顾' })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('.daily-review').getByRole('heading', { name: '每日回顾' }) with timeout 10000ms
  - waiting for locator('.daily-review').getByRole('heading', { name: '每日回顾' })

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
  - time: 12月2日星期三
  - link "收件箱，0 条未读":
    - /url: "#/inbox"
  - button "记录行动"
- main:
  - link "返回":
    - /url: "#/weekly?date=2026-04-07"
  - heading "看清时间，也照顾生活。" [level=1]
  - paragraph: 按日期回看实际投入，理解每天的分配。
  - button "上一天"
  - text: 日期
  - textbox "日期": 2026-04-09
  - button "下一天"
  - button "今天"
  - heading "类别用时与行动" [level=2]
  - text: 记录工作、学习、吃饭或休息；有关联的计划，也会一并留下进展。
  - heading "分配方案" [level=2]
  - button "更多操作"
  - heading "给这一天，一份合理的安排" [level=3]
  - paragraph: 设置工作、学习、休息与生活的目标分配，并与实际记录对照。
  - button "新建分配方案"
  - heading "时间记录" [level=2]
  - heading "这一天，还没有时间记录" [level=3]
  - paragraph: 记录一次行动，时间与计划进展可以同时保存。
  - button "记录行动"
- iframe
```

# Test source

```ts
  1  | import { expect, test, type Page } from '@playwright/test'
  2  | import { emptyWorkspace } from '../../src/domain/initial'
  3  |
  4  | async function importDay(page: Page, extraLogs = 0) {
  5  |   const at = '2026-04-09T10:00:00Z'
  6  |   const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  7  |   state.plans.push({ id: 'review', title: '论文检查', description: '', createdAt: at, updatedAt: at, nodes: [],
  8  |     logs: [{ id: 'source', kind: 'progress', occurredAt: at, content: '核对了引文', recordIds: [] }] })
  9  |   state.todos.push({ id: 'delivery', title: '取回书稿', description: '', categoryId: 'work', status: 'completed', completedAt: at,
  10 |     createdAt: at, updatedAt: at, startAt: at, priorityRank: 1, urgent: false, important: false, estimatedMinutes: 0, tags: [], recordIds: [] })
  11 |   for (let i = 0; i < extraLogs; i++) state.plans[0]!.logs.push({
  12 |     id: 'earlier-' + i, kind: 'progress', occurredAt: '2026-04-09T08:00:00Z', content: '查验段落 ' + i, recordIds: [], timePrecision: 'date',
  13 |   })
  14 |   await page.goto('/#/more/settings')
  15 |   await page.getByLabel('导入存档').setInputFiles({ name: 'daily.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  16 |   await page.getByRole('dialog').getByRole('button', { name: '确认替换并导入' }).click()
  17 |   await expect(page.getByRole('dialog')).toBeHidden()
  18 |   await page.goto('/#/weekly?date=2026-04-07')
  19 |   await page.locator('.week-day[href*="date=2026-04-09"]').click()
  20 |   await expect(page.getByLabel('日期', { exact: true })).toHaveValue('2026-04-09')
  21 | }
  22 |
  23 | test('a day of untimed progress opens both sources and returns to the original week', async ({ page }, info) => {
  24 |   await page.setViewportSize({ width: 390, height: 844 })
  25 |   await importDay(page)
  26 |   const panel = page.locator('.daily-review')
> 27 |   await expect(panel.getByRole('heading', { name: '每日回顾' })).toBeVisible()
     |                                                              ^ Error: expect(locator).toBeVisible() failed
  28 |   await expect(panel.locator('dd')).toHaveText(['0 分钟', '1', '1'])
  29 |   await expect(page.locator('.compact-record')).toHaveCount(0)
  30 |   await expect(panel.getByText('核对了引文')).toBeVisible()
  31 |   await expect(panel.getByText('取回书稿')).toBeVisible()
  32 |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  33 |   await panel.screenshot({ path: info.outputPath('daily-review-mobile.png') })
  34 |   await panel.getByRole('link', { name: /核对了引文/ }).click()
  35 |   await expect(page.locator('.log-entry[data-selected=true]')).toContainText('核对了引文')
  36 |   await page.getByRole('link', { name: '返回 · 每日回顾' }).click()
  37 |   await expect(panel.getByRole('link', { name: /核对了引文/ })).toBeFocused()
  38 |   await panel.getByRole('link', { name: /取回书稿/ }).click()
  39 |   await expect(page.locator('.list-row[data-selected=true]')).toContainText('取回书稿')
  40 |   await page.getByRole('link', { name: '返回', exact: true }).click()
  41 |   await expect(panel.getByRole('link', { name: /取回书稿/ })).toBeFocused()
  42 |   await page.getByRole('link', { name: '返回', exact: true }).click()
  43 |   await expect(page.getByLabel('日期', { exact: true })).toHaveValue('2026-04-07')
  44 | })
  45 |
  46 | test('expanded day survives source navigation and reload while changing date resets it', async ({ page }) => {
  47 |   await importDay(page, 5)
  48 |   const panel = page.locator('.daily-review')
  49 |   await expect(panel.locator('.activity-row')).toHaveCount(3)
  50 |   await panel.getByRole('button', { name: /更多/ }).click()
  51 |   await expect(panel.locator('.activity-row')).toHaveCount(7)
  52 |   const oldLog = panel.getByRole('link', { name: /查验段落 4/ })
  53 |   await expect(oldLog.locator('.row-detail strong')).toHaveCount(0)
  54 |   await oldLog.click()
  55 |   await page.getByRole('link', { name: '返回 · 每日回顾' }).click()
  56 |   await expect(oldLog).toBeFocused()
  57 |   await page.reload()
  58 |   await expect(oldLog).toBeFocused()
  59 |   await page.getByRole('button', { name: '下一天' }).click()
  60 |   await expect(page.getByLabel('日期', { exact: true })).toHaveValue('2026-04-10')
  61 |   await expect(panel.locator('dd')).toHaveText(['0 分钟', '0', '0'])
  62 |   await expect(panel.locator('.activity-row')).toHaveCount(0)
  63 |   await page.getByRole('button', { name: '上一天' }).click()
  64 |   await expect(panel.locator('.activity-row')).toHaveCount(3)
  65 | })
  66 |
```
