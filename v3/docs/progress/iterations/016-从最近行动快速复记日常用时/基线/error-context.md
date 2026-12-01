# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: recent-actions.spec.ts >> reuses only the name and category of a recent commute when recording another day
- Location: tests/browser/recent-actions.spec.ts:5:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('dialog').getByRole('button', { name: /地铁通勤/ })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('dialog').getByRole('button', { name: /地铁通勤/ }) with timeout 10000ms
  - waiting for getByRole('dialog').getByRole('button', { name: /地铁通勤/ })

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
    - option "工作"
    - option "学习"
    - option "生活" [selected]
    - option "休息"
    - option "运动"
    - option "出行"
    - option "＋新建时间类别"
  - text: 开始时间
  - textbox "开始时间"
  - text: 结束时间
  - textbox "结束时间": 2026-04-09T03:43
  - text: 本次实际用时 · 分钟
  - spinbutton "本次实际用时 · 分钟"
  - paragraph: 上次观测之后约 1123 分钟，仅供参考；任务可能穿插进行。
  - button "将参考区间填入表单"
  - button "取消"
  - button "保存"
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test'
  2  | import { emptyWorkspace } from '../../src/domain/initial'
  3  | import { exportForTest, restoreForTest } from '../helpers/workspace-archive'
  4  |
  5  | test('reuses only the name and category of a recent commute when recording another day', async ({ page }) => {
  6  |   const at = '2026-04-08T01:00:00Z'
  7  |   const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  8  |   state.categories.push({ id: 'travel', name: '出行', color: '#337070', icon: 'time', difficulty: 0 })
  9  |   const original = { id: 'morning', title: '地铁通勤', categoryId: 'travel', note: '昨天绕路取书', timing: 'actual' as const,
  10 |     source: 'manual' as const, startAt: '2026-04-08T00:35:00Z', endAt: at }
  11 |   state.records.push(original)
  12 |   await restoreForTest(page, state)
  13 |   await page.goto('/#/time?date=2026-04-09')
  14 |   await page.locator('.app-topbar').getByRole('button', { name: '记录行动' }).click()
  15 |   const dialog = page.getByRole('dialog')
  16 |   const reuse = dialog.getByRole('button', { name: /地铁通勤/ })
> 17 |   await expect(reuse).toBeVisible()
     |                       ^ Error: expect(locator).toBeVisible() failed
  18 |   await expect(reuse).toContainText('出行')
  19 |   await reuse.click()
  20 |   await expect(dialog.getByLabel('名称', { exact: true })).toHaveValue('地铁通勤')
  21 |   await expect(dialog.getByLabel('时间类别')).toHaveValue('travel')
  22 |   await expect(dialog.getByLabel('这次做了什么？')).toHaveValue('')
  23 |   await expect(dialog.getByLabel('开始时间')).toHaveValue('')
  24 |   await expect(dialog.getByLabel('结束时间')).toHaveValue(/^2026-04-09T/)
  25 |   await dialog.getByLabel('结束时间').fill('2026-04-09T08:50')
  26 |   await dialog.getByLabel('开始时间').fill('2026-04-09T08:32')
  27 |   await dialog.getByLabel('这次做了什么？').fill('今天走了直达线')
  28 |   await dialog.getByRole('button', { name: '保存' }).click()
  29 |   await expect(dialog).toBeHidden()
  30 |   const saved = await exportForTest(page)
  31 |   expect(saved.records).toHaveLength(2)
  32 |   expect(saved.records.find(record => record.id === original.id)).toMatchObject(original)
  33 |   expect(saved.records.find(record => record.id !== original.id)).toMatchObject({ title: '地铁通勤', categoryId: 'travel',
  34 |     startAt: '2026-04-09T00:32:00.000Z', endAt: '2026-04-09T00:50:00.000Z', note: '今天走了直达线', timing: 'actual' })
  35 | })
  36 |
```
