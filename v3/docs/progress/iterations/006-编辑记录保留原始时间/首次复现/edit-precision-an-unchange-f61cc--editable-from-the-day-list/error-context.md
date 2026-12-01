# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: edit-precision.spec.ts >> an unchanged sub-minute interval remains editable from the day list
- Location: tests/browser/edit-precision.spec.ts:39:1

# Error details

```
Error: expect(locator).not.toBeVisible() failed

Locator:  getByRole('dialog')
Expected: not visible
Received: visible
Timeout:  10000ms

Call log:
  - Expect "not toBeVisible" getByRole('dialog') with timeout 10000ms
  - waiting for getByRole('dialog')
    24 × locator resolved to <div id="" tabindex="-1" role="dialog" data-state="open" class="dialog-content" data-dismissable-layer="" aria-labelledby="reka-dialog-title-v-6" aria-describedby="reka-dialog-description-v-7">…</div>
       - unexpected value "visible"

```

```yaml
- dialog "编辑 · 时间记录":
  - heading "编辑 · 时间记录" [level=2]
  - paragraph: 编辑 · 时间记录
  - button "关闭"
  - text: 名称
  - textbox "名称": 更正标题
  - text: 这次做了什么？
  - textbox "这次做了什么？"
  - text: 时间类别
  - combobox "时间类别"
  - text: 开始时间
  - textbox "开始时间": 2026-11-02T09:00
  - text: 结束时间
  - textbox "结束时间": 2026-11-02T09:00
  - paragraph: 本次实际用时 · 0 分钟
  - alert: 结束时间需要晚于开始时间。
  - button "取消"
  - button "保存"
```

# Test source

```ts
  1  | import { expect, test, type Page } from '@playwright/test'
  2  | import { readFile } from 'node:fs/promises'
  3  | import JSZip from 'jszip'
  4  | import { emptyWorkspace } from '../../src/domain/initial'
  5  | import type { Workspace } from '../../src/domain/models'
  6  | 
  7  | const start = '2026-11-01T06:15:18.400Z', end = '2026-11-01T06:45:47.625Z'
  8  | async function restore(page: Page) {
  9  |   const state = emptyWorkspace('3.2.6', end, 'America/New_York')
  10 |   state.records.push({ id: 'fold', title: '复查夜间工作', note: '', categoryId: 'work', startAt: start, endAt: end, source: 'archive', timing: 'actual' },
  11 |     { id: 'short', title: '半分钟', note: '', categoryId: 'work', startAt: '2026-11-02T14:00:05.123Z', endAt: '2026-11-02T14:00:35.456Z', source: 'archive', timing: 'actual' })
  12 |   await page.goto('/#/more/settings')
  13 |   await page.getByLabel('导入存档').setInputFiles({ name: 'precision.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  14 |   const dialog = page.getByRole('dialog')
  15 |   await dialog.getByRole('button', { name: '确认替换并导入' }).click()
  16 |   await expect(dialog).not.toBeVisible()
  17 | }
  18 | async function exported(page: Page, id: string) {
  19 |   await page.goto('/#/more/settings')
  20 |   const download = page.waitForEvent('download')
  21 |   await page.getByRole('button', { name: '导出存档' }).click()
  22 |   const path = await (await download).path()
  23 |   const zip = await JSZip.loadAsync(await readFile(path!))
  24 |   const state: Workspace = JSON.parse(await zip.file('payload/workspace.json')!.async('string'))
  25 |   return state.records.find(item => item.id === id)
  26 | }
  27 | 
  28 | test('editing just the note on a repeated wall time preserves both exact archive instants', async ({ page }) => {
  29 |   await restore(page)
  30 |   await page.goto('/#/time/records/fold')
  31 |   await page.getByRole('button', { name: '编辑', exact: true }).click()
  32 |   const dialog = page.getByRole('dialog')
  33 |   await dialog.getByLabel('这次做了什么？').fill('仅修改备注')
  34 |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  35 |   await expect(dialog).not.toBeVisible()
  36 |   expect(await exported(page, 'fold')).toMatchObject({ startAt: start, endAt: end, note: '仅修改备注' })
  37 | })
  38 | 
  39 | test('an unchanged sub-minute interval remains editable from the day list', async ({ page }) => {
  40 |   await restore(page)
  41 |   await page.goto('/#/time?date=2026-11-02')
  42 |   await page.locator('.compact-record').getByRole('button', { name: '更多操作' }).click()
  43 |   await page.getByRole('menuitem', { name: '编辑', exact: true }).click()
  44 |   const dialog = page.getByRole('dialog')
  45 |   await dialog.getByLabel('名称', { exact: true }).fill('更正标题')
  46 |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
> 47 |   await expect(dialog).not.toBeVisible()
     |                            ^ Error: expect(locator).not.toBeVisible() failed
  48 |   expect(await exported(page, 'short')).toMatchObject({ title: '更正标题', startAt: '2026-11-02T14:00:05.123Z', endAt: '2026-11-02T14:00:35.456Z' })
  49 | })
  50 | 
  51 | test('adjusting one endpoint in the second 01:00 keeps its occurrence and the other endpoint', async ({ page }) => {
  52 |   await restore(page)
  53 |   await page.goto('/#/time/records/fold')
  54 |   await page.getByRole('button', { name: '编辑', exact: true }).click()
  55 |   const dialog = page.getByRole('dialog')
  56 |   await dialog.getByLabel('结束时间').fill('2026-11-01T01:50')
  57 |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  58 |   await expect(dialog).not.toBeVisible()
  59 |   expect(await exported(page, 'fold')).toMatchObject({ startAt: start, endAt: '2026-11-01T06:50:00.000Z' })
  60 | })
  61 | 
  62 | 
```