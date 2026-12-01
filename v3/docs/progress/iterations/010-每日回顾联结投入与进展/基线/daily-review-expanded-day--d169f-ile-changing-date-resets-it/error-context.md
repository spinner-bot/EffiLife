# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: daily-review.spec.ts >> expanded day survives source navigation and reload while changing date resets it
- Location: tests/browser/daily-review.spec.ts:46:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.daily-review').locator('.activity-row')
Expected: 3
Received: 0
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" locator('.daily-review').locator('.activity-row') with timeout 10000ms
  - waiting for locator('.daily-review').locator('.activity-row')
    24 × locator resolved to 0 elements
       - unexpected value "0"

```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "跳到主要内容" [ref=e3] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=e4]:
    - complementary "主导航" [ref=e5]:
      - generic [ref=e6]:
        - link "浪兮效率生活" [ref=e7] [cursor=pointer]:
          - /url: "#/"
        - paragraph [ref=e11]: 时间与生活，彼此关联
      - navigation "主导航" [ref=e12]:
        - link "总览" [ref=e13] [cursor=pointer]:
          - /url: "#/"
        - link "计划" [ref=e20] [cursor=pointer]:
          - /url: "#/plans"
        - link "时间" [ref=e24] [cursor=pointer]:
          - /url: "#/time"
        - link "待办" [ref=e29] [cursor=pointer]:
          - /url: "#/todos"
        - link "更多" [ref=e34] [cursor=pointer]:
          - /url: "#/more"
      - paragraph [ref=e41]: 浪兮效率生活 v3.8.0
    - generic [ref=e42]:
      - banner [ref=e43]:
        - generic [ref=e44]: 浪兮效率生活 / 时间
        - time [ref=e45]: 12月2日星期三
        - generic [ref=e46]:
          - link "收件箱，0 条未读" [ref=e47] [cursor=pointer]:
            - /url: "#/inbox"
          - button "记录行动" [ref=e51] [cursor=pointer]
      - main [ref=e53]:
        - generic [ref=e54]:
          - generic [ref=e55]:
            - link "返回" [ref=e56] [cursor=pointer]:
              - /url: "#/weekly?date=2026-04-07"
            - heading "看清时间，也照顾生活。" [level=1] [ref=e59]
            - paragraph [ref=e60]: 按日期回看实际投入，理解每天的分配。
          - generic [ref=e62]:
            - button "上一天" [ref=e63] [cursor=pointer]
            - generic [ref=e66]:
              - generic [ref=e67]: 日期
              - textbox "日期" [ref=e68]: 2026-04-09
            - button "下一天" [ref=e69] [cursor=pointer]
            - button "今天" [ref=e72] [cursor=pointer]
        - generic [ref=e73]:
          - generic [ref=e74]:
            - heading "类别用时与行动" [level=2] [ref=e77]
            - generic [ref=e78]: 记录工作、学习、吃饭或休息；有关联的计划，也会一并留下进展。
          - generic [ref=e79]:
            - generic [ref=e80]:
              - heading "分配方案" [level=2] [ref=e82]
              - button "更多操作" [ref=e83] [cursor=pointer]
            - generic [ref=e89]:
              - heading "给这一天，一份合理的安排" [level=3] [ref=e93]
              - paragraph [ref=e94]: 设置工作、学习、休息与生活的目标分配，并与实际记录对照。
              - button "新建分配方案" [ref=e95] [cursor=pointer]
          - generic [ref=e96]:
            - heading "时间记录" [level=2] [ref=e99]
            - generic [ref=e100]:
              - heading "这一天，还没有时间记录" [level=3] [ref=e105]
              - paragraph [ref=e106]: 记录一次行动，时间与计划进展可以同时保存。
              - button "记录行动" [ref=e107] [cursor=pointer]
  - iframe [ref=e109]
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
  27 |   await expect(panel.getByRole('heading', { name: '每日回顾' })).toBeVisible()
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
> 49 |   await expect(panel.locator('.activity-row')).toHaveCount(3)
     |                                                ^ Error: expect(locator).toHaveCount(expected) failed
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
