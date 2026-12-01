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

test('saves a numbered allocation copy for the chosen day only when explicitly assigned', async ({ page }) => {
  const state = officeWeek(), planning = state.timePlanning!
  const ordinary = { id: 'weekend', mode: 'allocation' as const, name: '周末', items: [{ categoryId: 'life', minutes: 90 }] }
  planning.plans.push(ordinary, { ...ordinary, id: 'old-copy', name: '周末（副本）' })
  await page.clock.setFixedTime(new Date('2026-04-10T04:00:00Z'))
  await restoreForTest(page, state)
  await page.goto('/#/more/time-plans')
  await page.getByRole('button', { name: '复制分配方案: 周末', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByLabel('名称', { exact: true })).toHaveValue('周末（副本） (2)')
  await expect(dialog.getByRole('combobox', { name: '背景类别', exact: true })).toHaveCount(0)
  await expect(dialog.getByLabel('生活 目标小时数')).toHaveValue('1.5')
  await dialog.getByLabel('同时将此方案指定给当前日期').check()
  await dialog.getByRole('button', { name: '保存' }).click()
  await expect(dialog).toBeHidden()
  await page.goto('/#/time?date=2026-04-10')
  await expect(page.getByRole('heading', { name: '周末（副本） (2)', exact: true })).toBeVisible()
  const saved = (await exportForTest(page)).timePlanning!
  const copy = saved.plans.at(-1)!
  expect(copy).toEqual({ ...ordinary, id: copy.id, name: '周末（副本） (2)' })
  expect(copy.id).not.toBe(ordinary.id)
  expect(saved.rules).toEqual(planning.rules)
  expect(saved.overrides).toEqual({ ...planning.overrides, '2026-04-10': copy.id })
})

test('changing units preserves a blank input and cancelling a modified copy discards the entire draft', async ({ page }) => {
  const state = officeWeek()
  await restoreForTest(page, state)
  await page.goto('/#/more/time-plans')
  const copy = page.getByRole('button', { name: '复制分配方案: 办公室日', exact: true })
  await copy.focus()
  await copy.press('Enter')
  const dialog = page.getByRole('dialog', { name: '复制分配方案' })
  const unit = dialog.getByRole('combobox', { name: '目标用时单位' })
  await unit.selectOption('hours')
  await dialog.getByRole('button', { name: '取消' }).click()
  await expect(dialog).toBeHidden()
  await expect(copy).toBeFocused()
  await copy.press('Enter')
  await dialog.getByLabel('工作 目标分钟数').fill('')
  await unit.selectOption('hours')
  await expect(dialog.getByLabel('工作 目标小时数')).toHaveValue('')
  await dialog.getByRole('button', { name: '保存' }).click()
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: '取消' }).click()
  await page.getByRole('button', { name: '确认', exact: true }).click()
  await expect(dialog).toBeHidden()
  const saved = await exportForTest(page)
  expect(saved.timePlanning).toEqual(state.timePlanning)
})

test('reaches a localized copy of a long named allocation from the keyboard on a small screen', async ({ page }, info) => {
  const state = officeWeek()
  state.preferences.locale = 'en-US'
  const original = state.timePlanning!.plans[0]!
  original.name = 'Library and studio – alternating workday'
  await restoreForTest(page, state)
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/#/more/time-plans')
  const copy = page.getByRole('button', { name: 'Duplicate allocation: ' + original.name })
  await copy.focus()
  const row = copy.locator('..')
  expect(await row.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true)
  await row.screenshot({ path: info.outputPath('allocation-actions-phone.png') })
  await copy.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Duplicate allocation' })
  await expect(dialog.locator('input.input').first()).toBeFocused()
  await expect(dialog.locator('input.input').first()).toHaveValue('Copy of ' + original.name)
  await expect(dialog.getByRole('combobox', { name: 'Target duration unit' })).toHaveValue('minutes')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(copy).toBeFocused()
})

test('saves distinct suggested names when two open copies are submitted together', async ({ page, context }) => {
  const state = officeWeek()
  await restoreForTest(page, state)
  const second = await context.newPage()
  for (const window of [page, second]) {
    await window.goto('/#/more/time-plans')
    await window.getByRole('button', { name: '复制分配方案: 办公室日', exact: true }).click()
    await expect(window.getByLabel('名称', { exact: true })).toHaveValue('办公室日（副本）')
  }
  await Promise.all([page, second].map(window => window.getByRole('dialog').getByRole('button', { name: '保存' }).click()))
  for (const window of [page, second]) await expect(window.getByRole('dialog')).toBeHidden()
  const planning = (await exportForTest(page)).timePlanning!
  expect(new Set(planning.plans.map(plan => plan.name)).size).toBe(3)
  expect(new Set(planning.plans.map(plan => plan.id)).size).toBe(3)
  expect(planning.rules).toEqual(state.timePlanning!.rules)
  expect(planning.overrides).toEqual(state.timePlanning!.overrides)
})
