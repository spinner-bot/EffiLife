# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: check-ins.spec.ts >> credits existing actions, backfills a category and counts log-only progress toward a plan goal
- Location: tests/browser/check-ins.spec.ts:4:1

# Error details

```
Error: expect(locator).toHaveValue(expected) failed

Locator: getByRole('dialog').getByLabel('时间类别', { exact: true })
Expected: "custom"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveValue" getByRole('dialog').getByLabel('时间类别', { exact: true }) with timeout 10000ms
  - waiting for getByRole('dialog').getByLabel('时间类别', { exact: true })

```

```yaml
- dialog "记录一次行动":
  - heading "记录一次行动" [level=2]
  - paragraph: 时间与进展，一次留下。
  - button "关闭"
  - text: 关联事项
  - combobox "关联事项":
    - option "独立生活记录" [selected]
  - text: 名称
  - textbox "名称"
  - text: 这次做了什么？
  - textbox "这次做了什么？":
    - /placeholder: 留下这次行动或进展…
  - text: 时间类别
  - combobox "时间类别":
    - option "自主学习" [selected]
    - option "＋新建时间类别"
  - text: 开始时间
  - textbox "开始时间"
  - text: 结束时间
  - textbox "结束时间": 2026-12-01T16:30
  - text: 本次实际用时 · 分钟
  - spinbutton "本次实际用时 · 分钟"
  - paragraph: 上次观测之后约 1440 分钟，仅供参考；任务可能穿插进行。
  - button "将参考区间填入表单"
  - button "取消"
  - button "保存"
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test'
  2  | import { emptyWorkspace } from '../../src/domain/initial'
  3  |
  4  | test('credits existing actions, backfills a category and counts log-only progress toward a plan goal', async ({ page }, info) => {
  5  |   const at = '2026-12-02T08:30:00Z'
  6  |   await page.clock.setFixedTime(new Date(at))
  7  |   const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  8  |   state.categories = [{ id: 'custom', name: '自主学习', color: '#377863', icon: 'book', difficulty: 3 }]
  9  |   state.plans.push({ id: 'language', title: '语言练习', categoryId: 'custom', description: '', createdAt: at, updatedAt: at, nodes: [], logs: [] })
  10 |   state.records.push({ id: 'older', title: '背单词', categoryId: 'custom', note: '', startAt: '2026-11-30T08:00:00Z', endAt: '2026-11-30T08:30:00Z', timing: 'actual', source: 'manual' })
  11 |   await page.goto('/#/more/settings')
  12 |   await page.getByLabel('导入存档').setInputFiles({ name: 'legacy-workspace.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  13 |   await page.getByRole('dialog').getByRole('button', { name: '确认替换并导入' }).click()
  14 |   await expect(page.getByRole('dialog')).not.toBeVisible()
  15 |   await page.goto('/#/')
  16 |   await page.getByRole('link', { name: '习惯打卡' }).click()
  17 |   for (const [value, days] of [['category:custom', '2'], ['plan:language', '1']] as const) {
  18 |     await page.getByRole('button', { name: '新建打卡目标' }).click()
  19 |     const editor = page.getByRole('dialog')
  20 |     await editor.getByRole('combobox').selectOption(value)
  21 |     await editor.getByRole('spinbutton').fill(days)
  22 |     await editor.getByRole('button', { name: '保存' }).click()
  23 |     await expect(editor).not.toBeVisible()
  24 |   }
  25 |   const category = page.locator('.panel').filter({ has: page.getByRole('heading', { name: '自主学习' }) })
  26 |   const plan = page.locator('.panel').filter({ has: page.getByRole('heading', { name: '语言练习' }) })
  27 |   await expect(category).toContainText('1 / 2 天')
  28 |   await category.getByRole('button', { name: '2026-12-01 · 记录行动' }).click()
  29 |   const dialog = page.getByRole('dialog')
> 30 |   await expect(dialog.getByLabel('时间类别', { exact: true })).toHaveValue('custom')
     |                                                            ^ Error: expect(locator).toHaveValue(expected) failed
  31 |   await expect(dialog.getByLabel('结束时间')).toHaveValue(/^2026-12-01T/)
  32 |   await dialog.getByLabel('名称', { exact: true }).fill('读一篇文章')
  33 |   await dialog.getByRole('spinbutton').fill('20')
  34 |   await dialog.getByRole('button', { name: '保存' }).click()
  35 |   await expect(category).toContainText('本周已达标')
  36 |   await category.getByRole('link', { name: /2026-12-01.*读一篇文章/ }).click()
  37 |   await expect(page.getByRole('heading', { level: 1 })).toHaveText('读一篇文章')
  38 |   await page.getByRole('link', { name: '返回', exact: true }).click()
  39 |   await plan.getByRole('button', { name: '2026-12-02 · 记录行动' }).click()
  40 |   await dialog.getByLabel('这次做了什么？').fill('跟读新闻')
  41 |   await dialog.getByRole('checkbox').first().uncheck()
  42 |   await dialog.getByRole('button', { name: '保存' }).click()
  43 |   await expect(plan).toContainText('1 / 1 天')
  44 |   await expect(category).toContainText('2 / 2 天')
  45 |   await page.reload()
  46 |   await expect(plan.getByRole('link', { name: /查看依据.*跟读新闻/ })).toBeVisible()
  47 |   await page.setViewportSize({ width: 390, height: 844 })
  48 |   await page.screenshot({ path: info.outputPath('check-in-week.png') })
  49 |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  50 |   await plan.getByRole('link', { name: /跟读新闻/ }).click()
  51 |   await expect(page.locator('.log-entry[data-selected=true]')).toContainText('跟读新闻')
  52 |   await page.getByRole('link', { name: /返回 · 习惯打卡/ }).click()
  53 |   await plan.getByRole('button', { name: '更多操作' }).click()
  54 |   await page.getByRole('menuitem', { name: '删除', exact: true }).click()
  55 |   await page.getByRole('dialog').getByRole('button', { name: '确认', exact: true }).click()
  56 |   await expect(plan).toHaveCount(0)
  57 |   await page.goto('/#/history?q=跟读新闻')
  58 |   await expect(page.locator('.activity-row')).toHaveCount(1)
  59 | })
  60 |
```