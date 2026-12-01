# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: import-checkpoint.spec.ts >> exports and restores the pre-import workspace after edits, cancellation, a reload and a rolling restore
- Location: tests/browser/import-checkpoint.spec.ts:24:1

# Error details

```
Error: expect(locator).toBeFocused() failed

Locator:  getByRole('button', { name: '导入前的工作区', exact: true })
Expected: focused
Received: inactive
Timeout:  10000ms

Call log:
  - Expect "toBeFocused" getByRole('button', { name: '导入前的工作区', exact: true }) with timeout 10000ms
  - waiting for getByRole('button', { name: '导入前的工作区', exact: true })
    24 × locator resolved to <button type="button" data-v-0e20f466="" class="button ghost">…</button>
       - unexpected value "inactive"

```

```yaml
- button "导入前的工作区"
```

# Test source

```ts
  1   | import { expect, test, type Page } from '@playwright/test'
  2   | import { readFile } from 'node:fs/promises'
  3   | import JSZip from 'jszip'
  4   | import { emptyWorkspace } from '../../src/domain/initial'
  5   | import { exportForTest, restoreForTest } from '../helpers/workspace-archive'
  6   |
  7   | const at = '2026-12-02T04:00:00Z'
  8   | function original() {
  9   |   const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  10  |   state.plans.push({ id: 'receipts', title: '整理家庭账目', categoryId: 'life', description: '', createdAt: at, updatedAt: at,
  11  |     nodes: [{ id: 'claims', parentId: null, kind: 'task', title: '核对收据', description: '', order: 0, estimatedMinutes: 0 }],
  12  |     logs: [{ id: 'note', taskId: 'claims', occurredAt: at, kind: 'progress', content: '找到两张本地收据', recordIds: [] }] })
  13  |   state.checkIns = [{ kind: 'plan', targetId: 'receipts', daysPerWeek: 2 }]
  14  |   return state
  15  | }
  16  | async function addTodo(page: Page, title: string) {
  17  |   await page.goto('/#/todos')
  18  |   await page.locator('.quick-capture input').fill(title)
  19  |   await page.locator('.quick-capture button').click()
  20  |   await expect(page.locator('[data-todo-id]').filter({ hasText: title })).toBeVisible()
  21  | }
  22  | const opener = (page: Page) => page.getByRole('button', { name: '导入前的工作区', exact: true })
  23  |
  24  | test('exports and restores the pre-import workspace after edits, cancellation, a reload and a rolling restore', async ({ page }, info) => {
  25  |   await restoreForTest(page, original())
  26  |   const before = await exportForTest(page)
  27  |   await restoreForTest(page, emptyWorkspace('3.2.6', at, 'Asia/Shanghai'))
  28  |   await addTodo(page, '新电脑里的书单')
  29  |   await page.goto('/#/more/settings')
  30  |   await page.getByLabel('导入存档', { exact: true }).setInputFiles({ name: 'cancelled.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(original())) })
  31  |   await page.getByRole('dialog').getByRole('button', { name: '取消', exact: true }).click()
  32  |   await page.reload()
  33  |   await page.setViewportSize({ width: 390, height: 844 })
  34  |   await opener(page).focus()
  35  |   await opener(page).press('Enter')
  36  |   const dialog = page.getByRole('dialog', { name: '导入前的工作区' })
  37  |   await expect(dialog.getByRole('row', { name: '执行日志 0 1' })).toBeVisible()
  38  |   await expect(dialog.getByRole('row', { name: '待办 1 0' })).toBeVisible()
  39  |   await expect(dialog.getByRole('row', { name: '习惯打卡 0 1' })).toBeVisible()
  40  |   await expect(dialog).toContainText('整理家庭账目')
  41  |   await dialog.screenshot({ path: info.outputPath('compare-copy.png') })
  42  |   const download = page.waitForEvent('download')
  43  |   await dialog.getByRole('button', { name: '导出这份副本' }).click()
  44  |   const file = await download
  45  |   expect(file.suggestedFilename()).toMatch(/^EffiLife-before-import-/)
  46  |   const zip = await JSZip.loadAsync(await readFile((await file.path())!))
  47  |   expect(JSON.parse(await zip.file('payload/workspace.json')!.async('string'))).toEqual(before)
  48  |   await dialog.getByRole('button', { name: '取消' }).click()
> 49  |   await expect(opener(page)).toBeFocused()
      |                              ^ Error: expect(locator).toBeFocused() failed
  50  |   const working = await exportForTest(page)
  51  |   expect(working.todos.map(t => t.title)).toEqual(['新电脑里的书单'])
  52  |   await opener(page).click()
  53  |   await dialog.getByRole('button', { name: '恢复这份副本' }).click()
  54  |   await expect(dialog).toBeHidden()
  55  |   const restored = await exportForTest(page)
  56  |   expect({ ...restored, revision: before.revision }).toEqual(before)
  57  |   expect(restored.revision).toBeGreaterThan(working.revision)
  58  |   await page.getByRole('button', { name: '恢复上一份有效备份' }).click()
  59  |   await page.getByRole('dialog').getByRole('button', { name: '确认', exact: true }).click()
  60  |   await expect(page.getByRole('dialog')).toBeHidden()
  61  |   expect((await exportForTest(page)).todos.map(t => t.title)).toEqual(['新电脑里的书单'])
  62  |   await opener(page).click()
  63  |   await expect(dialog).toContainText('整理家庭账目')
  64  | })
  65  |
  66  | test('requires a fresh comparison when another window edits or replaces the workspace', async ({ page, context }) => {
  67  |   await restoreForTest(page, original())
  68  |   await restoreForTest(page, emptyWorkspace('3.2.6', at, 'Asia/Shanghai'))
  69  |   await opener(page).click()
  70  |   const dialog = page.getByRole('dialog')
  71  |   const other = await context.newPage()
  72  |   await addTodo(other, '另一窗口刚记的事')
  73  |   await expect(dialog.getByRole('alert')).toContainText('重新核对')
  74  |   await expect(dialog.getByRole('button', { name: '恢复这份副本' })).toHaveCount(0)
  75  |   await dialog.getByRole('button', { name: '重新核对' }).click()
  76  |   await expect(dialog.getByRole('row', { name: '待办 1 0' })).toBeVisible()
  77  |   await restoreForTest(other, original())
  78  |   await dialog.getByRole('button', { name: '重新核对' }).click()
  79  |   await expect(dialog).toContainText('另一窗口刚记的事')
  80  |   await expect(dialog.getByRole('row', { name: '待办 0 1' })).toBeVisible()
  81  |   await dialog.getByRole('button', { name: '恢复这份副本' }).click()
  82  |   await expect(dialog).toBeHidden()
  83  |   expect((await exportForTest(page)).todos.map(t => t.title)).toEqual(['另一窗口刚记的事'])
  84  |   await other.close()
  85  | })
  86  |
  87  | test('can inspect and restore a local pre-import copy from the startup recovery screen', async ({ page }) => {
  88  |   await page.goto('/#/more/settings')
  89  |   await expect(page.getByRole('button', { name: '导出存档' })).toBeVisible()
  90  |   await expect(opener(page)).toHaveCount(0)
  91  |   await restoreForTest(page, original())
  92  |   await restoreForTest(page, emptyWorkspace('3.2.6', at, 'Asia/Shanghai'))
  93  |   await page.evaluate(() => new Promise<void>((resolve, reject) => {
  94  |     const open = indexedDB.open('effilife-v3')
  95  |     open.onsuccess = () => {
  96  |       const tx = open.result.transaction('snapshots', 'readwrite')
  97  |       tx.objectStore('snapshots').put({ damaged: true }, 'workspace')
  98  |       tx.oncomplete = () => { open.result.close(); resolve() }; tx.onerror = () => reject(tx.error)
  99  |     }
  100 |   }))
  101 |   await page.reload()
  102 |   await opener(page).click()
  103 |   const dialog = page.getByRole('dialog')
  104 |   await expect(dialog).toContainText('当前工作区无法读取')
  105 |   await expect(dialog.getByRole('row', { name: '执行日志 — 1' })).toBeVisible()
  106 |   await dialog.getByRole('button', { name: '恢复这份副本' }).click()
  107 |   await expect(dialog).toBeHidden()
  108 |   const saved = await exportForTest(page)
  109 |   expect(saved.plans[0]?.logs[0]?.content).toBe('找到两张本地收据')
  110 |   expect(saved.records).toHaveLength(0)
  111 | })
  112 |
```
