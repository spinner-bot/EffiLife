# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: allocation-copy.spec.ts >> derives a working-at-home allocation without reassigning the office schedule
- Location: tests/browser/allocation-copy.spec.ts:16:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('button', { name: '复制分配方案: 办公室日', exact: true })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('button', { name: '复制分配方案: 办公室日', exact: true }) with timeout 10000ms
  - waiting for getByRole('button', { name: '复制分配方案: 办公室日', exact: true })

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
    - /url: "#/more"
  - heading "分配方案管理" [level=1]
  - paragraph: 管理分配方案、背景时间与默认方案。
  - button "新建分配方案"
  - paragraph: 办公室日 背景方案（兜底）
  - paragraph: 切分制 · 剩余时间归入背景类别 · 9 小时 1 分钟
  - 'button "编辑: 办公室日"'
  - 'button "删除: 办公室日"'
- iframe
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test'
  2  | import { emptyWorkspace } from '../../src/domain/initial'
  3  | import { exportForTest, restoreForTest } from '../helpers/workspace-archive'
  4  | 
  5  | function officeWeek() {
  6  |   const state = emptyWorkspace('3.2.6', '2026-04-08T01:00:00Z', 'Asia/Shanghai')
  7  |   state.timePlanning = {
  8  |     plans: [{ id: 'office', name: '办公室日', mode: 'partition', backgroundCategoryId: 'rest',
  9  |       items: [{ categoryId: 'work', minutes: 481 }, { categoryId: 'life', minutes: 59.5 }, { categoryId: 'rest', minutes: 0 }] }],
  10 |     rules: [{ id: 'weekdays', kind: 'week', value: '1-5', planId: 'office' }, { id: 'fallback', kind: 'default', value: '', planId: 'office' }],
  11 |     overrides: { '2026-04-09': 'office' },
  12 |   }
  13 |   return state
  14 | }
  15 | 
  16 | test('derives a working-at-home allocation without reassigning the office schedule', async ({ page }, info) => {
  17 |   const state = officeWeek(), planning = state.timePlanning!
  18 |   await restoreForTest(page, state)
  19 |   await page.setViewportSize({ width: 390, height: 844 })
  20 |   await page.goto('/#/more')
  21 |   await page.getByRole('link', { name: /分配方案管理/ }).click()
  22 |   const copy = page.getByRole('button', { name: '复制分配方案: 办公室日', exact: true })
> 23 |   await expect(copy).toBeVisible()
     |                      ^ Error: expect(locator).toBeVisible() failed
  24 |   await copy.focus()
  25 |   await copy.press('Enter')
  26 |   const dialog = page.getByRole('dialog')
  27 |   await expect(dialog.getByLabel('名称', { exact: true })).toHaveValue('办公室日（副本）')
  28 |   await expect(dialog.getByLabel('背景类别')).toHaveValue('rest')
  29 |   await expect(dialog.getByRole('spinbutton')).toHaveCount(3)
  30 |   await expect(dialog.getByLabel('设为其他日期的默认方案')).not.toBeChecked()
  31 |   await expect(dialog.getByLabel('同时将此方案指定给当前日期')).not.toBeChecked()
  32 |   await dialog.getByLabel('名称', { exact: true }).fill('居家日')
  33 |   await dialog.getByLabel('生活 目标小时数').fill('1.2')
  34 |   await dialog.screenshot({ path: info.outputPath('copy-working-day.png') })
  35 |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  36 |   await expect(dialog).toBeHidden()
  37 |   await page.reload()
  38 |   await expect(page.locator('.row-title').filter({ hasText: '居家日' })).toHaveCount(1)
  39 |   const saved = await exportForTest(page)
  40 |   expect(saved.timePlanning!.plans).toHaveLength(2)
  41 |   expect(saved.timePlanning!.plans[0]).toEqual(planning.plans[0])
  42 |   const variant = saved.timePlanning!.plans[1]!
  43 |   expect(variant.id).not.toBe('office')
  44 |   expect(variant).toEqual({ ...planning.plans[0], id: variant.id, name: '居家日',
  45 |     items: [{ categoryId: 'work', minutes: 481 }, { categoryId: 'life', minutes: 72 }, { categoryId: 'rest', minutes: 0 }] })
  46 |   expect(saved.timePlanning!.rules).toEqual(planning.rules)
  47 |   expect(saved.timePlanning!.overrides).toEqual(planning.overrides)
  48 |   expect(saved.records).toEqual([])
  49 | })
  50 | 
  51 | test('renames an archived plan with precise minute targets without changing its stored amounts', async ({ page }) => {
  52 |   const state = officeWeek()
  53 |   await restoreForTest(page, state)
  54 |   await page.goto('/#/more/time-plans')
  55 |   await page.getByRole('button', { name: '编辑: 办公室日' }).click()
  56 |   const dialog = page.getByRole('dialog')
  57 |   await dialog.getByLabel('名称', { exact: true }).fill('办公室常规日')
  58 |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  59 |   await expect(dialog).toBeHidden()
  60 |   const saved = await exportForTest(page)
  61 |   expect(saved.timePlanning).toEqual({ ...state.timePlanning, plans: [{ ...state.timePlanning!.plans[0], name: '办公室常规日' }] })
  62 | })
  63 | 
```