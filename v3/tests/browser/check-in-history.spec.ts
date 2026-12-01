import { expect, test } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'
import { exportForTest, restoreForTest } from '../helpers/workspace-archive'

test('compares the previous six complete weeks and opens the selected habit in an older week', async ({ page }, info) => {
  const now = '2026-12-02T05:00:00Z', state = emptyWorkspace('3.2.6', now, 'Asia/Shanghai')
  await page.clock.setFixedTime(new Date(now))
  state.checkIns = [{ kind: 'category', targetId: 'life', daysPerWeek: 2 }, { kind: 'category', targetId: 'study', daysPerWeek: 3 }]
  const days = ['2026-12-01', '2026-11-23', '2026-11-24', '2026-11-26', '2026-11-16', '2026-11-18', '2026-11-09', '2026-11-10', '2026-11-12']
  state.records = days.map(day => ({ id: day, title: '早读', categoryId: 'study', note: '', source: 'manual', timing: 'actual',
    startAt: day + 'T00:00:00Z', endAt: day + 'T00:20:00Z' }))
  await restoreForTest(page, state)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/check-ins?date=2026-12-02')
  const study = page.locator('.panel').filter({ has: page.getByRole('heading', { name: '学习', exact: true }) })
  const expand = study.getByRole('button', { name: '过去六周 · 学习', exact: true })
  await expect(expand).toBeVisible()
  await expand.focus()
  await expand.press('Enter')
  await expect(expand).toHaveAttribute('aria-expanded', 'true')
  const trend = study.getByRole('list', { name: '过去六周的打卡天数' })
  await expect(trend.getByRole('link')).toHaveCount(6)
  const rows = trend.getByRole('link')
  for (const [index, count] of [3, 2, 3, 0, 0, 0].entries()) await expect(rows.nth(index)).toContainText(count + ' / 3 天')
  await expect(study).toContainText('按当前每周目标回看')
  await expect(page.locator('.toast')).toHaveCount(0)
  await trend.evaluate(node => node.scrollIntoView({ block: 'center' }))
  await trend.screenshot({ path: info.outputPath('six-weeks-study.png') })
  await rows.nth(1).click()
  await expect(page).toHaveURL(/date=2026-11-16/)
  await expect(study.locator('.checkin-day.credited')).toHaveCount(2)
  await expect(expand).toBeFocused()
  const evidence = study.getByRole('link', { name: /2026-11-18.*早读/ })
  await evidence.click()
  await expect(page.getByRole('heading', { name: '早读', exact: true })).toBeVisible()
  await page.reload()
  await page.locator('.back-link').click()
  await expect(evidence).toBeFocused()
  const saved = await exportForTest(page)
  expect(saved.records).toEqual(state.records)
  expect(saved.checkIns).toEqual(state.checkIns)
})
