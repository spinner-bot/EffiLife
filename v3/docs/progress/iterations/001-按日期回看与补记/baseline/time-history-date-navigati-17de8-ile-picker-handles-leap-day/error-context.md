# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: time-history.spec.ts >> date navigation survives refresh and the mobile picker handles leap day
- Location: tests/browser/time-history.spec.ts:3:1

# Error details

```
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /date=2024-02-29$/
Received string:  "http://127.0.0.1:3420/#/time"
Timeout: 10000ms

Call log:
  - Expect "toHaveURL" with timeout 10000ms
    24 × locator resolved to <html dir="ltr" lang="zh-CN" data-active-theme="1" data-surface-effect="solid">…</html>
       - unexpected value "http://127.0.0.1:3420/#/time"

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
  - button "记录行动"
- main:
  - heading "看清时间，也照顾生活。" [level=1]
  - paragraph: 按日期回看实际投入，理解每天的分配。
  - text: 日期
  - textbox "日期": 2024-02-29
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
  1  | import { expect, test } from '@playwright/test'
  2  | 
  3  | test('date navigation survives refresh and the mobile picker handles leap day', async ({ page }, info) => {
  4  |   await page.setViewportSize({ width: 390, height: 844 })
  5  |   await page.goto('/#/time')
  6  |   const date = page.getByLabel('日期', { exact: true })
  7  |   const today = await date.inputValue()
  8  |   await date.fill('2024-02-29')
> 9  |   await expect(page).toHaveURL(/date=2024-02-29$/)
     |                      ^ Error: expect(page).toHaveURL(expected) failed
  10 |   await page.reload()
  11 |   await expect(date).toHaveValue('2024-02-29')
  12 |   await page.getByRole('button', { name: '下一天' }).click()
  13 |   await expect(date).toHaveValue('2024-03-01')
  14 |   await page.getByRole('button', { name: '上一天' }).click()
  15 |   await expect(date).toHaveValue('2024-02-29')
  16 |   await page.screenshot({ path: info.outputPath('mobile-history.png') })
  17 |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  18 |   await page.getByRole('button', { name: '今天', exact: true }).click()
  19 |   await expect(date).toHaveValue(today)
  20 |   await page.goto('/#/time?date=2024-02-31')
  21 |   await expect(date).toHaveValue(today)
  22 | })
  23 | 
  24 | test('both recording entries use the viewed day with no invented start time', async ({ page }) => {
  25 |   await page.goto('/#/time?date=2024-02-29')
  26 |   for (const entry of [page.locator('.app-topbar'), page.locator('.empty-state').last()]) {
  27 |     await entry.getByRole('button', { name: '记录行动' }).click()
  28 |     const dialog = page.getByRole('dialog')
  29 |     await expect(dialog.getByLabel('结束时间')).toHaveValue(/^2024-02-29T/)
  30 |     await expect(dialog.getByLabel('开始时间')).toHaveValue('')
  31 |     await dialog.getByRole('button', { name: '取消' }).click()
  32 |   }
  33 | })
  34 | 
  35 | test('an overnight record keeps its source day across every entry, reload and deletion', async ({ page }, info) => {
  36 |   await page.goto('/#/time?date=2024-03-01')
  37 |   await page.locator('.app-topbar').getByRole('button', { name: '记录行动' }).click()
  38 |   const dialog = page.getByRole('dialog')
  39 |   await dialog.getByLabel('名称', { exact: true }).fill('夜间阅读')
  40 |   await dialog.getByLabel('开始时间').fill('2024-02-29T23:45')
  41 |   await dialog.getByLabel('结束时间').fill('2024-03-01T00:15')
  42 |   await dialog.getByRole('button', { name: '保存' }).click()
  43 |   const heading = page.getByRole('heading', { name: '夜间阅读' })
  44 |   const row = page.locator('.compact-record')
  45 |   for (const link of [page.locator('.record-legend-link'), row.locator('.compact-record-link')]) {
  46 |     await link.click()
  47 |     await expect(heading).toBeVisible()
  48 |     await page.reload()
  49 |     await expect(page.locator('.detail-grid')).toContainText('3月1日')
  50 |     await page.getByRole('link', { name: '返回', exact: true }).click()
  51 |     await expect(page).toHaveURL(/date=2024-03-01$/)
  52 |   }
  53 |   await row.getByRole('button', { name: '更多操作' }).click()
  54 |   await page.getByRole('menuitem', { name: '查看详情' }).click()
  55 |   await expect(heading).toBeVisible()
  56 |   await page.screenshot({ path: info.outputPath('overnight-detail.png') })
  57 |   const direct = page.url().split('?')[0]!
  58 |   await page.goto(direct)
  59 |   await expect(page.getByRole('link', { name: '返回', exact: true })).toHaveAttribute('href', /date=2024-02-29$/)
  60 |   await page.goto('/#/time?date=2024-03-01')
  61 |   await row.locator('.compact-record-link').click()
  62 |   await page.getByRole('button', { name: '删除', exact: true }).click()
  63 |   await page.getByRole('dialog').getByRole('button', { name: '确认' }).click()
  64 |   await expect(page).toHaveURL(/date=2024-03-01$/)
  65 |   await expect(row).toHaveCount(0)
  66 | })
  67 | 
```