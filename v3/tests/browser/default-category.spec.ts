import { expect, test } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'

test('a custom-only workspace supports quick capture and a shared default for new content', async ({ page }, info) => {
  const at = '2026-12-02T08:30:00.000Z'
  const workspace = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  workspace.categories = [
    { id: 'home', name: '家庭', color: '#377863', icon: 'book', difficulty: 3 },
    { id: 'practice', name: '练习', color: '#6756a8', icon: 'book', difficulty: 4 },
  ]
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'older.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(workspace)) })
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: '确认替换并导入' }).click()
  await expect(dialog).not.toBeVisible()
  await page.goto('/#/todos')
  async function capture(title: string) {
    await page.locator('.quick-capture input').fill(title)
    await page.locator('.quick-capture').getByRole('button', { name: '添加待办' }).click()
    return page.locator('.list-row').filter({ hasText: title })
  }
  await expect((await capture('取资料')).locator('.category-badge')).toHaveText('家庭')
  await page.goto('/#/more/categories')
  const choice = page.getByRole('combobox', { name: '新建内容的默认类别' })
  await expect(choice).toHaveValue('home')
  await choice.selectOption('practice')
  await expect(choice).toBeEnabled()
  await page.reload()
  await expect(choice).toHaveValue('practice')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.screenshot({ path: info.outputPath('default-category.png') })
  await page.goto('/#/todos')
  await expect((await capture('视唱练习')).locator('.category-badge')).toHaveText('练习')
  await expect(page.locator('.list-row').filter({ hasText: '取资料' }).locator('.category-badge')).toHaveText('家庭')
  await page.getByRole('button', { name: '添加待办', exact: true }).first().click()
  await expect(dialog.getByRole('combobox', { name: '时间类别', exact: true })).toHaveValue('practice')
  await dialog.getByRole('button', { name: '取消' }).click()
  await page.goto('/#/plans')
  await page.locator('.page-header').getByRole('button', { name: '新建计划', exact: true }).click()
  await expect(dialog.getByRole('combobox', { name: '背景时间类别' })).toHaveValue('practice')
  await dialog.getByRole('button', { name: '取消' }).click()
  await page.goto('/#/time')
  await page.locator('.app-topbar').getByRole('button', { name: '记录行动' }).click()
  await expect(dialog.getByRole('combobox', { name: '时间类别', exact: true })).toHaveValue('practice')
})

test('quick capture keeps the typed title while creating the first category', async ({ page }) => {
  const workspace = emptyWorkspace('3.2.6', undefined, 'UTC')
  workspace.categories = []
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'empty-catalog.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(workspace)) })
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: '确认替换并导入' }).click()
  await expect(dialog).not.toBeVisible()
  await page.goto('/#/todos')
  const quick = page.locator('.quick-capture')
  await quick.getByRole('textbox').fill('照看花草')
  await quick.getByRole('button', { name: '添加待办' }).click()
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: '取消' }).click()
  await expect(quick.getByRole('textbox')).toHaveValue('照看花草')
  await quick.getByRole('button', { name: '添加待办' }).click()
  await dialog.getByRole('textbox', { name: '名称', exact: true }).fill('园艺')
  await dialog.getByRole('button', { name: '保存' }).click()
  await expect(page.locator('.list-row').filter({ hasText: '照看花草' }).locator('.category-badge')).toHaveText('园艺')
  await expect(quick.getByRole('textbox')).toHaveValue('')
})
