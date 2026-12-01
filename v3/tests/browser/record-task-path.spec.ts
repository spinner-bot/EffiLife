import { expect, test } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'
import { exportForTest, restoreForTest } from '../helpers/workspace-archive'

test('identifies the intended same-name task by group inside unified recording and saves progress there', async ({ page }) => {
  const at = '2026-04-08T01:00:00Z', state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  const base = { estimatedMinutes: 0, description: '' }
  state.plans.push({ id: 'proof', title: '校样', description: '', createdAt: at, updatedAt: at, logs: [], nodes: [
    { ...base, id: 'text', title: '正文', kind: 'group', order: 0, parentId: null, categoryId: 'work' },
    { ...base, id: 'text-check', title: '核对引用', kind: 'task', order: 0, parentId: 'text' },
    { ...base, id: 'appendix', title: '附录', kind: 'group', order: 1, parentId: null, categoryId: 'study' },
    { ...base, id: 'appendix-check', title: '核对引用', kind: 'task', order: 0, parentId: 'appendix' },
  ] })
  await restoreForTest(page, state)
  await page.goto('/#/')
  await page.locator('.app-topbar').getByRole('button', { name: '记录行动' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('关联事项').selectOption('plan:proof')
  const selector = dialog.getByLabel('计划子项')
  const options = selector.locator('option')
  await expect(options).toHaveCount(3)
  const visible = await options.evaluateAll(nodes => nodes.map(option => {
    const item = option as HTMLOptionElement
    return { text: (item.closest('optgroup')?.label || '') + ' ' + item.label, value: item.value }
  }))
  const chosen = visible.filter(row => row.text.includes('附录') && row.text.includes('核对引用'))
  expect(chosen).toHaveLength(1)
  await selector.selectOption(chosen[0]!.value)
  await expect(dialog.getByLabel('时间类别').locator('option:checked')).toHaveText('学习')
  await dialog.getByLabel('同时记录实际用时').uncheck()
  await dialog.getByLabel('这次做了什么？').fill('附录已补齐两处书名')
  await dialog.getByRole('button', { name: '保存' }).click()
  await expect(dialog).toBeHidden()
  const saved = await exportForTest(page)
  expect(saved.plans[0]!.logs).toMatchObject([{ taskId: 'appendix-check', content: '附录已补齐两处书名', kind: 'progress' }])
  expect(saved.records).toHaveLength(0)
})
