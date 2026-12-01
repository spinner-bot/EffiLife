import { expect, test } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'
import { restoreForTest } from '../helpers/workspace-archive'

test('a to-do total opens its sessions across dates, including legacy one-way links', async ({ page }) => {
  const at = '2026-04-08T01:00:00Z'
  const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  const fields = { note: '', categoryId: 'work', source: 'manual' as const, timing: 'actual' as const }
  state.records.push({ ...fields, id: 'early /校 #50%', title: '校对第一页', startAt: at, endAt: '2026-04-08T01:20:00Z' },
    { ...fields, id: 'latest', title: '核对参考文献', todoId: 'paper', startAt: '2026-04-09T01:00:00Z', endAt: '2026-04-09T01:40:00Z' },
    { ...fields, id: 'other', title: '接听物业电话', todoId: 'unrelated', startAt: '2026-04-09T03:00:00Z', endAt: '2026-04-09T03:05:00Z' })
  const item = { title: '交校样', description: '', categoryId: 'work', status: 'completed' as const, createdAt: at, updatedAt: at, startAt: at,
    completedAt: '2026-04-09T01:40:00Z', priorityRank: 1, urgent: false, important: false, estimatedMinutes: 0, tags: [] }
  state.todos.push({ ...item, id: 'paper', recordIds: ['early /校 #50%', 'latest'] }, { ...item, id: 'unrelated', recordIds: ['other'] })
  await restoreForTest(page, state)
  await page.goto('/#/todos?todo=paper')
  const original = page.locator('[data-todo-id="paper"]')
  await original.getByRole('link', { name: '已记录 1 小时', exact: true }).click()
  const early = page.getByRole('link', { name: /校对第一页/ })
  await expect(early).toBeVisible()
  await expect(page.getByRole('link', { name: /核对参考文献/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /接听物业电话/ })).toHaveCount(0)
  await early.click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('校对第一页')
  await page.reload()
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(early).toBeFocused()
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(original.getByRole('link', { name: '已记录 1 小时', exact: true })).toBeFocused()
  await expect(original).toHaveAttribute('data-selected', 'true')
  await expect(page.getByRole('button', { name: '已完成', exact: true })).toHaveAttribute('aria-pressed', 'true')
})

