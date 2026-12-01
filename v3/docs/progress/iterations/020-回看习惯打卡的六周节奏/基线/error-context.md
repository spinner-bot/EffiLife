# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: check-in-history.spec.ts >> compares the previous six complete weeks and opens the selected habit in an older week
- Location: tests/browser/check-in-history.spec.ts:5:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('.panel').filter({ has: getByRole('heading', { name: '学习', exact: true }) }).getByRole('button', { name: '过去六周', exact: true })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('.panel').filter({ has: getByRole('heading', { name: '学习', exact: true }) }).getByRole('button', { name: '过去六周', exact: true }) with timeout 10000ms
  - waiting for locator('.panel').filter({ has: getByRole('heading', { name: '学习', exact: true }) }).getByRole('button', { name: '过去六周', exact: true })

```

```yaml
- link "跳到主要内容":
  - /url: "#main-content"
- complementary "主导航":
  - navigation "主导航":
    - link "总览":
      - /url: "#/"
    - link "计划":
      - /url: "#/plans"
    - link "时间":
      - /url: "#/time"
    - link "待办":
      - /url: "#/todos"
    - link "更多":
      - /url: "#/more"
- banner:
  - link "浪兮效率生活":
    - /url: "#/"
  - time: 12月2日星期三
  - link "收件箱，0 条未读":
    - /url: "#/inbox"
  - button "记录行动"
- main:
  - link "返回":
    - /url: "#/"
  - heading "习惯打卡" [level=1]
  - paragraph: 2026年11月30日 — 12月6日
  - button "上一周"
  - button "本周"
  - button "下一周"
  - button "新建打卡目标"
  - heading "生活" [level=2]
  - paragraph: 时间类别
  - button "更多操作"
  - strong: 0 / 2 天
  - text: 周一
  - button "2026-11-30 · 记录行动": "30"
  - text: 周二
  - button "2026-12-01 · 记录行动": "1"
  - text: 周三
  - button "2026-12-02 · 记录行动": "2"
  - text: 周四
  - button "2026-12-03 · 记录行动" [disabled]: "3"
  - text: 周五
  - button "2026-12-04 · 记录行动" [disabled]: "4"
  - text: 周六
  - button "2026-12-05 · 记录行动" [disabled]: "5"
  - text: 周日
  - button "2026-12-06 · 记录行动" [disabled]: "6"
  - heading "学习" [level=2]
  - paragraph: 时间类别
  - button "更多操作"
  - strong: 1 / 3 天
  - text: 周一
  - button "2026-11-30 · 记录行动": "30"
  - text: 周二
  - link "2026-12-01 · 查看依据 · 早读":
    - /url: "#/time/records/2026-12-01?from=checkins&date=2026-12-02"
  - text: 周三
  - button "2026-12-02 · 记录行动": "2"
  - text: 周四
  - button "2026-12-03 · 记录行动" [disabled]: "3"
  - text: 周五
  - button "2026-12-04 · 记录行动" [disabled]: "4"
  - text: 周六
  - button "2026-12-05 · 记录行动" [disabled]: "5"
  - text: 周日
  - button "2026-12-06 · 记录行动" [disabled]: "6"
- iframe
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test'
  2  | import { emptyWorkspace } from '../../src/domain/initial'
  3  | import { exportForTest, restoreForTest } from '../helpers/workspace-archive'
  4  |
  5  | test('compares the previous six complete weeks and opens the selected habit in an older week', async ({ page }, info) => {
  6  |   const now = '2026-12-02T05:00:00Z', state = emptyWorkspace('3.2.6', now, 'Asia/Shanghai')
  7  |   await page.clock.setFixedTime(new Date(now))
  8  |   state.checkIns = [{ kind: 'category', targetId: 'life', daysPerWeek: 2 }, { kind: 'category', targetId: 'study', daysPerWeek: 3 }]
  9  |   const days = ['2026-12-01', '2026-11-23', '2026-11-24', '2026-11-26', '2026-11-16', '2026-11-18', '2026-11-09', '2026-11-10', '2026-11-12']
  10 |   state.records = days.map(day => ({ id: day, title: '早读', categoryId: 'study', note: '', source: 'manual', timing: 'actual',
  11 |     startAt: day + 'T00:00:00Z', endAt: day + 'T00:20:00Z' }))
  12 |   await restoreForTest(page, state)
  13 |   await page.setViewportSize({ width: 390, height: 844 })
  14 |   await page.goto('/#/check-ins?date=2026-12-02')
  15 |   const study = page.locator('.panel').filter({ has: page.getByRole('heading', { name: '学习', exact: true }) })
  16 |   const expand = study.getByRole('button', { name: '过去六周', exact: true })
> 17 |   await expect(expand).toBeVisible()
     |                        ^ Error: expect(locator).toBeVisible() failed
  18 |   await expand.focus()
  19 |   await expand.press('Enter')
  20 |   await expect(expand).toHaveAttribute('aria-expanded', 'true')
  21 |   const trend = study.getByRole('list', { name: '过去六周的打卡天数' })
  22 |   await expect(trend.getByRole('link')).toHaveCount(6)
  23 |   const rows = trend.getByRole('link')
  24 |   for (const [index, count] of [3, 2, 3, 0, 0, 0].entries()) await expect(rows.nth(index)).toContainText(count + ' / 3 天')
  25 |   await expect(study).toContainText('按当前每周目标回看')
  26 |   await expect(page.locator('.toast')).toHaveCount(0)
  27 |   await trend.evaluate(node => node.scrollIntoView({ block: 'center' }))
  28 |   await trend.screenshot({ path: info.outputPath('six-weeks-study.png') })
  29 |   await rows.nth(1).click()
  30 |   await expect(page).toHaveURL(/date=2026-11-16/)
  31 |   await expect(study.locator('.checkin-day.credited')).toHaveCount(2)
  32 |   await expect(study.getByRole('link', { name: /2026-11-18.*早读/ })).toBeVisible()
  33 |   const saved = await exportForTest(page)
  34 |   expect(saved.records).toEqual(state.records)
  35 |   expect(saved.checkIns).toEqual(state.checkIns)
  36 | })
  37 |
```
