import { expect, test } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'
import { restoreForTest } from '../helpers/workspace-archive'

test('opens both April study sources including the clipped cross-month session and recovers the exact report row', async ({ page }, info) => {
  const state = emptyWorkspace('3.2.6', '2026-05-02T12:00:00Z', 'UTC')
  const source = { categoryId: 'study', note: '', source: 'manual' as const, timing: 'actual' as const }
  state.records.push(
    { ...source, id: 'index', title: '编写索引', startAt: '2026-04-30T23:40:00Z', endAt: '2026-04-30T23:55:00Z' },
    { ...source, id: 'proof', title: '跨月校样', timing: 'confirmed-reference', startAt: '2026-04-30T23:50:00Z', endAt: '2026-05-01T00:20:00Z' },
    { ...source, id: 'may', title: '五月的笔记', startAt: '2026-05-01T00:20:00Z', endAt: '2026-05-01T00:25:00Z' },
    { ...source, id: 'meal', title: '晚餐', categoryId: 'life', startAt: '2026-04-30T23:40:00Z', endAt: '2026-04-30T23:55:00Z' },
  )
  await restoreForTest(page, state)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/monthly?month=2026-04')
  const panel = page.locator('.panel').filter({ has: page.getByRole('heading', { name: '本月时间分配' }) })
  const study = panel.getByRole('button', { name: /学习.*20 分钟/ })
  await expect(study).toBeVisible()
  await study.focus()
  await study.press('Enter')
  await expect(study).toHaveAttribute('aria-expanded', 'true')
  const proof = panel.getByRole('link', { name: /跨月校样/ })
  await expect(proof).toContainText('10 分钟')
  await expect(panel.getByRole('link', { name: /编写索引/ })).toContainText('15 分钟')
  await expect(panel.getByRole('link')).toHaveCount(2)
  await expect(panel.getByText('重叠区间已合并，共扣除 5 分钟。', { exact: true })).toBeVisible()
  await expect(panel.getByText('其中 10 分钟 来自已确认的参考区间。', { exact: true })).toBeVisible()
  await expect(proof).toContainText(/参考/)
  await expect(page.locator('.toast')).toHaveCount(0)
  await panel.evaluate(node => node.scrollIntoView({ block: 'center' }))
  await panel.screenshot({ path: info.outputPath('category-month-sources.png') })
  await proof.click()
  await expect(page.getByRole('heading', { name: '跨月校样', exact: true })).toBeVisible()
  await expect(page.locator('.detail-grid')).toContainText('30 分钟')
  await page.reload()
  await page.locator('.back-link').click()
  await expect(page).toHaveURL(/monthly.*2026-04/)
  await expect(proof).toBeFocused()
})

test('retains the expanded source list across reload, editing and deletion on a week boundary', async ({ page }) => {
  const state = emptyWorkspace('3.2.6', '2026-04-08T12:00:00Z', 'UTC')
  const fields = { categoryId: 'study', note: '', source: 'manual' as const, timing: 'actual' as const }
  state.records.push({ ...fields, id: 'sunday', title: '周日过夜阅读', startAt: '2026-04-05T23:55:00Z', endAt: '2026-04-06T00:05:00Z' })
  for (let i = 0; i < 21; i++) {
    const from = Date.UTC(2026, 3, 8, 10, i * 2)
    state.records.push({ ...fields, id: 'note-' + i, title: '读书札记 ' + (i + 1), startAt: new Date(from).toISOString(), endAt: new Date(from + 60000).toISOString() })
  }
  await restoreForTest(page, state)
  await page.goto('/#/weekly?date=2026-04-08')
  const panel = page.locator('.panel').filter({ has: page.getByRole('heading', { name: '本周时间分配' }) })
  const study = panel.getByRole('button', { name: /学习/ })
  await study.click()
  await expect(study).toContainText('26 分钟')
  await expect(panel.getByRole('link')).toHaveCount(20)
  await panel.getByRole('button', { name: '显示更早的行动' }).click()
  const old = panel.getByRole('link', { name: /周日过夜阅读/ })
  await expect(old).toContainText('5 分钟')
  await old.click()
  await page.getByRole('button', { name: '编辑', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('名称', { exact: true }).fill('过夜读书笔记')
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  await expect(dialog).toBeHidden()
  await page.reload()
  await page.locator('.back-link').click()
  const renamed = panel.getByRole('link', { name: /过夜读书笔记/ })
  await expect(renamed).toBeFocused()
  await expect(panel.getByRole('link')).toHaveCount(22)
  await renamed.click()
  await page.getByRole('button', { name: '删除', exact: true }).click()
  await page.getByRole('button', { name: '确认', exact: true }).click()
  await expect(study).toBeFocused()
  await expect(study).toContainText('21 分钟')
  await expect(panel.getByRole('link')).toHaveCount(21)
})

test('English week shows both repeated local hours and removing the last source restores a readable empty panel', async ({ page }) => {
  const state = emptyWorkspace('3.2.6', '2026-11-01T07:00:00Z', 'America/New_York')
  state.preferences.locale = 'en-US'
  state.records.push({ id: 'fold', title: 'Night reading', categoryId: 'study', note: '', source: 'manual', timing: 'actual',
    startAt: '2026-11-01T05:30:00.000Z', endAt: '2026-11-01T06:30:00.000Z' })
  await restoreForTest(page, state)
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/#/weekly?date=2026-11-01')
  const study = page.getByRole('button', { name: /Study.*1 h/ })
  await study.click()
  const link = page.getByRole('link', { name: /Night reading/ })
  await expect(link).toContainText('GMT-4')
  await expect(link).toContainText('GMT-5')
  await link.click()
  await page.getByRole('button', { name: 'Delete', exact: true }).click()
  await page.getByRole('button', { name: 'Confirm', exact: true }).click()
  const empty = page.locator('.panel').filter({ has: page.getByRole('heading', { name: 'Time by category' }) })
  await expect(empty.getByRole('link')).toHaveCount(0)
  await expect(empty.locator('[tabindex="-1"]')).toBeFocused()
})
