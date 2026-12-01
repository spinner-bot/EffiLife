# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: time-history.spec.ts >> both recording entries use the viewed day with no invented start time
- Location: tests/browser/time-history.spec.ts:24:1

# Error details

```
Error: expect(locator).toHaveValue(expected) failed

Locator: getByRole('dialog').getByLabel('结束时间')
Expected pattern: /^2024-02-29T/
Received string:  "2026-12-02T01:10"
Timeout: 10000ms

Call log:
  - Expect "toHaveValue" getByRole('dialog').getByLabel('结束时间') with timeout 10000ms
  - waiting for getByRole('dialog').getByLabel('结束时间')
    24 × locator resolved to <input required="" class="input" type="datetime-local"/>
       - unexpected value "2026-12-02T01:10"

```

```yaml
- textbox "结束时间": 2026-12-02T01:10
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
  9  |   await expect(page).toHaveURL(/date=2024-02-29$/)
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
> 29 |     await expect(dialog.getByLabel('结束时间')).toHaveValue(/^2024-02-29T/)
     |                                             ^ Error: expect(locator).toHaveValue(expected) failed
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