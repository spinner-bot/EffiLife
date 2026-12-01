import { expect, test } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'
import { exportForTest, restoreForTest } from '../helpers/workspace-archive'

test('reuses only the name and category of a recent commute when recording another day', async ({ page }) => {
  const at = '2026-04-08T01:00:00Z'
  const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  state.categories.push({ id: 'travel', name: '出行', color: '#337070', icon: 'time', difficulty: 0 })
  const original = { id: 'morning', title: '地铁通勤', categoryId: 'travel', note: '昨天绕路取书', timing: 'actual' as const,
    source: 'manual' as const, startAt: '2026-04-08T00:35:00Z', endAt: at }
  state.records.push(original)
  await restoreForTest(page, state)
  await page.goto('/#/time?date=2026-04-09')
  await page.locator('.app-topbar').getByRole('button', { name: '记录行动' }).click()
  const dialog = page.getByRole('dialog')
  const reuse = dialog.getByRole('button', { name: /地铁通勤/ })
  await expect(reuse).toBeVisible()
  await expect(reuse).toContainText('出行')
  await reuse.click()
  await expect(dialog.getByLabel('名称', { exact: true })).toHaveValue('地铁通勤')
  await expect(dialog.getByLabel('时间类别')).toHaveValue('travel')
  await expect(dialog.getByLabel('这次做了什么？')).toHaveValue('')
  await expect(dialog.getByLabel('开始时间')).toHaveValue('')
  await expect(dialog.getByLabel('结束时间')).toHaveValue(/^2026-04-09T/)
  await dialog.getByLabel('结束时间').fill('2026-04-09T08:50')
  await dialog.getByLabel('开始时间').fill('2026-04-09T08:32')
  await dialog.getByLabel('这次做了什么？').fill('今天走了直达线')
  await dialog.getByRole('button', { name: '保存' }).click()
  await expect(dialog).toBeHidden()
  const saved = await exportForTest(page)
  expect(saved.records).toHaveLength(2)
  expect(saved.records.find(record => record.id === original.id)).toMatchObject(original)
  expect(saved.records.find(record => record.id !== original.id)).toMatchObject({ title: '地铁通勤', categoryId: 'travel',
    startAt: '2026-04-09T00:32:00.000Z', endAt: '2026-04-09T00:50:00.000Z', note: '今天走了直达线', timing: 'actual' })
})
