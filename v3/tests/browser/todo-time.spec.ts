import { expect, test } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'
import { restoreForTest } from '../helpers/workspace-archive'

test('a to-do total opens its sessions across dates, including legacy one-way links', async ({ page }) => {
  const at = '2026-04-08T01:00:00Z'
  const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  const fields = { note: '', categoryId: 'work', source: 'manual' as const, timing: 'actual' as const }
  state.records.push({ ...fields, id: 'early', title: '校对第一页', startAt: at, endAt: '2026-04-08T01:20:00Z' },
    { ...fields, id: 'latest', title: '核对参考文献', todoId: 'paper', startAt: '2026-04-09T01:00:00Z', endAt: '2026-04-09T01:40:00Z' },
    { ...fields, id: 'other', title: '接听物业电话', todoId: 'unrelated', startAt: '2026-04-09T03:00:00Z', endAt: '2026-04-09T03:05:00Z' })
  const item = { title: '交校样', description: '', categoryId: 'work', status: 'completed' as const, createdAt: at, updatedAt: at, startAt: at,
    completedAt: '2026-04-09T01:40:00Z', priorityRank: 1, urgent: false, important: false, estimatedMinutes: 0, tags: [] }
  state.todos.push({ ...item, id: 'paper', recordIds: ['early', 'latest'] }, { ...item, id: 'unrelated', recordIds: ['other'] })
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
