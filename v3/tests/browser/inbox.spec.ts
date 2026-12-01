import { test, expect } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'

test('a local deadline becomes unread once per stage and opens the correct task', async ({ page }, info) => {
  await page.clock.setFixedTime(new Date('2026-12-02T03:00:00Z'))
  const state = emptyWorkspace('3.2.6', undefined, 'Asia/Shanghai')
  const at = '2026-12-02T03:00:00Z'
  const base = { createdAt: at, updatedAt: at, startAt: at, categoryId: 'work', description: '', priorityRank: 0,
    urgent: false, important: false, estimatedMinutes: 0, status: 'pending' as const, recordIds: [], tags: [] }
  state.todos.push({ ...base, id: 'meeting', title: '提交讲义', deadline: '2026-12-02T03:15:00Z' },
    { ...base, id: 'later', title: '下月续借', deadline: '2027-01-03T03:00:00Z' })
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'old.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  await page.getByRole('dialog').getByRole('button', { name: '确认替换并导入' }).click()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  const bell = page.locator('.inbox-link')
  await expect(bell).toHaveAccessibleName('收件箱，1 条未读')
  await bell.click()
  await expect(page.locator('.inbox-row')).toHaveCount(1)
  await expect(page.locator('.inbox-row')).toContainText('即将到期')
  await page.getByRole('button', { name: '全部标为已读' }).click()
  await expect(bell).toHaveAccessibleName('收件箱，0 条未读')
  await page.reload()
  await expect(bell).toHaveAccessibleName('收件箱，0 条未读')
  await page.getByRole('button', { name: '未读（0）' }).click()
  await expect(page.locator('.inbox-row')).toHaveCount(0)
  // Advance the wall clock only; the app and its workers keep real heartbeats.
  await page.clock.setFixedTime(new Date('2026-12-02T03:16:00Z'))
  await expect(bell).toHaveAccessibleName('收件箱，1 条未读', { timeout: 35000 })
  await expect(page.getByRole('alert')).toHaveCount(0)
  await expect(page.locator('.inbox-row')).toContainText('已经到期')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.screenshot({ path: info.outputPath('inbox-mobile.png') })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.locator('.inbox-row').click()
  const todo = page.locator('.list-row[data-selected=true]')
  await expect(todo).toContainText('提交讲义')
  await expect(bell).toHaveAccessibleName('收件箱，0 条未读')
  await todo.locator('.todo-check').click()
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(page.locator('.inbox-row')).toHaveCount(0)
  await expect(page.getByText('当前没有到期提醒')).toBeVisible()
})
