import { test, expect } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'
import type { Plan, TimeRecord } from '../../src/domain/models'
import { exportForTest, restoreForTest } from '../helpers/workspace-archive'

const at = '2026-12-01T03:00:00Z'
function plan(id: string, title: string): Plan {
  return { id, title, description: '', createdAt: at, updatedAt: at, nodes: [], logs: [] }
}
function time(id: string, title: string, planId: string | undefined, startAt: string, endAt: string): TimeRecord {
  return { id, title, planId, startAt, endAt, categoryId: 'work', timing: 'actual', source: 'manual', note: '' }
}

test('reads one archived untimed plan and another plan’s clipped sources, then restores exact log and record focus', async ({ page }, info) => {
  const ws = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  const a = plan('proof','年刊校样'), b = plan('move','准备搬家')
  b.archivedAt = at
  b.logs.push({ id: 'move /#%', kind: 'progress', content: '已约好看房', occurredAt: at, recordIds: [], timePrecision: 'date' })
  a.logs.push({ id: 'timed', kind: 'completion', content: '校样确认', occurredAt: at, recordIds: ['first'] })
  const first = time('first','校正文','proof','2026-11-30T15:50:00Z','2026-11-30T16:20:00Z')
  first.logId = 'timed'
  const ref = time('ref #/%','核图表','proof','2026-11-30T16:10:00Z','2026-11-30T16:30:00Z')
  ref.timing = 'confirmed-reference'
  ws.plans.push(a, b, plan('idle','明年再做'))
  ws.records.push(first, ref, time('solo','邮件',undefined,'2026-11-30T16:20:00Z','2026-11-30T16:40:00Z'))
  await restoreForTest(page, ws)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/monthly?month=2026-12')
  const panel = page.locator('.panel').filter({ has: page.getByRole('heading', { name: '按计划回顾' }) })
  await expect(page.locator('.stat-value').first()).toHaveText('40 分钟')
  await expect(panel.locator('.report-plan-toggle')).toHaveCount(2)
  const moving = panel.getByRole('button', { name: /准备搬家/ })
  await expect(moving).toContainText('0 分钟')
  await expect(moving).toContainText('未计时 1 条')
  await expect(moving).toContainText('已归档')
  await moving.click()
  const log = panel.getByRole('link', { name: /已约好看房/ })
  await expect(log).toContainText('进展 · 未计时')
  await expect(log).not.toContainText('11:00')
  await log.press('Enter')
  await expect(page.locator('[data-log-id="move /#%"]')).toBeFocused()
  await page.reload()
  await page.locator('#plan-back').click()
  await expect(log).toBeFocused()
  const proof = panel.getByRole('button', { name: /年刊校样/ })
  await expect(proof).toContainText('30 分钟')
  await proof.click()
  await expect(panel.getByRole('link', { name: /校样确认/ })).toContainText('完成')
  await panel.getByRole('button', { name: '用时来源 2 条' }).click()
  await expect(panel).toContainText('其中 20 分钟 来自已确认的参考区间')
  await expect(panel).toContainText('重叠用时已扣除 10 分钟')
  await expect(panel.getByRole('link', { name: /校正文/ })).toContainText('仅计入本期区间')
  const chart = panel.getByRole('link', { name: /核图表/ })
  await expect(chart).toContainText('已确认参考区间')
  await expect(panel.getByText('邮件')).toHaveCount(0)
  await page.locator('.toast').waitFor({ state: 'hidden' })
  await panel.screenshot({ path: info.outputPath('plan-month.png') })
  await chart.click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('核图表')
  await page.locator('.back-link').click()
  await expect(chart).toBeFocused()
  await page.getByRole('button', { name: '上个月', exact: true }).click()
  await expect(proof).toHaveAttribute('aria-expanded', 'false')
  await expect(proof).toContainText('10 分钟')
  const saved = await exportForTest(page)
  expect(saved.records).toEqual(ws.records)
  expect(saved.plans).toEqual(ws.plans)
})

test('pages plans and logs in a narrow English report and reopens the original row from a reloaded plan', async ({ page }, info) => {
  const ws = emptyWorkspace('3.2.6', at, 'UTC')
  ws.preferences.locale = 'en-US'
  for (let i=1; i<=11; i++) {
    const item = plan('p'+i, 'Plan '+i)
    const count = i === 10 ? 14 : 1
    for (let n=0; n<count; n++) item.logs.push({ id: i+'-'+n, content: 'Note '+n, kind: 'progress', recordIds: [],
      occurredAt: new Date(Date.parse(at) - i * 3_600_000 - n * 60_000).toISOString() })
    ws.plans.push(item)
  }
  await restoreForTest(page, ws)
  await page.setViewportSize({ width: 320, height: 710 })
  await page.goto('/#/weekly?date=2026-12-02')
  const panel = page.locator('.plan-review')
  await expect(panel.locator('.report-plan-toggle')).toHaveCount(8)
  await panel.getByRole('button', { name: 'Show more plans' }).click()
  await expect(panel.getByRole('button', { name: /Plan 9\b/ })).toBeFocused()
  await panel.getByRole('button', { name: /Plan 10\b/ }).click()
  await expect(panel.getByRole('link')).toHaveCount(12)
  await panel.locator('.plan-evidence > button').click()
  const note = panel.getByRole('link', { name: /^Note 12\b/ })
  await expect(note).toBeFocused()
  await note.click()
  const original = page.locator('[data-log-id="10-12"]')
  await expect(original).toBeFocused()
  await expect(original).toBeInViewport()
  await page.reload()
  await page.locator('#plan-back').click()
  await expect(note).toBeFocused()
  await expect(note).toBeInViewport()
  await expect(panel.getByRole('link')).toHaveCount(14)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
  await note.screenshot({ path: info.outputPath('english-log.png') })
  await page.goto('/#/weekly?date=2026-12-02&plan=p10')
  await expect(panel.getByRole('link').first()).toBeVisible()
  await page.goto('/#/weekly?date=2026-12-02&plan=x&plan=y&evidencePage=wrong')
  await expect(panel.getByRole('link')).toHaveCount(0)
})

test('separates both repeated hours and restores the period panel after deletion of its last source', async ({ page }) => {
  const ws = emptyWorkspace('3.2.6', at, 'America/New_York')
  ws.preferences.locale = 'en-US'
  ws.plans.push(plan('night', 'Night reading'))
  ws.records.push(time('clock','Night shift','night','2026-11-01T05:30:00Z','2026-11-01T06:30:00Z'))
  await restoreForTest(page, ws)
  await page.goto('/#/weekly?date=2026-11-01')
  const panel = page.locator('.plan-review')
  await panel.getByRole('button', { name: /Night reading/ }).click()
  const clock = panel.getByRole('link', { name: /Night shift/ })
  await expect(clock).toContainText('GMT-4')
  await expect(clock).toContainText('GMT-5')
  await clock.click()
  await page.getByRole('button', { name: 'Delete', exact: true }).click()
  await page.getByRole('button', { name: 'Confirm', exact: true }).click()
  await expect(panel).toContainText('No plan logs or linked time in this period.')
  await expect(panel).toBeFocused()
  await page.reload()
  await expect(panel).toBeFocused()
})
