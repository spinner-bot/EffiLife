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
