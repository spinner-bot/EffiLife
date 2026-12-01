# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: capture-precision.spec.ts >> a typed 45-minute duration across the fallback stays 45 minutes in the saved record
- Location: tests/browser/capture-precision.spec.ts:11:1

# Error details

```
Error: expect(locator).toHaveValue(expected) failed

Locator:  getByRole('dialog').getByRole('spinbutton', { name: /用时/ })
Expected: "45"
Received: "105"
Timeout:  10000ms

Call log:
  - Expect "toHaveValue" getByRole('dialog').getByRole('spinbutton', { name: /用时/ }) with timeout 10000ms
  - waiting for getByRole('dialog').getByRole('spinbutton', { name: /用时/ })
    24 × locator resolved to <input min="1" step="1" required="" value="105" class="input" type="number"/>
       - unexpected value "105"

```

```yaml
- spinbutton "本次实际用时 · 分钟": "105"
```

# Test source

```ts
  1  | import { expect, test, type Page } from '@playwright/test'
  2  | import { emptyWorkspace } from '../../src/domain/initial'
  3  | import { restoreForTest, exportForTest } from '../helpers/workspace-archive'
  4  |
  5  | async function recorder(page: Page) {
  6  |   await page.goto('/#/')
  7  |   await page.locator('.app-topbar').getByRole('button', { name: '记录行动' }).click()
  8  |   return page.getByRole('dialog')
  9  | }
  10 |
  11 | test('a typed 45-minute duration across the fallback stays 45 minutes in the saved record', async ({ page }) => {
  12 |   const now = '2026-11-01T07:15:00.000Z'
  13 |   await page.clock.setFixedTime(new Date(now))
  14 |   await restoreForTest(page, emptyWorkspace('3.2.6', now, 'America/New_York'))
  15 |   const form = await recorder(page)
  16 |   await form.getByLabel('名称', { exact: true }).fill('夜间读书')
  17 |   const minutes = form.getByRole('spinbutton', { name: /用时/ })
  18 |   await minutes.fill('45')
  19 |   await expect(form.getByLabel('开始时间', { exact: true })).toHaveValue('2026-11-01T01:30')
> 20 |   await expect(minutes).toHaveValue('45')
     |                         ^ Error: expect(locator).toHaveValue(expected) failed
  21 |   await form.getByRole('button', { name: '保存', exact: true }).click()
  22 |   await expect(form).not.toBeVisible()
  23 |   expect((await exportForTest(page)).records).toMatchObject([{ startAt: '2026-11-01T06:30:00.000Z', endAt: now, timing: 'actual' }])
  24 | })
  25 |
  26 | test('a progress-only log uses the present occurrence of a repeated hour and adds no time record', async ({ page }) => {
  27 |   const now = '2026-11-01T06:18:00.000Z'
  28 |   await page.clock.setFixedTime(new Date(now))
  29 |   const workspace = emptyWorkspace('3.2.6', now, 'America/New_York')
  30 |   workspace.plans.push({ id: 'read', title: '计划', description: '', categoryId: 'study', createdAt: now, updatedAt: now, nodes: [], logs: [] })
  31 |   await restoreForTest(page, workspace)
  32 |   const form = await recorder(page)
  33 |   await form.getByRole('combobox', { name: '关联事项' }).selectOption('plan:read')
  34 |   await form.getByLabel('这次做了什么？').fill('初步核对资料')
  35 |   await form.getByLabel('同时记录实际用时').uncheck()
  36 |   await form.getByRole('button', { name: '保存', exact: true }).click()
  37 |   await expect(form).not.toBeVisible()
  38 |   const saved = await exportForTest(page)
  39 |   expect(saved.plans[0]?.logs[0]).toMatchObject({ occurredAt: now, kind: 'progress', recordIds: [] })
  40 |   expect(saved.records).toHaveLength(0)
  41 | })
  42 |
  43 | test('confirming an exact observation preserves the 22.375 seconds and records it once', async ({ page }, info) => {
  44 |   const now = '2026-12-02T08:01:00.000Z', observed = '2026-12-02T08:00:37.625Z'
  45 |   await page.clock.setFixedTime(new Date(now))
  46 |   const workspace = emptyWorkspace('3.2.6', now, 'UTC')
  47 |   workspace.records.push({ id: 'past', categoryId: 'life', title: '上一件事', note: '', source: 'archive', timing: 'actual',
  48 |     startAt: '2026-12-02T07:45:00.000Z', endAt: observed })
  49 |   await restoreForTest(page, workspace)
  50 |   const form = await recorder(page)
  51 |   await form.getByLabel('名称', { exact: true }).fill('接续事项')
  52 |   await form.getByRole('button', { name: '将参考区间填入表单' }).click()
  53 |   await form.getByRole('button', { name: '保存', exact: true }).click()
  54 |   await expect(form).not.toBeVisible()
  55 |   const saved = await exportForTest(page)
  56 |   expect(saved.records).toHaveLength(2)
  57 |   expect(saved.records[1]).toMatchObject({ startAt: observed, endAt: now, timing: 'confirmed-reference' })
  58 |   await page.goto('/#/time/records/' + saved.records[1]!.id)
  59 |   await expect(page.locator('.detail-grid')).toContainText('22.375 秒')
  60 |   await page.screenshot({ path: info.outputPath('confirmed-exact-reference.png') })
  61 | })
  62 |
```