import { expect, test } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'
import { exportForTest, restoreForTest } from '../helpers/workspace-archive'

function officeWeek() {
  const state = emptyWorkspace('3.2.6', '2026-04-08T01:00:00Z', 'Asia/Shanghai')
  state.timePlanning = {
    plans: [{ id: 'office', name: '办公室日', mode: 'partition', backgroundCategoryId: 'rest',
      items: [{ categoryId: 'work', minutes: 481 }, { categoryId: 'life', minutes: 59.5 }, { categoryId: 'rest', minutes: 0 }] }],
    rules: [{ id: 'weekdays', kind: 'week', value: '1-5', planId: 'office' }, { id: 'fallback', kind: 'default', value: '', planId: 'office' }],
    overrides: { '2026-04-09': 'office' },
  }
  return state
}

test('derives a working-at-home allocation without reassigning the office schedule', async ({ page }, info) => {
  const state = officeWeek(), planning = state.timePlanning!
  await restoreForTest(page, state)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/more')
  await page.getByRole('link', { name: /分配方案管理/ }).click()
  const copy = page.getByRole('button', { name: '复制分配方案: 办公室日', exact: true })
  await expect(copy).toBeVisible()
  await copy.focus()
  await copy.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByLabel('名称', { exact: true })).toHaveValue('办公室日（副本）')
  await expect(dialog.getByRole('combobox', { name: '背景类别', exact: true })).toHaveValue('rest')
  await expect(dialog.getByRole('spinbutton')).toHaveCount(3)
  await expect(dialog.getByLabel('设为其他日期的默认方案')).not.toBeChecked()
  await expect(dialog.getByLabel('同时将此方案指定给当前日期')).not.toBeChecked()
  await dialog.getByLabel('名称', { exact: true }).fill('居家日')
  const unit = dialog.getByRole('combobox', { name: '目标用时单位', exact: true })
  await expect(unit).toHaveValue('minutes')
  await expect(dialog.getByLabel('工作 目标分钟数')).toHaveValue('481')
  await unit.selectOption('hours')
  await dialog.getByLabel('生活 目标小时数').fill('1.2')
  await unit.selectOption('minutes')
  await expect(dialog.getByLabel('生活 目标分钟数')).toHaveValue('72')
  await dialog.screenshot({ path: info.outputPath('copy-working-day.png') })
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  await expect(dialog).toBeHidden()
  await page.reload()
  await expect(page.locator('.row-title').filter({ hasText: '居家日' })).toHaveCount(1)
  const saved = await exportForTest(page)
  expect(saved.timePlanning!.plans).toHaveLength(2)
  expect(saved.timePlanning!.plans[0]).toEqual(planning.plans[0])
  const variant = saved.timePlanning!.plans[1]!
  expect(variant.id).not.toBe('office')
  expect(variant).toEqual({ ...planning.plans[0], id: variant.id, name: '居家日',
    items: [{ categoryId: 'work', minutes: 481 }, { categoryId: 'life', minutes: 72 }, { categoryId: 'rest', minutes: 0 }] })
  expect(saved.timePlanning!.rules).toEqual(planning.rules)
  expect(saved.timePlanning!.overrides).toEqual(planning.overrides)
  expect(saved.records).toEqual([])
})

test('renames an archived plan with precise minute targets without changing its stored amounts', async ({ page }) => {
  const state = officeWeek()
  await restoreForTest(page, state)
  await page.goto('/#/more/time-plans')
  await page.getByRole('button', { name: '编辑: 办公室日' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('名称', { exact: true }).fill('办公室常规日')
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  await expect(dialog).toBeHidden()
  const saved = await exportForTest(page)
  expect(saved.timePlanning).toEqual({ ...state.timePlanning, plans: [{ ...state.timePlanning!.plans[0], name: '办公室常规日' }] })
})
