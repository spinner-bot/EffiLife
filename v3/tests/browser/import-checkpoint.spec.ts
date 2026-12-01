import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import JSZip from 'jszip'
import { emptyWorkspace } from '../../src/domain/initial'
import { exportForTest, restoreForTest } from '../helpers/workspace-archive'

const at = '2026-12-02T04:00:00Z'
function original() {
  const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  state.plans.push({ id: 'receipts', title: '整理家庭账目', categoryId: 'life', description: '', createdAt: at, updatedAt: at,
    nodes: [{ id: 'claims', parentId: null, kind: 'task', title: '核对收据', description: '', order: 0, estimatedMinutes: 0 }],
    logs: [{ id: 'note', taskId: 'claims', occurredAt: at, kind: 'progress', content: '找到两张本地收据', recordIds: [] }] })
  state.checkIns = [{ kind: 'plan', targetId: 'receipts', daysPerWeek: 2 }]
  return state
}
async function addTodo(page: Page, title: string) {
  await page.goto('/#/todos')
  await page.locator('.quick-capture input').fill(title)
  await page.locator('.quick-capture button').click()
  await expect(page.locator('[data-todo-id]').filter({ hasText: title })).toBeVisible()
}
const opener = (page: Page) => page.getByRole('button', { name: '导入前的工作区', exact: true })

test('exports and restores the pre-import workspace after edits, cancellation, a reload and a rolling restore', async ({ page }, info) => {
  await restoreForTest(page, original())
  const before = await exportForTest(page)
  await restoreForTest(page, emptyWorkspace('3.2.6', at, 'Asia/Shanghai'))
  await addTodo(page, '新电脑里的书单')
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档', { exact: true }).setInputFiles({ name: 'cancelled.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(original())) })
  await page.getByRole('dialog').getByRole('button', { name: '取消', exact: true }).click()
  await page.reload()
  await page.setViewportSize({ width: 390, height: 844 })
  await opener(page).focus()
  await opener(page).press('Enter')
  const dialog = page.getByRole('dialog', { name: '导入前的工作区' })
  await expect(dialog.getByRole('row', { name: '执行日志 0 1' })).toBeVisible()
  await expect(dialog.getByRole('row', { name: '待办 1 0' })).toBeVisible()
  await expect(dialog.getByRole('row', { name: '习惯打卡 0 1' })).toBeVisible()
  await expect(dialog).toContainText('整理家庭账目')
  await dialog.screenshot({ path: info.outputPath('compare-copy.png') })
  const download = page.waitForEvent('download')
  await dialog.getByRole('button', { name: '导出这份副本' }).click()
  const file = await download
  expect(file.suggestedFilename()).toMatch(/^EffiLife-before-import-/)
  const zip = await JSZip.loadAsync(await readFile((await file.path())!))
  expect(JSON.parse(await zip.file('payload/workspace.json')!.async('string'))).toEqual(before)
  await dialog.getByRole('button', { name: '取消' }).click()
  await expect(opener(page)).toBeFocused()
  const working = await exportForTest(page)
  expect(working.todos.map(t => t.title)).toEqual(['新电脑里的书单'])
  await opener(page).click()
  await dialog.getByRole('button', { name: '恢复这份副本' }).click()
  await expect(dialog).toBeHidden()
  const restored = await exportForTest(page)
  expect({ ...restored, revision: before.revision }).toEqual(before)
  expect(restored.revision).toBeGreaterThan(working.revision)
  await page.getByRole('button', { name: '恢复上一份有效备份' }).click()
  await page.getByRole('dialog').getByRole('button', { name: '确认', exact: true }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  expect((await exportForTest(page)).todos.map(t => t.title)).toEqual(['新电脑里的书单'])
  await opener(page).click()
  await expect(dialog).toContainText('整理家庭账目')
})

test('requires a fresh comparison when another window edits or replaces the workspace', async ({ page, context }) => {
  await restoreForTest(page, original())
  await restoreForTest(page, emptyWorkspace('3.2.6', at, 'Asia/Shanghai'))
  await opener(page).click()
  const dialog = page.getByRole('dialog')
  const other = await context.newPage()
  await addTodo(other, '另一窗口刚记的事')
  await expect(dialog.getByRole('alert')).toContainText('重新核对')
  await expect(dialog.getByRole('button', { name: '恢复这份副本' })).toHaveCount(0)
  await dialog.getByRole('button', { name: '重新核对' }).click()
  await expect(dialog.getByRole('row', { name: '待办 1 0' })).toBeVisible()
  await restoreForTest(other, original())
  await dialog.getByRole('button', { name: '重新核对' }).click()
  await expect(dialog).toContainText('另一窗口刚记的事')
  await expect(dialog.getByRole('row', { name: '待办 0 1' })).toBeVisible()
  await dialog.getByRole('button', { name: '恢复这份副本' }).click()
  await expect(dialog).toBeHidden()
  expect((await exportForTest(page)).todos.map(t => t.title)).toEqual(['另一窗口刚记的事'])
  await other.close()
})

test('keeps the English comparison and actions readable at narrow phone widths', async ({ page }, info) => {
  await restoreForTest(page, original())
  const other = emptyWorkspace('3.2.6', at, 'America/New_York')
  other.preferences.locale = 'en-US'
  await restoreForTest(page, other)
  await page.getByRole('button', { name: 'Workspace before import', exact: true }).click()
  const dialog = page.getByRole('dialog')
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 710 })
    const action = dialog.getByRole('button', { name: 'Export this copy', exact: true })
    await action.scrollIntoViewIfNeeded()
    const fits = await dialog.evaluate(el => {
      const actions = Array.from(el.querySelectorAll('.dialog-footer button'))
      return el.scrollWidth <= el.clientWidth + 1 && actions.every(node => {
        const text = document.createRange()
        text.selectNodeContents(node)
        return text.getClientRects().length === 1 && node.scrollWidth <= node.clientWidth + 1
      })
    })
    expect(fits).toBe(true)
  }
  await dialog.screenshot({ path: info.outputPath('english-phone.png') })
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await expect(page.getByRole('button', { name: 'Workspace before import', exact: true })).toBeFocused()
})

test('can inspect and restore a local pre-import copy when a stored null primary triggers startup recovery', async ({ page }) => {
  await page.goto('/#/more/settings')
  await expect(page.getByRole('button', { name: '导出存档' })).toBeVisible()
  await expect(opener(page)).toHaveCount(0)
  await restoreForTest(page, original())
  await restoreForTest(page, emptyWorkspace('3.2.6', at, 'Asia/Shanghai'))
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const open = indexedDB.open('effilife-v3')
    open.onsuccess = () => {
      const tx = open.result.transaction('snapshots', 'readwrite')
      tx.objectStore('snapshots').put(null, 'workspace')
      tx.oncomplete = () => { open.result.close(); resolve() }; tx.onerror = () => reject(tx.error)
    }
  }))
  await page.reload()
  await opener(page).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('当前工作区无法读取')
  await expect(dialog.getByRole('row', { name: '执行日志 — 1' })).toBeVisible()
  await dialog.getByRole('button', { name: '恢复这份副本' }).click()
  await expect(dialog).toBeHidden()
  const saved = await exportForTest(page)
  expect(saved.plans[0]?.logs[0]?.content).toBe('找到两张本地收据')
  expect(saved.records).toHaveLength(0)
})
