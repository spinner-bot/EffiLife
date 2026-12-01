import { expect, test } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'
import { exportForTest, restoreForTest } from '../helpers/workspace-archive'

function proofWorkspace() {
  const at = '2026-04-08T01:00:00Z', state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  const base = { estimatedMinutes: 0, description: '' }
  state.plans.push({ id: 'proof', title: '校样', description: '', createdAt: at, updatedAt: at, logs: [], nodes: [
    { ...base, id: 'text', title: '正文', kind: 'group', order: 0, parentId: null, categoryId: 'work' },
    { ...base, id: 'text-check', title: '核对引用', kind: 'task', order: 0, parentId: 'text' },
    { ...base, id: 'appendix', title: '附录', kind: 'group', order: 1, parentId: null, categoryId: 'study' },
    { ...base, id: 'appendix-check', title: '核对引用', kind: 'task', order: 0, parentId: 'appendix' },
  ] })
  return state
}

test('identifies the intended same-name task by group inside unified recording and saves progress there', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await restoreForTest(page, proofWorkspace())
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
  expect(await dialog.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true)
  await expect(page.locator('.toast')).toHaveCount(0)
  await dialog.screenshot({ path: info.outputPath('selected-group-mobile.png') })
  await dialog.getByRole('button', { name: '保存' }).click()
  await expect(dialog).toBeHidden()
  await page.goto('/#/plans/proof/tasks/appendix-check')
  await expect(page.locator('.log-content')).toHaveText('附录已补齐两处书名')
  await expect(page.locator('.task-summary .stat-value')).toHaveText('0 分钟')
  await page.goto('/#/plans/proof/tasks/text-check')
  await expect(page.locator('.log-content')).toHaveCount(0)
  const saved = await exportForTest(page)
  expect(saved.plans[0]!.logs).toMatchObject([{ taskId: 'appendix-check', content: '附录已补齐两处书名', kind: 'progress' }])
  expect(saved.records).toHaveLength(0)
})

test('reflects a moved and renamed group in a preselected task and permits a whole-plan note', async ({ page }) => {
  const state = proofWorkspace(), plan = state.plans[0]!
  plan.nodes.find(node => node.id === 'appendix')!.parentId = 'text'
  plan.nodes.push({ ...plan.nodes[1]!, id: 'removed', title: '旧的子项', deletedAt: plan.createdAt, order: 2 })
  await restoreForTest(page, state)
  await page.goto('/#/plans/proof')
  const group = page.locator('[data-node-id="appendix"]')
  await expect(group).toHaveAttribute('data-depth', '1')
  await group.locator('.drag-handle').press('ArrowLeft')
  await expect(group).toHaveAttribute('data-depth', '0')
  await group.getByRole('button', { name: '更多操作' }).click()
  await page.getByRole('menuitem', { name: '编辑', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('名称', { exact: true }).fill('补遗')
  await dialog.getByRole('button', { name: '保存' }).click()
  await expect(group.locator('.node-name')).toHaveText('补遗')
  await page.locator('#plan-row-task-appendix-check').click()
  await page.getByRole('button', { name: '记录进展', exact: true }).click()
  const task = dialog.getByLabel('计划子项')
  await expect(task.locator('option:checked')).toHaveText('核对引用 · 补遗')
  await expect(task.locator('option')).toHaveCount(3)
  await task.selectOption('')
  await expect(task.locator('option:checked')).toHaveText('记录整份计划的进展')
  await dialog.getByLabel('同时记录实际用时').uncheck()
  await dialog.getByLabel('这次做了什么？').fill('与主编确认下一步')
  await dialog.getByRole('button', { name: '保存' }).click()
  await expect(dialog).toBeHidden()
  await expect(page.locator('.log-content')).toHaveCount(0)
  const saved = await exportForTest(page)
  expect(saved.plans[0]!.logs.map(log => [log.content, log.taskId])).toEqual([['与主编确认下一步', undefined]])
  expect(saved.records).toHaveLength(0)
})
