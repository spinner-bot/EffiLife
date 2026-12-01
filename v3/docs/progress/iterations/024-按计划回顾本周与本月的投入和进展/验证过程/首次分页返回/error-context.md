# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: period-plans.spec.ts >> pages plans and logs in a narrow English report and reopens the original row from a reloaded plan
- Location: tests/browser/period-plans.spec.ts:70:1

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: locator.click: Test timeout of 60000ms exceeded.
Call log:
  - waiting for locator('#plan-back')

```

# Page snapshot

```yaml
- generic [ref=f2e2]:
  - link "Skip to main content" [ref=f2e3] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=f2e4]:
    - complementary "Main navigation" [ref=f2e5]:
      - navigation "Main navigation" [ref=f2e6]:
        - link "Overview" [ref=f2e7] [cursor=pointer]:
          - /url: "#/"
        - link "Plans" [ref=f2e14] [cursor=pointer]:
          - /url: "#/plans"
        - link "Time" [ref=f2e18] [cursor=pointer]:
          - /url: "#/time"
        - link "Inbox" [ref=f2e23] [cursor=pointer]:
          - /url: "#/todos"
        - link "More" [ref=f2e28] [cursor=pointer]:
          - /url: "#/more"
    - generic [ref=f2e34]:
      - banner [ref=f2e35]:
        - link "EffiLife" [ref=f2e36] [cursor=pointer]:
          - /url: "#/"
        - time [ref=f2e37]: Tuesday, Dec 1
        - generic [ref=f2e38]:
          - link "Inbox, 0 unread" [ref=f2e39] [cursor=pointer]:
            - /url: "#/inbox"
          - button "Record activity" [ref=f2e43] [cursor=pointer]
      - main [ref=f2e45]:
        - generic [ref=f2e46]:
          - generic [ref=f2e47]:
            - link "Back" [ref=f2e48] [cursor=pointer]:
              - /url: "#/"
            - heading "Weekly review" [level=1] [ref=f2e51]
            - paragraph [ref=f2e52]: November 30, 2026 — December 6, 2026
          - generic [ref=f2e54]:
            - link "Monthly review" [ref=f2e55] [cursor=pointer]:
              - /url: "#/monthly?month=2026-12&week=2026-12-02"
            - button "Previous week" [ref=f2e56] [cursor=pointer]
            - generic [ref=f2e59]:
              - generic [ref=f2e60]: Date
              - textbox "Date" [ref=f2e61]: 2026-12-02
            - button "Next week" [ref=f2e62] [cursor=pointer]
            - button "This week" [ref=f2e65] [cursor=pointer]
        - generic [ref=f2e66]:
          - generic [ref=f2e67]:
            - generic [ref=f2e69]:
              - paragraph [ref=f2e70]: Recorded time
              - strong [ref=f2e71]: 0 min
            - generic [ref=f2e76]:
              - paragraph [ref=f2e77]: Plan logs
              - strong [ref=f2e78]: "24"
            - generic [ref=f2e83]:
              - paragraph [ref=f2e84]: Completed to-do
              - strong [ref=f2e85]: "0"
          - generic [ref=f2e89]:
            - heading "Recorded time by day" [level=2] [ref=f2e92]
            - generic [ref=f2e93]:
              - generic [ref=f2e94]:
                - link "Mon, 11/30 Logs 21 · To-dos done 0 0 min" [ref=f2e95] [cursor=pointer]:
                  - /url: "#/time?date=2026-11-30&week=2026-12-02"
                  - generic [ref=f2e96]:
                    - text: Mon, 11/30
                    - generic [ref=f2e97]: Logs 21 · To-dos done 0
                  - strong [ref=f2e99]: 0 min
                - link "Tue, 12/1 Logs 3 · To-dos done 0 0 min" [ref=f2e102] [cursor=pointer]:
                  - /url: "#/time?date=2026-12-01&week=2026-12-02"
                  - generic [ref=f2e103]:
                    - text: Tue, 12/1
                    - generic [ref=f2e104]: Logs 3 · To-dos done 0
                  - strong [ref=f2e106]: 0 min
                - link "Wed, 12/2 0 min" [ref=f2e109] [cursor=pointer]:
                  - /url: "#/time?date=2026-12-02&week=2026-12-02"
                  - generic [ref=f2e110]: Wed, 12/2
                  - strong [ref=f2e112]: 0 min
                - link "Thu, 12/3 0 min" [ref=f2e115] [cursor=pointer]:
                  - /url: "#/time?date=2026-12-03&week=2026-12-02"
                  - generic [ref=f2e116]: Thu, 12/3
                  - strong [ref=f2e118]: 0 min
                - link "Fri, 12/4 0 min" [ref=f2e121] [cursor=pointer]:
                  - /url: "#/time?date=2026-12-04&week=2026-12-02"
                  - generic [ref=f2e122]: Fri, 12/4
                  - strong [ref=f2e124]: 0 min
                - link "Sat, 12/5 0 min" [ref=f2e127] [cursor=pointer]:
                  - /url: "#/time?date=2026-12-05&week=2026-12-02"
                  - generic [ref=f2e128]: Sat, 12/5
                  - strong [ref=f2e130]: 0 min
                - link "Sun, 12/6 0 min" [ref=f2e133] [cursor=pointer]:
                  - /url: "#/time?date=2026-12-06&week=2026-12-02"
                  - generic [ref=f2e134]: Sun, 12/6
                  - strong [ref=f2e136]: 0 min
              - paragraph [ref=f2e139]: Overlapping intervals count once. Untimed progress adds no minutes.
          - generic [ref=f2e141]:
            - heading "Progress and completions" [level=2] [ref=f2e143]
            - button "Show details" [ref=f2e144] [cursor=pointer]
          - generic [ref=f2e145]:
            - heading "Time by category" [level=2] [ref=f2e148]
            - paragraph [ref=f2e150]: No time recorded this week.
          - generic [ref=f2e151]:
            - heading "Review by plan" [level=2] [ref=f2e154]
            - generic [ref=f2e155]:
              - button "Plan 1 Logs · 1 · Untimed · 1 0 min" [ref=f2e157] [cursor=pointer]:
                - generic [ref=f2e158]:
                  - strong [ref=f2e159]: Plan 1
                  - generic [ref=f2e160]: Logs · 1 · Untimed · 1
                - generic [ref=f2e161]: 0 min
              - button "Plan 2 Logs · 1 · Untimed · 1 0 min" [ref=f2e165] [cursor=pointer]:
                - generic [ref=f2e166]:
                  - strong [ref=f2e167]: Plan 2
                  - generic [ref=f2e168]: Logs · 1 · Untimed · 1
                - generic [ref=f2e169]: 0 min
              - button "Plan 3 Logs · 1 · Untimed · 1 0 min" [ref=f2e173] [cursor=pointer]:
                - generic [ref=f2e174]:
                  - strong [ref=f2e175]: Plan 3
                  - generic [ref=f2e176]: Logs · 1 · Untimed · 1
                - generic [ref=f2e177]: 0 min
              - button "Plan 4 Logs · 1 · Untimed · 1 0 min" [ref=f2e181] [cursor=pointer]:
                - generic [ref=f2e182]:
                  - strong [ref=f2e183]: Plan 4
                  - generic [ref=f2e184]: Logs · 1 · Untimed · 1
                - generic [ref=f2e185]: 0 min
              - button "Plan 5 Logs · 1 · Untimed · 1 0 min" [ref=f2e189] [cursor=pointer]:
                - generic [ref=f2e190]:
                  - strong [ref=f2e191]: Plan 5
                  - generic [ref=f2e192]: Logs · 1 · Untimed · 1
                - generic [ref=f2e193]: 0 min
              - button "Plan 6 Logs · 1 · Untimed · 1 0 min" [ref=f2e197] [cursor=pointer]:
                - generic [ref=f2e198]:
                  - strong [ref=f2e199]: Plan 6
                  - generic [ref=f2e200]: Logs · 1 · Untimed · 1
                - generic [ref=f2e201]: 0 min
              - button "Plan 7 Logs · 1 · Untimed · 1 0 min" [ref=f2e205] [cursor=pointer]:
                - generic [ref=f2e206]:
                  - strong [ref=f2e207]: Plan 7
                  - generic [ref=f2e208]: Logs · 1 · Untimed · 1
                - generic [ref=f2e209]: 0 min
              - button "Plan 8 Logs · 1 · Untimed · 1 0 min" [ref=f2e213] [cursor=pointer]:
                - generic [ref=f2e214]:
                  - strong [ref=f2e215]: Plan 8
                  - generic [ref=f2e216]: Logs · 1 · Untimed · 1
                - generic [ref=f2e217]: 0 min
              - button "Plan 9 Logs · 1 · Untimed · 1 0 min" [ref=f2e221] [cursor=pointer]:
                - generic [ref=f2e222]:
                  - strong [ref=f2e223]: Plan 9
                  - generic [ref=f2e224]: Logs · 1 · Untimed · 1
                - generic [ref=f2e225]: 0 min
              - generic [ref=f2e228]:
                - button "Plan 10 Logs · 14 · Untimed · 14 0 min" [expanded] [ref=f2e229] [cursor=pointer]:
                  - generic [ref=f2e230]:
                    - strong [ref=f2e231]: Plan 10
                    - generic [ref=f2e232]: Logs · 14 · Untimed · 14
                  - generic [ref=f2e233]: 0 min
                - generic [ref=f2e237]:
                  - link "Note 0 November 30, 2026 · 17:00 · Progress · Untimed" [ref=f2e238] [cursor=pointer]:
                    - /url: "#/plans/p10?from=plan-report&report=/weekly?date=2026-12-02%26planPage=2%26plan=p10%26planView=logs%26evidencePage=2%23plan-evidence-log-10-0&log=10-0"
                    - strong [ref=f2e239]: Note 0
                    - generic [ref=f2e240]: November 30, 2026 · 17:00 · Progress · Untimed
                  - link "Note 1 November 30, 2026 · 16:59 · Progress · Untimed" [ref=f2e241] [cursor=pointer]:
                    - /url: "#/plans/p10?from=plan-report&report=/weekly?date=2026-12-02%26planPage=2%26plan=p10%26planView=logs%26evidencePage=2%23plan-evidence-log-10-1&log=10-1"
                    - strong [ref=f2e242]: Note 1
                    - generic [ref=f2e243]: November 30, 2026 · 16:59 · Progress · Untimed
                  - link "Note 2 November 30, 2026 · 16:58 · Progress · Untimed" [ref=f2e244] [cursor=pointer]:
                    - /url: "#/plans/p10?from=plan-report&report=/weekly?date=2026-12-02%26planPage=2%26plan=p10%26planView=logs%26evidencePage=2%23plan-evidence-log-10-2&log=10-2"
                    - strong [ref=f2e245]: Note 2
                    - generic [ref=f2e246]: November 30, 2026 · 16:58 · Progress · Untimed
                  - link "Note 3 November 30, 2026 · 16:57 · Progress · Untimed" [ref=f2e247] [cursor=pointer]:
                    - /url: "#/plans/p10?from=plan-report&report=/weekly?date=2026-12-02%26planPage=2%26plan=p10%26planView=logs%26evidencePage=2%23plan-evidence-log-10-3&log=10-3"
                    - strong [ref=f2e248]: Note 3
                    - generic [ref=f2e249]: November 30, 2026 · 16:57 · Progress · Untimed
                  - link "Note 4 November 30, 2026 · 16:56 · Progress · Untimed" [ref=f2e250] [cursor=pointer]:
                    - /url: "#/plans/p10?from=plan-report&report=/weekly?date=2026-12-02%26planPage=2%26plan=p10%26planView=logs%26evidencePage=2%23plan-evidence-log-10-4&log=10-4"
                    - strong [ref=f2e251]: Note 4
                    - generic [ref=f2e252]: November 30, 2026 · 16:56 · Progress · Untimed
                  - link "Note 5 November 30, 2026 · 16:55 · Progress · Untimed" [ref=f2e253] [cursor=pointer]:
                    - /url: "#/plans/p10?from=plan-report&report=/weekly?date=2026-12-02%26planPage=2%26plan=p10%26planView=logs%26evidencePage=2%23plan-evidence-log-10-5&log=10-5"
                    - strong [ref=f2e254]: Note 5
                    - generic [ref=f2e255]: November 30, 2026 · 16:55 · Progress · Untimed
                  - link "Note 6 November 30, 2026 · 16:54 · Progress · Untimed" [ref=f2e256] [cursor=pointer]:
                    - /url: "#/plans/p10?from=plan-report&report=/weekly?date=2026-12-02%26planPage=2%26plan=p10%26planView=logs%26evidencePage=2%23plan-evidence-log-10-6&log=10-6"
                    - strong [ref=f2e257]: Note 6
                    - generic [ref=f2e258]: November 30, 2026 · 16:54 · Progress · Untimed
                  - link "Note 7 November 30, 2026 · 16:53 · Progress · Untimed" [ref=f2e259] [cursor=pointer]:
                    - /url: "#/plans/p10?from=plan-report&report=/weekly?date=2026-12-02%26planPage=2%26plan=p10%26planView=logs%26evidencePage=2%23plan-evidence-log-10-7&log=10-7"
                    - strong [ref=f2e260]: Note 7
                    - generic [ref=f2e261]: November 30, 2026 · 16:53 · Progress · Untimed
                  - link "Note 8 November 30, 2026 · 16:52 · Progress · Untimed" [ref=f2e262] [cursor=pointer]:
                    - /url: "#/plans/p10?from=plan-report&report=/weekly?date=2026-12-02%26planPage=2%26plan=p10%26planView=logs%26evidencePage=2%23plan-evidence-log-10-8&log=10-8"
                    - strong [ref=f2e263]: Note 8
                    - generic [ref=f2e264]: November 30, 2026 · 16:52 · Progress · Untimed
                  - link "Note 9 November 30, 2026 · 16:51 · Progress · Untimed" [ref=f2e265] [cursor=pointer]:
                    - /url: "#/plans/p10?from=plan-report&report=/weekly?date=2026-12-02%26planPage=2%26plan=p10%26planView=logs%26evidencePage=2%23plan-evidence-log-10-9&log=10-9"
                    - strong [ref=f2e266]: Note 9
                    - generic [ref=f2e267]: November 30, 2026 · 16:51 · Progress · Untimed
                  - link "Note 10 November 30, 2026 · 16:50 · Progress · Untimed" [ref=f2e268] [cursor=pointer]:
                    - /url: "#/plans/p10?from=plan-report&report=/weekly?date=2026-12-02%26planPage=2%26plan=p10%26planView=logs%26evidencePage=2%23plan-evidence-log-10-10&log=10-10"
                    - strong [ref=f2e269]: Note 10
                    - generic [ref=f2e270]: November 30, 2026 · 16:50 · Progress · Untimed
                  - link "Note 11 November 30, 2026 · 16:49 · Progress · Untimed" [ref=f2e271] [cursor=pointer]:
                    - /url: "#/plans/p10?from=plan-report&report=/weekly?date=2026-12-02%26planPage=2%26plan=p10%26planView=logs%26evidencePage=2%23plan-evidence-log-10-11&log=10-11"
                    - strong [ref=f2e272]: Note 11
                    - generic [ref=f2e273]: November 30, 2026 · 16:49 · Progress · Untimed
                  - link "Note 12 November 30, 2026 · 16:48 · Progress · Untimed" [ref=f2e274] [cursor=pointer]:
                    - /url: "#/plans/p10?from=plan-report&report=/weekly?date=2026-12-02%26planPage=2%26plan=p10%26planView=logs%26evidencePage=2%23plan-evidence-log-10-12&log=10-12"
                    - strong [ref=f2e275]: Note 12
                    - generic [ref=f2e276]: November 30, 2026 · 16:48 · Progress · Untimed
                  - link "Note 13 November 30, 2026 · 16:47 · Progress · Untimed" [ref=f2e277] [cursor=pointer]:
                    - /url: "#/plans/p10?from=plan-report&report=/weekly?date=2026-12-02%26planPage=2%26plan=p10%26planView=logs%26evidencePage=2%23plan-evidence-log-10-13&log=10-13"
                    - strong [ref=f2e278]: Note 13
                    - generic [ref=f2e279]: November 30, 2026 · 16:47 · Progress · Untimed
              - button "Plan 11 Logs · 1 · Untimed · 1 0 min" [ref=f2e281] [cursor=pointer]:
                - generic [ref=f2e282]:
                  - strong [ref=f2e283]: Plan 11
                  - generic [ref=f2e284]: Logs · 1 · Untimed · 1
                - generic [ref=f2e285]: 0 min
              - paragraph [ref=f2e288]: Overlapping time is counted once within each plan. Parallel work can appear in more than one plan.
  - iframe [ref=f2e289]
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
  93  |   await page.reload()
