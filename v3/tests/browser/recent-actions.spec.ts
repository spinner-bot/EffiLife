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

test('picks a same-name action by category on a phone and preserves the in-progress interval and note', async ({ page }, info) => {
  const at = '2026-04-08T01:00:00Z', state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  const record = { title: '取书', note: '旧说明', source: 'manual' as const, startAt: '2026-04-08T00:40:00Z', endAt: at }
  state.records.push({ ...record, id: 'personal', categoryId: 'life', timing: 'actual' },
    { ...record, id: 'office', categoryId: 'work', timing: 'confirmed-reference' })
  await page.setViewportSize({ width: 390, height: 844 })
  await restoreForTest(page, state)
  await page.goto('/#/')
  await page.locator('.app-topbar').getByRole('button', { name: '记录行动' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('这次做了什么？').fill('给组会借的书')
  await dialog.getByLabel('结束时间').fill('2026-04-09T13:52')
  await dialog.getByLabel('开始时间').fill('2026-04-09T13:38')
  const choice = dialog.getByRole('button', { name: /工作.*取书/ })
  await choice.focus()
  await choice.press('Enter')
  await expect(choice).toHaveAttribute('aria-pressed', 'true')
  await expect(dialog.getByRole('button', { name: /生活.*取书/ })).toHaveAttribute('aria-pressed', 'false')
  await expect(dialog.getByLabel('这次做了什么？')).toHaveValue('给组会借的书')
  await expect(dialog.getByLabel('开始时间')).toHaveValue('2026-04-09T13:38')
  await expect(dialog.getByLabel('结束时间')).toHaveValue('2026-04-09T13:52')
  await expect(dialog.getByRole('spinbutton')).toHaveValue('14')
  expect(await dialog.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true)
  expect(await choice.locator('.category-badge').evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true)
  await expect(page.locator('.toast')).toHaveCount(0)
  await dialog.locator('.recent-actions').screenshot({ path: info.outputPath('recent-actions-phone.png') })
  await dialog.getByRole('button', { name: '保存' }).click()
  await expect(dialog).toBeHidden()
  const saved = await exportForTest(page)
  expect(saved.records).toHaveLength(3)
  expect(saved.records.find(item => !['personal', 'office'].includes(item.id))).toMatchObject({ title: '取书', categoryId: 'work',
    startAt: '2026-04-09T05:38:00.000Z', endAt: '2026-04-09T05:52:00.000Z', note: '给组会借的书', timing: 'actual' })
})

test('limits choices to a check-in category, hides them for a plan and allows cancellation without recording', async ({ page }) => {
  const at = '2026-12-02T08:30:00Z', state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  await page.clock.setFixedTime(new Date(at))
  state.checkIns = [{ kind: 'category', targetId: 'study', daysPerWeek: 2 }]
  state.plans.push({ id: 'p', title: '语言练习', nodes: [], logs: [], createdAt: at, updatedAt: at, description: '' })
  const action = { note: '', timing: 'actual' as const, source: 'manual' as const, startAt: '2026-11-30T08:00:00Z', endAt: '2026-11-30T08:30:00Z' }
  state.records.push({ ...action, id: 'study', categoryId: 'study', title: '听新闻' }, { ...action, id: 'life', categoryId: 'life', title: '午餐' },
    { ...action, id: 'lesson', categoryId: 'study', planId: 'p', title: '计划里的活动' })
  await restoreForTest(page, state)
  await page.goto('/#/check-ins?date=2026-12-02')
  await page.getByRole('button', { name: '2026-12-01 · 记录行动' }).click()
  const dialog = page.getByRole('dialog')
  const region = dialog.getByRole('region', { name: '最近的独立行动' })
  await expect(region.getByRole('button')).toHaveCount(1)
  await region.getByRole('button', { name: /听新闻/ }).click()
  await expect(dialog.getByLabel('结束时间')).toHaveValue(/^2026-12-01T/)
  await dialog.getByLabel('关联事项').selectOption('plan:p')
  await expect(region).toHaveCount(0)
  await dialog.getByRole('button', { name: '取消' }).click()
  await page.getByRole('button', { name: '确认', exact: true }).click()
  await expect(dialog).toBeHidden()
  const saved = await exportForTest(page)
  expect(saved.records).toEqual(state.records)
  expect(saved.plans[0]!.logs).toEqual([])
})

test('starts with the ordinary empty form when there is no independent history', async ({ page }) => {
  await page.goto('/#/')
  await page.locator('.app-topbar').getByRole('button', { name: '记录行动' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByLabel('名称', { exact: true })).toHaveValue('')
  await expect(dialog.getByRole('region', { name: '最近的独立行动' })).toHaveCount(0)
})

test('reaches all four recent choices by keyboard and hides them for an associated to-do', async ({ page }, info) => {
  const at = '2026-04-08T01:00:00Z', state = emptyWorkspace('3.2.6', at, 'UTC')
  state.preferences.locale = 'en-US'
  state.records = ['Morning train to the university', 'Walk home from the station', 'Get lunch near the office', 'Pick up the weekly groceries', 'A much older action'].map((title, i) => ({
    id: 'recent-' + i, title, note: '', categoryId: 'life', source: 'manual', timing: 'actual',
    startAt: at, endAt: new Date(Date.parse(at) + (10 - i) * 60_000).toISOString(),
  }))
  state.todos.push({ id: 'errand', title: 'Return a book', description: '', createdAt: at, updatedAt: at, startAt: at,
    categoryId: 'life', priorityRank: 1, urgent: false, important: false, estimatedMinutes: 0, status: 'pending', tags: [], recordIds: [] })
  await restoreForTest(page, state)
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/#/')
  await page.locator('.app-topbar').getByRole('button', { name: /Record/i }).click()
  const dialog = page.getByRole('dialog')
  const recent = dialog.getByRole('region', { name: 'Recent independent actions' })
  const choices = recent.getByRole('button')
  await expect(choices).toHaveCount(4)
  await choices.first().focus()
  for (let i = 0; i < 3; i++) await page.keyboard.press('Tab')
  const last = choices.last()
  await expect(last).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(last).toHaveAttribute('aria-pressed', 'true')
  await expect(dialog.locator('input.input').first()).toHaveValue('Pick up the weekly groceries')
  const visible = await last.evaluate(button => {
    const row = button.parentElement!.getBoundingClientRect(), rect = button.getBoundingClientRect()
    return rect.left >= row.left - 1 && rect.right <= row.right + 1
  })
  expect(visible).toBe(true)
  await recent.screenshot({ path: info.outputPath('recent-actions-keyboard.png') })
  await dialog.getByLabel('Related item').selectOption('todo:errand')
  await expect(recent).toHaveCount(0)
})
