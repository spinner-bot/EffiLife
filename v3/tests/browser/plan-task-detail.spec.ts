import { expect, test } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'
import type { Plan } from '../../src/domain/models'
import { exportForTest, restoreForTest } from '../helpers/workspace-archive'

const start = '2026-04-08T01:00:00Z'
function groupedPlan() {
  const state = emptyWorkspace('3.2.6', start, 'Asia/Shanghai')
  const base = { description: '', categoryId: 'work', estimatedMinutes: 0 }
  const plan: Plan = { id: 'proof', title: '出版校样', description: '', createdAt: start, updatedAt: start,
    nodes: [
      { ...base, id: 'chapter', kind: 'group', title: '附录', order: 0, parentId: null },
      { ...base, id: 'proof-a', kind: 'task', title: '核对', description: '校对作者名与文献。', order: 0, parentId: 'chapter', estimatedMinutes: 60 },
      { ...base, id: 'proof-b', kind: 'task', title: '核对', description: '校对封面。', order: 1, parentId: null },
    ], logs: [] }
  state.plans.push(plan)
  return { state, plan }
}

test('opens an untimed task from its tree title without including a sibling’s time or progress', async ({ page }) => {
  const at = '2026-04-08T01:00:00Z', state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  const node = { kind: 'task' as const, description: '', parentId: null, categoryId: 'work', estimatedMinutes: 0 }
  state.plans.push({ id: 'publication', title: '春季校样', description: '', createdAt: at, updatedAt: at,
    nodes: [{ ...node, id: 'citations', title: '核对引文', order: 0 }, { ...node, id: 'tables', title: '核对表格', order: 1 }],
    logs: [{ id: 'log-a', kind: 'progress', occurredAt: at, taskId: 'citations', content: '已核对三条出处', recordIds: [] },
      { id: 'log-b', kind: 'progress', occurredAt: '2026-04-08T01:20:00Z', taskId: 'tables', content: '复核表格数据', recordIds: ['timed'] }] })
  state.records.push({ id: 'timed', title: '复核表格数据', note: '', categoryId: 'work', source: 'manual', timing: 'actual', planId: 'publication', taskId: 'tables', logId: 'log-b',
    startAt: at, endAt: '2026-04-08T01:20:00Z' })
  await restoreForTest(page, state)
  await page.goto('/#/plans/publication')
  const source = page.locator('[data-node-id="citations"]').getByRole('link', { name: '核对引文', exact: true })
  await expect(source).toBeVisible()
  await source.click()
  await expect(page.getByRole('heading', { name: '核对引文', exact: true })).toBeVisible()
  await expect(page.getByText('已核对三条出处', { exact: true })).toBeVisible()
  await expect(page.getByText('复核表格数据', { exact: true })).toHaveCount(0)
  await expect(page.getByText('0 分钟', { exact: true })).toBeVisible()
  await expect(page.getByText('20 分钟', { exact: true })).toHaveCount(0)
  await page.reload()
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(source).toBeFocused()
})

test('captures progress on the correct same-name item on a narrow screen and leaves it in progress', async ({ page }, info) => {
  const { state } = groupedPlan()
  await page.setViewportSize({ width: 390, height: 844 })
  await restoreForTest(page, state)
  await page.goto('/#/plans/proof')
  const title = page.locator('[data-node-id="proof-a"] .task-title-link')
  await title.focus()
  await title.press('Enter')
  await expect(page.getByText('校对作者名与文献。')).toBeVisible()
  await expect(page.getByText('预计投入 1 小时')).toBeVisible()
  await expect(page.getByText('这个子项还没有用时记录')).toBeVisible()
  await page.getByRole('button', { name: '记录进展', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByLabel('计划子项')).toHaveValue('proof-a')
  await dialog.getByLabel('同时记录实际用时').uncheck()
  await dialog.getByLabel('这次做了什么？').fill('已向作者确认译名')
  await dialog.getByRole('button', { name: '保存' }).click()
  await expect(dialog).toBeHidden()
  await page.reload()
  await expect(page.getByText('已向作者确认译名', { exact: true })).toBeVisible()
  await expect(page.locator('.task-summary')).toContainText('进行中')
  await expect(page.locator('.task-summary .stat-value')).toHaveText('0 分钟')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: info.outputPath('plan-task-mobile.png') })
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(title).toBeFocused()
  await page.locator('[data-node-id="proof-b"] .task-title-link').click()
  await expect(page.getByText('校对封面。')).toBeVisible()
  await expect(page.getByText('已向作者确认译名')).toHaveCount(0)
  const saved = await exportForTest(page)
  expect(saved.plans[0]!.logs.map(log => [log.taskId, log.kind, log.content])).toEqual([['proof-a', 'progress', '已向作者确认译名']])
  expect(saved.plans[0]!.nodes.find(node => node.id === 'proof-a')?.completedAt).toBeUndefined()
  expect(saved.records).toHaveLength(0)
})