> 94  |   await page.locator('#plan-back').click()
      |                                    ^ Error: locator.click: Test timeout of 60000ms exceeded.
  95  |   await expect(note).toBeFocused()
  96  |   await expect(panel.getByRole('link')).toHaveCount(14)
  97  |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
  98  |   await note.screenshot({ path: info.outputPath('english-log.png') })
  99  |   await page.goto('/#/weekly?date=2026-12-02&plan=p10')
  100 |   await expect(panel.getByRole('link').first()).toBeVisible()
  101 |   await page.goto('/#/weekly?date=2026-12-02&plan=x&plan=y&evidencePage=wrong')
  102 |   await expect(panel.getByRole('link')).toHaveCount(0)
  103 | })
  104 |
  105 | test('separates both repeated hours and restores the period panel after deletion of its last source', async ({ page }) => {
  106 |   const ws = emptyWorkspace('3.2.6', at, 'America/New_York')
  107 |   ws.preferences.locale = 'en-US'
  108 |   ws.plans.push(plan('night', 'Night reading'))
  109 |   ws.records.push(time('clock','Night shift','night','2026-11-01T05:30:00Z','2026-11-01T06:30:00Z'))
  110 |   await restoreForTest(page, ws)
  111 |   await page.goto('/#/weekly?date=2026-11-01')
  112 |   const panel = page.locator('.plan-review')
  113 |   await panel.getByRole('button', { name: /Night reading/ }).click()
  114 |   const clock = panel.getByRole('link', { name: /Night shift/ })
  115 |   await expect(clock).toContainText('GMT-4')
  116 |   await expect(clock).toContainText('GMT-5')
  117 |   await clock.click()
  118 |   await page.getByRole('button', { name: 'Delete', exact: true }).click()
  119 |   await page.getByRole('button', { name: 'Confirm', exact: true }).click()
  120 |   await expect(panel).toContainText('No plan logs or linked time in this period.')
  121 |   await expect(panel).toBeFocused()
  122 |   await page.reload()
  123 |   await expect(panel).toBeFocused()
  124 | })
  125 |
```