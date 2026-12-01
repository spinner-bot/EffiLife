import { expect, test } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'
import { exportForTest, restoreForTest } from '../helpers/workspace-archive'

test('moves an overdue inbox reminder to tomorrow at nine while keeping the original deadline', async ({ page }) => {
  const now = '2026-04-09T12:15:26Z', deadline = '2026-04-09T11:00:00Z'
  await page.clock.setFixedTime(new Date(now))
  const state = emptyWorkspace('3.2.6', now, 'Asia/Shanghai')
  state.todos.push({ id: 'library', title: '归还借阅设备', description: '', categoryId: 'work', status: 'pending', createdAt: now, updatedAt: now,
    startAt: now, deadline, priorityRank: 1, urgent: false, important: false, estimatedMinutes: 0, tags: [], recordIds: [] })
  await restoreForTest(page, state)
  await page.goto('/#/inbox')
  await page.getByRole('button', { name: /稍后提醒.*归还借阅设备/ }).click()
  const choose = page.getByRole('menuitem', { name: '选择日期和时间' })
  await expect(choose).toBeVisible()
  await choose.click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('提醒时刻', { exact: true }).fill('2026-04-10T09:00')
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  await expect(dialog).toBeHidden()
  const wake = page.locator('.wake-time time'), bell = page.locator('.inbox-link')
  await expect(wake).toHaveAttribute('datetime', '2026-04-10T01:00:00.000Z')
  await page.clock.setFixedTime(new Date('2026-04-10T00:59:59Z'))
  await page.reload()
  await expect(bell).toHaveAccessibleName('收件箱，0 条未读')
  await expect(wake).toContainText('09:00')
  await page.clock.setFixedTime(new Date('2026-04-10T01:00:00Z'))
  await expect(bell).toHaveAccessibleName('收件箱，1 条未读', { timeout: 5000 })
  const saved = await exportForTest(page)
  expect(saved.todos[0]).toMatchObject({ id: 'library', status: 'pending', deadline,
    readReminder: { snoozedUntil: '2026-04-10T01:00:00.000Z', stage: 'overdue' } })
})