test('archived task shows time across midnight and the repeated hour and can revisit either source day', async ({ page }, info) => {
  const at = '2026-11-01T03:50:00Z'
  const state = emptyWorkspace('3.2.6', at, 'America/New_York')
  state.preferences.locale = 'en-US'
  const record = { note: '', categoryId: 'work', source: 'manual' as const, todoId: 'proof' }
  state.records.push({ ...record, id: 'overnight', title: 'Review overnight', startAt: at, endAt: '2026-11-01T06:10:00Z', timing: 'actual' },
    { ...record, id: 'reference', title: 'Check citations', startAt: '2026-11-01T05:45:00Z', endAt: '2026-11-01T06:15:00Z', timing: 'confirmed-reference' })
  state.todos.push({ id: 'proof', title: 'Proof the manuscript', description: '', categoryId: 'work', status: 'archived', createdAt: at, updatedAt: at, startAt: at,
    priorityRank: 1, urgent: false, important: false, estimatedMinutes: 180, tags: [], recordIds: ['overnight', 'reference'] })
  await restoreForTest(page, state)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/todos?todo=proof')
  await page.locator('.todo-time-link').click()
  const summary = page.locator('.task-time-summary')
  await expect(summary.locator('.stat-value')).toHaveText('2 h 25 min')
  await expect(summary).toContainText('25 min of overlap')
  await expect(summary).toContainText('30 min from confirmed reference intervals')
  const overnight = page.getByRole('link', { name: /Review overnight/ })
  await expect(overnight.locator('time').first()).toContainText('23:50 GMT-4')
  await expect(overnight.locator('time').last()).toContainText('Nov 1, 2026 · 01:10 GMT-5')
  await expect(page.locator('.task-session')).toHaveCount(2)
  await expect(page.locator('.toast')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: info.outputPath('task-time-mobile.png') })
  await page.getByRole('link', { name: 'View day' }).last().click()
  await expect(page.locator('.day-navigation input')).toHaveValue('2026-10-31')
  await page.locator('.record-legend-link').filter({ hasText: 'Review overnight' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Review overnight')
  await page.getByRole('link', { name: 'Back', exact: true }).click()
  await expect(page.locator('.day-navigation input')).toHaveValue('2026-10-31')
  await page.getByRole('link', { name: 'Back', exact: true }).click()
  await expect(overnight).toBeFocused()
  await page.getByRole('link', { name: 'Back', exact: true }).click()
  await expect(page.locator('[data-todo-id="proof"] .todo-time-link')).toBeFocused()
})

test('an expanded report keeps the older session in view after reload and updates after its deletion', async ({ page }) => {
  const at = '2026-06-01T00:00:00Z'
  const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  for (let i = 0; i < 32; i++) {
    const start = Date.parse(at) + i * 120_000
    state.records.push({ id: 'r' + i, title: '批次 ' + i, note: '', startAt: new Date(start).toISOString(),
      endAt: new Date(start + 60_000).toISOString(), source: 'manual', timing: 'actual', categoryId: 'work', todoId: 'batch' })
  }
  state.todos.push({ id: 'batch', title: '交接资料', description: '', categoryId: 'work', status: 'in-progress', createdAt: at, updatedAt: at, startAt: at,
    priorityRank: 1, urgent: false, important: false, estimatedMinutes: 0, tags: [], recordIds: state.records.map(record => record.id) })
  await restoreForTest(page, state)
  await page.goto('/#/todos?todo=batch')
  await page.locator('.todo-time-link').click()
  await expect(page.locator('.task-session')).toHaveCount(30)
  await page.getByRole('button', { name: '显示更早的行动' }).click()
  const oldest = page.locator('#todo-time-r0')
  await oldest.click()
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await page.reload()
  await expect(oldest).toBeFocused()
  await oldest.click()
  await page.getByRole('button', { name: '删除', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: '确认', exact: true }).click()
  await expect(page.locator('.task-session')).toHaveCount(31)
  await expect(page.locator('.stat-value')).toHaveText('31 分钟')
  await expect(oldest).toHaveCount(0)
  await expect(page.locator('.task-time-summary')).toBeFocused()
})

test('empty and missing reports recover while a completed task retains its history return path', async ({ page }) => {
  const at = '2026-05-01T06:00:00Z'
  const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  state.records.push({ id: 'only', title: '核对附件', note: '', categoryId: 'work', source: 'manual', timing: 'actual',
    startAt: at, endAt: '2026-05-01T06:00:05.125Z', todoId: 'attachments' })
  state.todos.push({ id: 'attachments', title: '提交附件', description: '', categoryId: 'work', status: 'completed', completedAt: at,
    createdAt: at, updatedAt: at, startAt: at, priorityRank: 1, urgent: false, important: false, estimatedMinutes: 5, tags: [], recordIds: ['only'] })
  await restoreForTest(page, state)
  await page.goto('/#/history?source=todo&q=' + encodeURIComponent('提交附件'))
  const source = page.getByRole('link', { name: /提交附件/ })
  await source.click()
  await page.locator('.todo-time-link').click()
  await expect(page.locator('.stat-value')).toHaveText('5.125 秒')
  const reportUrl = page.url()
  await page.locator('.task-session').click()
  await page.getByRole('button', { name: '删除', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: '确认', exact: true }).click()
  await expect(page.getByText('这条待办还没有时间记录')).toBeVisible()
  await expect(page.locator('.task-time-summary')).toBeFocused()
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(page.locator('[data-todo-id="attachments"] .todo-check')).toBeFocused()
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(source).toBeFocused()
  await source.click()
  await page.locator('[data-todo-id="attachments"]').getByRole('button', { name: '更多操作' }).click()
  await page.getByRole('menuitem', { name: '删除', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: '确认', exact: true }).click()
  await expect(page.locator('[data-todo-id="attachments"]')).toHaveCount(0)
  await page.goto(reportUrl)
  await expect(page.getByRole('heading', { name: '这条待办已不存在' })).toBeVisible()
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(page).toHaveURL(/#\/todos$/)
})
