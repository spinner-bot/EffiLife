import { expect, test } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'
import type { Todo } from '../../src/domain/models'
import { exportForTest, restoreForTest } from '../helpers/workspace-archive'

const createdAt = '2026-10-01T00:00:00Z'
function todo(id: string, title: string, deadline?: string, fields: Partial<Todo> = {}): Todo {
  return { id, title, deadline, description: '', categoryId: 'work', createdAt, updatedAt: createdAt,
    startAt: createdAt, status: 'pending', priorityRank: 5, urgent: false, important: false,
    estimatedMinutes: 0, tags: [], recordIds: [], ...fields }
}

test('triages overdue and later work from home, restores the same row, and completes a recurring occurrence once', async ({ page }, info) => {
  const at = '2026-12-02T01:00:00Z', expired = '2026-12-01T10:00:00Z'
  await page.clock.setFixedTime(new Date(at))
  const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  state.todos = [todo('keys', '交钥匙', '2026-12-02T16:00:00Z', { pinned: true }), todo('books', '整理书单'),
    todo('library', '还图书', expired, { readReminder: { stage: 'overdue', deadline: expired, snoozedUntil: '2026-12-03T01:00:00Z' } }),
    todo('proof /#%', '发校样', '2026-12-02T09:30:00Z', { status: 'in-progress', deadlineWarningDays: 0, recurrence: { frequency: 'day', interval: 1 } }),
    todo('archive', '归档旧件', expired, { status: 'archived' })]
  await restoreForTest(page, state)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/')
  await page.getByRole('link', { name: '截至今天', exact: true }).click()
  const overdue = page.getByRole('region', { name: '已到期', exact: true })
  const later = page.getByRole('region', { name: '今天稍后到期', exact: true })
  await expect(overdue.getByRole('link')).toHaveText(/还图书/)
  await expect(later.getByRole('link')).toHaveText(/17:30/)
  await expect(page.locator('.due-row')).toHaveCount(2)
  await page.locator('.due-agenda').screenshot({ path: info.outputPath('due-today.png') })
  const proof = later.getByRole('link', { name: '发校样', exact: true })
  await proof.focus()
  await proof.press('Enter')
  const original = page.locator('.list-row[data-selected=true]')
  await expect(original.getByRole('button', { name: '标记完成: 发校样', exact: true })).toBeFocused()
  await expect(original.locator('time')).toContainText('17:30')
  await page.reload()
  await page.locator('.back-link').click()
  await expect(proof).toBeFocused()
  const finish = later.getByRole('button', { name: '标记完成: 发校样', exact: true })
  await finish.focus()
  await finish.press('Space')
  const library = overdue.getByRole('button', { name: '标记完成: 还图书', exact: true })
  await expect(library).toBeFocused()
  await expect(later).toHaveCount(0)
  await library.press('Space')
  await expect(page.getByRole('heading', { name: '截至今天的待办都处理好了' })).toBeVisible()
  await expect(page.locator('.due-agenda')).toBeFocused()
  await page.reload()
  await expect(page.locator('.due-row')).toHaveCount(0)
  await page.locator('.back-link').click()
  await expect(page).toHaveURL(/#\/$/)
  const saved = await exportForTest(page)
  expect(saved.todos.find(row => row.id === 'proof /#%')?.status).toBe('completed')
  const next = saved.todos.filter(row => row.previousOccurrenceId === 'proof /#%')
  expect(next).toHaveLength(1)
  expect(next[0]).toMatchObject({ status: 'pending', deadline: '2026-12-03T09:30:00.000Z' })
  expect(saved.records).toHaveLength(0)
  await page.goto('/#/todos?todo=library')
  const completed = page.locator('[data-selected=true]')
  await expect(completed.locator('time')).toContainText('18:00')
  await expect(completed).not.toContainText('已过期')
  await expect(completed.getByRole('button', { name: /还图书/ }).first()).toHaveAttribute('aria-pressed', 'true')
})

test('keeps the two local 01:30 deadlines distinct and removes externally archived work in an open queue', async ({ page, context }) => {
  const at = '2026-11-01T05:45:00Z'
  await page.clock.setFixedTime(new Date(at))
  const state = emptyWorkspace('3.2.6', at, 'America/New_York')
  state.preferences.locale = 'en-US'
  state.todos = [todo('early', 'First handover', '2026-11-01T05:30:00Z'), todo('late', 'Second handover', '2026-11-01T06:30:00Z')]
  await restoreForTest(page, state)
  await page.goto('/#/todos/due')
  const early = page.getByRole('region', { name: 'Already due' })
  const late = page.getByRole('region', { name: 'Due later today' })
  await expect(early.locator('time')).toContainText(/01:30.*GMT-4/)
  await expect(late.locator('time')).toContainText(/01:30.*GMT-5/)
  await late.getByRole('link', { name: 'Second handover' }).focus()
  const other = await context.newPage()
  await other.clock.setFixedTime(new Date(at))
  await other.goto('/#/todos?todo=late')
  await other.locator('[data-selected=true]').getByRole('button', { name: 'More actions' }).click()
  await other.getByRole('menuitem', { name: 'Archive', exact: true }).click()
  await expect(late).toHaveCount(0)
  await expect(page.locator('.due-agenda')).toBeFocused()
  await page.reload()
  await expect(early.getByRole('link')).toHaveText(/First handover/)
  await expect(late).toHaveCount(0)
  await other.close()
})

test('reclassifies at the exact deadline and includes tomorrow at local midnight while the page stays open', async ({ page }) => {
  const at = '2026-03-09T03:59:40Z'
  await page.clock.install({ time: new Date(at) })
  await page.clock.pauseAt(new Date('2026-03-09T03:59:45Z'))
  const state = emptyWorkspace('3.2.6', at, 'America/New_York')
  state.preferences.locale = 'en-US'
  state.todos = [todo('close', 'Close shop', '2026-03-09T03:59:55Z'), todo('key', 'Return key', '2026-03-09T04:00:00Z'),
    todo('open', 'Open shop', '2026-03-09T13:00:00Z')]
  await restoreForTest(page, state)
  await page.goto('/#/todos')
  await page.getByRole('link', { name: 'Due by today' }).click()
  const later = page.getByRole('region', { name: 'Due later today' })
  const expired = page.getByRole('region', { name: 'Already due' })
  const close = later.getByRole('link', { name: 'Close shop' })
  await close.focus()
  await expect(later.locator('time')).toContainText('23:59')
  await page.clock.fastForward(10_000)
  await expect(expired.getByRole('link', { name: 'Close shop' })).toBeFocused()
  await expect(page.locator('.due-row')).toHaveCount(1)
  await page.clock.fastForward(5_000)
  await expect(expired.getByRole('link', { name: 'Return key' })).toBeVisible()
  await expect(later.getByRole('link', { name: 'Open shop' })).toBeVisible()
  await page.locator('.back-link').click()
  await expect(page).toHaveURL(/#\/todos$/)
})