test('reads archived logs at their original precision and retains the route back to action history', async ({ page }) => {
  const { state, plan } = groupedPlan()
  plan.archivedAt = start
  plan.logs.push({ id: 'old-date', taskId: 'proof-a', content: '旧稿的日期笔记', kind: 'progress', occurredAt: start, timePrecision: 'date', recordIds: [] },
    { id: 'old-hour', taskId: 'proof-a', content: '约略时刻的笔记', kind: 'progress', occurredAt: start, timePrecision: 'hour', recordIds: [] })
  await restoreForTest(page, state)
  await page.goto('/#/history?q=' + encodeURIComponent('旧稿的日期笔记'))
  const history = page.locator('#history-log-old-date')
  await history.click()
  const logLink = page.locator('[data-log-id="old-date"]').getByRole('link', { name: '核对', exact: true })
  await logLink.click()
  await expect(page.locator('.task-summary')).toContainText('已归档')
  await expect(page.getByRole('button', { name: '记录进展', exact: true })).toHaveCount(0)
  await expect(page.locator('[data-log-id="old-date"] time')).toHaveText('2026年4月8日')
  await expect(page.locator('[data-log-id="old-hour"] time')).toContainText('约 09 时')
  await page.reload()
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(logLink).toBeFocused()
  await expect(page.locator('[data-log-id="old-date"]')).toHaveAttribute('data-selected', 'true')
  await page.getByRole('link', { name: /返回.*行动历史/ }).click()
  await expect(history).toBeFocused()
})

test('keeps overlapping actual and confirmed time distinct and restores a paged source record', async ({ page }) => {
  const { state, plan } = groupedPlan()
  const record = { categoryId: 'work', source: 'archive' as const, timing: 'actual' as const, planId: plan.id, taskId: 'proof-a', note: '' }
  state.records.push(
    { ...record, id: 'first', title: '核对原书页码', startAt: start, endAt: '2026-04-08T01:20:00Z' },
    { ...record, id: 'reference', logId: 'plates', title: '核对图版', startAt: '2026-04-08T01:10:00Z', endAt: '2026-04-08T01:25:00Z', timing: 'confirmed-reference' })
  plan.logs.push({ id: 'plates', taskId: 'proof-a', content: '比对第六页的图版', occurredAt: start, kind: 'progress', recordIds: ['reference'] })
  for (let index = 0; index < 30; index++) {
    const ms = Date.parse(start) + (60 + index) * 60_000
    state.records.push({ ...record, id: 'new-' + index, title: '批注 ' + index, startAt: new Date(ms).toISOString(), endAt: new Date(ms + 1000).toISOString() })
  }
  await restoreForTest(page, state)
  await page.goto('/#/plans/proof/tasks/proof-a')
  await expect(page.locator('.task-summary .stat-value')).toHaveText('25 分钟 30 秒')
  await expect(page.locator('.task-summary')).toContainText('10 分钟 重叠时间')
  await expect(page.locator('.task-summary')).toContainText('15 分钟 来自已确认的参考区间')
  await expect(page.locator('.task-session')).toHaveCount(30)
  const logSource = page.locator('[data-log-id="plates"]').getByRole('link', { name: /查看时间.*核对图版/ })
  await logSource.click()
  await expect(page.getByRole('heading', { name: '核对图版' })).toBeVisible()
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(logSource).toBeFocused()
  await expect(page.locator('.task-session')).toHaveCount(30)
  await page.getByRole('button', { name: '显示更早的行动' }).click()
  const link = page.locator('#task-record-entry-reference')
  await expect(link).toContainText('已确认参考区间')
  await link.click()
  await expect(page.getByRole('heading', { name: '核对图版' })).toBeVisible()
  await page.reload()
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(link).toBeFocused()
  await expect(page.locator('.task-session')).toHaveCount(32)
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(page.locator('#plan-row-task-proof-a')).toBeFocused()
})

test('a deleted item, a group or an unknown task gives a working return to the plan', async ({ page }) => {
  const { state, plan } = groupedPlan()
  plan.nodes[2]!.deletedAt = start
  await restoreForTest(page, state)
  for (const id of ['proof-b', 'chapter', 'unknown']) {
    await page.goto('/#/plans/proof/tasks/' + id)
    await expect(page.getByRole('heading', { name: '找不到这个计划子项' })).toBeVisible()
    await expect(page.getByRole('button', { name: '记录进展', exact: true })).toHaveCount(0)
    await page.getByRole('link', { name: '返回', exact: true }).click()
    await expect(page.getByRole('heading', { name: '出版校样' })).toBeVisible()
  }
})
