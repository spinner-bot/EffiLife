import { expect, test } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'

test('a deferred overdue reminder becomes unread again without changing the deadline', async ({ page }) => {
  const at = '2026-04-09T01:00:00Z'
  await page.clock.setFixedTime(new Date(at))
  const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  state.todos.push({ id: 'delivery', title: '归还借阅设备', description: '', categoryId: 'work', status: 'pending',
    createdAt: at, updatedAt: at, startAt: at, deadline: '2026-04-09T00:30:00Z', priorityRank: 1,
    urgent: false, important: false, estimatedMinutes: 0, tags: [], recordIds: [] })
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'old.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  await page.getByRole('button', { name: '确认替换并导入' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  const bell = page.locator('.inbox-link')
  await expect(bell).toHaveAccessibleName('收件箱，1 条未读')
  await bell.click()
  await page.locator('.inbox-row').click()
  await expect(page.locator('.list-row[data-selected=true]')).toContainText('归还借阅设备')
  await page.getByRole('link', { name: '返回', exact: true }).click()
  const defer = page.getByRole('button', { name: /稍后提醒/ })
  await expect(defer).toBeVisible()
  await defer.click()
  await page.getByRole('menuitem', { name: '30 分钟后' }).click()
  await expect(bell).toHaveAccessibleName('收件箱，0 条未读')
  await page.clock.setFixedTime(new Date('2026-04-09T01:29:59Z'))
  await page.reload()
  await expect(page.locator('.inbox-row')).toContainText('09:30')
  await expect(bell).toHaveAccessibleName('收件箱，0 条未读')
  await page.clock.setFixedTime(new Date('2026-04-09T01:30:00Z'))
  await page.reload()
  await expect(bell).toHaveAccessibleName('收件箱，1 条未读')
  await expect(page.locator('.inbox-row')).toContainText('08:30')
  await page.locator('.inbox-row').click()
  await expect(page.locator('.list-row[data-selected=true]')).toContainText('归还借阅设备')
  await expect(bell).toHaveAccessibleName('收件箱，0 条未读')
})
