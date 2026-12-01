import { expect, test, type Page } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'
import { restoreForTest, exportForTest } from '../helpers/workspace-archive'

async function recorder(page: Page) {
  await page.goto('/#/')
  await page.locator('.app-topbar').getByRole('button', { name: '记录行动' }).click()
  return page.getByRole('dialog')
}

test('a typed 45-minute duration across the fallback stays 45 minutes in the saved record', async ({ page }) => {
  const now = '2026-11-01T07:15:00.000Z'
  await page.clock.setFixedTime(new Date(now))
  await restoreForTest(page, emptyWorkspace('3.2.6', now, 'America/New_York'))
  const form = await recorder(page)
  await form.getByLabel('名称', { exact: true }).fill('夜间读书')
  const minutes = form.getByRole('spinbutton', { name: /用时/ })
  await minutes.fill('45')
  await expect(form.getByLabel('开始时间', { exact: true })).toHaveValue('2026-11-01T01:30')
  await expect(minutes).toHaveValue('45')
  await form.getByRole('button', { name: '保存', exact: true }).click()
  await expect(form).not.toBeVisible()
  expect((await exportForTest(page)).records).toMatchObject([{ startAt: '2026-11-01T06:30:00.000Z', endAt: now, timing: 'actual' }])
})

test('a progress-only log uses the present occurrence of a repeated hour and adds no time record', async ({ page }) => {
  const now = '2026-11-01T06:18:00.000Z'
  await page.clock.setFixedTime(new Date(now))
  const workspace = emptyWorkspace('3.2.6', now, 'America/New_York')
  workspace.plans.push({ id: 'read', title: '计划', description: '', categoryId: 'study', createdAt: now, updatedAt: now, nodes: [], logs: [] })
  await restoreForTest(page, workspace)
  const form = await recorder(page)
  await form.getByRole('combobox', { name: '关联事项' }).selectOption('plan:read')
  await form.getByLabel('这次做了什么？').fill('初步核对资料')
  await form.getByLabel('同时记录实际用时').uncheck()
  await form.getByRole('button', { name: '保存', exact: true }).click()
  await expect(form).not.toBeVisible()
  const saved = await exportForTest(page)
  expect(saved.plans[0]?.logs[0]).toMatchObject({ occurredAt: now, kind: 'progress', recordIds: [] })
  expect(saved.records).toHaveLength(0)
})

test('confirming an exact observation preserves the 22.375 seconds and records it once', async ({ page }, info) => {
  const now = '2026-12-02T08:01:00.000Z', observed = '2026-12-02T08:00:37.625Z'
  await page.clock.setFixedTime(new Date(now))
  const workspace = emptyWorkspace('3.2.6', now, 'UTC')
  workspace.records.push({ id: 'past', categoryId: 'life', title: '上一件事', note: '', source: 'archive', timing: 'actual',
    startAt: '2026-12-02T07:45:00.000Z', endAt: observed })
  await restoreForTest(page, workspace)
  const form = await recorder(page)
  await form.getByLabel('名称', { exact: true }).fill('接续事项')
  await form.getByRole('button', { name: '将参考区间填入表单' }).click()
  await form.getByRole('button', { name: '保存', exact: true }).click()
  await expect(form).not.toBeVisible()
  const saved = await exportForTest(page)
  expect(saved.records).toHaveLength(2)
  expect(saved.records[1]).toMatchObject({ startAt: observed, endAt: now, timing: 'confirmed-reference' })
  await page.goto('/#/time/records/' + saved.records[1]!.id)
  await expect(page.locator('.detail-grid')).toContainText('本次参考用时')
  await expect(page.locator('.detail-grid')).toContainText('22.375 秒')
  await page.screenshot({ path: info.outputPath('confirmed-exact-reference.png') })
  await page.goto('/#/history')
  await expect(page.locator('.activity-row').filter({ hasText: '接续事项' })).toContainText('不足 1 分钟')
})

test('editing the selected estimate into a half-minute interval saves actual time', async ({ page }) => {
  const now = '2026-12-02T08:01:00.000Z'
  await page.clock.setFixedTime(new Date(now))
  const workspace = emptyWorkspace('3.2.6', now, 'UTC')
  workspace.records.push({ id: 'anchor', title: '开始整理', note: '', categoryId: 'life', source: 'archive', timing: 'actual',
    startAt: '2026-12-02T07:45:00.000Z', endAt: '2026-12-02T08:00:37.625Z' })
  await restoreForTest(page, workspace)
  const form = await recorder(page)
  await form.getByLabel('名称', { exact: true }).fill('核对结果')
  await form.getByRole('button', { name: '将参考区间填入表单' }).click()
  await expect(form).toContainText('22.375 秒')
  await form.getByRole('spinbutton', { name: /用时/ }).fill('0.5')
  await expect(form.getByRole('spinbutton', { name: /本次实际用时/ })).toHaveValue('0.5')
  await expect(form).toContainText('30 秒')
  await form.getByRole('button', { name: '保存', exact: true }).click()
  await expect(form).not.toBeVisible()
  expect((await exportForTest(page)).records[1]).toMatchObject({ startAt: '2026-12-02T08:00:30.000Z', endAt: now, timing: 'actual' })
})

test('an open draft keeps its interval while another window changes the workspace time zone', async ({ page, context }) => {
  const now = '2026-12-02T00:15:00.000Z'
  await page.clock.setFixedTime(new Date(now))
  await restoreForTest(page, emptyWorkspace('3.2.6', now, 'UTC'))
  const form = await recorder(page)
  await form.getByLabel('名称', { exact: true }).fill('跨窗口录入')
  await form.getByRole('spinbutton', { name: /用时/ }).fill('15')
  const topbarDay = page.locator('.topbar-date')
  await expect(topbarDay).toContainText('12月2日')
  const settings = await context.newPage()
  await settings.goto('/#/more/settings')
  const zone = settings.getByLabel('时区', { exact: true })
  await zone.fill('America/New_York')
  await zone.press('Tab')
  await expect(topbarDay).toContainText('12月1日')
  await form.getByRole('button', { name: '保存', exact: true }).click()
  await expect(form).not.toBeVisible()
  const saved = await exportForTest(page)
  expect(saved.preferences.timeZone).toBe('America/New_York')
  expect(saved.records[0]).toMatchObject({ startAt: '2026-12-02T00:00:00.000Z', endAt: now })
})
