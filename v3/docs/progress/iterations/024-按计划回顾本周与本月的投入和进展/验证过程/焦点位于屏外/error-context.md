# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: period-plans.spec.ts >> pages plans and logs in a narrow English report and reopens the original row from a reloaded plan
- Location: tests/browser/period-plans.spec.ts:70:1

# Error details

```
Error: expect(locator).toBeInViewport() failed

Locator:  locator('[data-log-id="10-12"]')
Expected: in viewport
Received: viewport ratio 0
Timeout:  10000ms

Call log:
  - Expect "toBeInViewport" locator('[data-log-id="10-12"]') with timeout 10000ms
  - waiting for locator('[data-log-id="10-12"]')
    24 × locator resolved to <div tabindex="-1" class="log-entry" data-v-b5fa62c3="" data-log-id="10-12" data-selected="true">…</div>
       - unexpected value "viewport ratio 0"

```

```yaml
- text: November 30, 2026 · 16:48
- button "More actions"
- paragraph: Note 12
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test'
  2   | import { emptyWorkspace } from '../../src/domain/initial'
  3   | import type { Plan, TimeRecord } from '../../src/domain/models'
  4   | import { exportForTest, restoreForTest } from '../helpers/workspace-archive'
  5   |
  6   | const at = '2026-12-01T03:00:00Z'
  7   | function plan(id: string, title: string): Plan {
  8   |   return { id, title, description: '', createdAt: at, updatedAt: at, nodes: [], logs: [] }
  9   | }
  10  | function time(id: string, title: string, planId: string | undefined, startAt: string, endAt: string): TimeRecord {
  11  |   return { id, title, planId, startAt, endAt, categoryId: 'work', timing: 'actual', source: 'manual', note: '' }
  12  | }
  13  |
  14  | test('reads one archived untimed plan and another plan’s clipped sources, then restores exact log and record focus', async ({ page }, info) => {
  15  |   const ws = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  16  |   const a = plan('proof','年刊校样'), b = plan('move','准备搬家')
  17  |   b.archivedAt = at
  18  |   b.logs.push({ id: 'move /#%', kind: 'progress', content: '已约好看房', occurredAt: at, recordIds: [], timePrecision: 'date' })
  19  |   a.logs.push({ id: 'timed', kind: 'completion', content: '校样确认', occurredAt: at, recordIds: ['first'] })
  20  |   const first = time('first','校正文','proof','2026-11-30T15:50:00Z','2026-11-30T16:20:00Z')
  21  |   first.logId = 'timed'
  22  |   const ref = time('ref #/%','核图表','proof','2026-11-30T16:10:00Z','2026-11-30T16:30:00Z')
  23  |   ref.timing = 'confirmed-reference'
  24  |   ws.plans.push(a, b, plan('idle','明年再做'))
  25  |   ws.records.push(first, ref, time('solo','邮件',undefined,'2026-11-30T16:20:00Z','2026-11-30T16:40:00Z'))
  26  |   await restoreForTest(page, ws)
  27  |   await page.setViewportSize({ width: 390, height: 844 })
  28  |   await page.goto('/#/monthly?month=2026-12')
  29  |   const panel = page.locator('.panel').filter({ has: page.getByRole('heading', { name: '按计划回顾' }) })
  30  |   await expect(page.locator('.stat-value').first()).toHaveText('40 分钟')
  31  |   await expect(panel.locator('.report-plan-toggle')).toHaveCount(2)
  32  |   const moving = panel.getByRole('button', { name: /准备搬家/ })
  33  |   await expect(moving).toContainText('0 分钟')
  34  |   await expect(moving).toContainText('未计时 1 条')
  35  |   await expect(moving).toContainText('已归档')
  36  |   await moving.click()
  37  |   const log = panel.getByRole('link', { name: /已约好看房/ })
  38  |   await expect(log).toContainText('进展 · 未计时')
  39  |   await expect(log).not.toContainText('11:00')
  40  |   await log.press('Enter')
  41  |   await expect(page.locator('[data-log-id="move /#%"]')).toBeFocused()
  42  |   await page.reload()
  43  |   await page.locator('#plan-back').click()
  44  |   await expect(log).toBeFocused()
  45  |   const proof = panel.getByRole('button', { name: /年刊校样/ })
  46  |   await expect(proof).toContainText('30 分钟')
  47  |   await proof.click()
  48  |   await expect(panel.getByRole('link', { name: /校样确认/ })).toContainText('完成')
  49  |   await panel.getByRole('button', { name: '用时来源 2 条' }).click()
  50  |   await expect(panel).toContainText('其中 20 分钟 来自已确认的参考区间')
  51  |   await expect(panel).toContainText('重叠用时已扣除 10 分钟')
  52  |   await expect(panel.getByRole('link', { name: /校正文/ })).toContainText('仅计入本期区间')
  53  |   const chart = panel.getByRole('link', { name: /核图表/ })
  54  |   await expect(chart).toContainText('已确认参考区间')
  55  |   await expect(panel.getByText('邮件')).toHaveCount(0)
  56  |   await page.locator('.toast').waitFor({ state: 'hidden' })
  57  |   await panel.screenshot({ path: info.outputPath('plan-month.png') })
  58  |   await chart.click()
  59  |   await expect(page.getByRole('heading', { level: 1 })).toHaveText('核图表')
  60  |   await page.locator('.back-link').click()
  61  |   await expect(chart).toBeFocused()
  62  |   await page.getByRole('button', { name: '上个月', exact: true }).click()
  63  |   await expect(proof).toHaveAttribute('aria-expanded', 'false')
  64  |   await expect(proof).toContainText('10 分钟')
  65  |   const saved = await exportForTest(page)
  66  |   expect(saved.records).toEqual(ws.records)
  67  |   expect(saved.plans).toEqual(ws.plans)
  68  | })
  69  |
  70  | test('pages plans and logs in a narrow English report and reopens the original row from a reloaded plan', async ({ page }, info) => {
  71  |   const ws = emptyWorkspace('3.2.6', at, 'UTC')
  72  |   ws.preferences.locale = 'en-US'
  73  |   for (let i=1; i<=11; i++) {
  74  |     const item = plan('p'+i, 'Plan '+i)
  75  |     const count = i === 10 ? 14 : 1
  76  |     for (let n=0; n<count; n++) item.logs.push({ id: i+'-'+n, content: 'Note '+n, kind: 'progress', recordIds: [],
  77  |       occurredAt: new Date(Date.parse(at) - i * 3_600_000 - n * 60_000).toISOString() })
  78  |     ws.plans.push(item)
  79  |   }
  80  |   await restoreForTest(page, ws)
  81  |   await page.setViewportSize({ width: 320, height: 710 })
  82  |   await page.goto('/#/weekly?date=2026-12-02')
  83  |   const panel = page.locator('.plan-review')
  84  |   await expect(panel.locator('.report-plan-toggle')).toHaveCount(8)
  85  |   await panel.getByRole('button', { name: 'Show more plans' }).click()
  86  |   await expect(panel.getByRole('button', { name: /Plan 9\b/ })).toBeFocused()
  87  |   await panel.getByRole('button', { name: /Plan 10\b/ }).click()
  88  |   await expect(panel.getByRole('link')).toHaveCount(12)
  89  |   await panel.locator('.plan-evidence > button').click()
  90  |   const note = panel.getByRole('link', { name: /^Note 12\b/ })
  91  |   await expect(note).toBeFocused()
  92  |   await note.click()
  93  |   const original = page.locator('[data-log-id="10-12"]')
  94  |   await expect(original).toBeFocused()
> 95  |   await expect(original).toBeInViewport()
      |                          ^ Error: expect(locator).toBeInViewport() failed
  96  |   await page.reload()
  97  |   await page.locator('#plan-back').click()
  98  |   await expect(note).toBeFocused()
  99  |   await expect(note).toBeInViewport()
  100 |   await expect(panel.getByRole('link')).toHaveCount(14)
  101 |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
  102 |   await note.screenshot({ path: info.outputPath('english-log.png') })
  103 |   await page.goto('/#/weekly?date=2026-12-02&plan=p10')
  104 |   await expect(panel.getByRole('link').first()).toBeVisible()
  105 |   await page.goto('/#/weekly?date=2026-12-02&plan=x&plan=y&evidencePage=wrong')
  106 |   await expect(panel.getByRole('link')).toHaveCount(0)
  107 | })
  108 |
  109 | test('separates both repeated hours and restores the period panel after deletion of its last source', async ({ page }) => {
  110 |   const ws = emptyWorkspace('3.2.6', at, 'America/New_York')
  111 |   ws.preferences.locale = 'en-US'
  112 |   ws.plans.push(plan('night', 'Night reading'))
  113 |   ws.records.push(time('clock','Night shift','night','2026-11-01T05:30:00Z','2026-11-01T06:30:00Z'))
  114 |   await restoreForTest(page, ws)
  115 |   await page.goto('/#/weekly?date=2026-11-01')
  116 |   const panel = page.locator('.plan-review')
  117 |   await panel.getByRole('button', { name: /Night reading/ }).click()
  118 |   const clock = panel.getByRole('link', { name: /Night shift/ })
  119 |   await expect(clock).toContainText('GMT-4')
  120 |   await expect(clock).toContainText('GMT-5')
  121 |   await clock.click()
  122 |   await page.getByRole('button', { name: 'Delete', exact: true }).click()
  123 |   await page.getByRole('button', { name: 'Confirm', exact: true }).click()
  124 |   await expect(panel).toContainText('No plan logs or linked time in this period.')
  125 |   await expect(panel).toBeFocused()
  126 |   await page.reload()
  127 |   await expect(panel).toBeFocused()
  128 | })
  129 |
```