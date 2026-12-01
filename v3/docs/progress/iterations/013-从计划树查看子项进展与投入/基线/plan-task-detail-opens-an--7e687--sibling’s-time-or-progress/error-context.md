# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: plan-task-detail.spec.ts >> opens an untimed task from its tree title without including a sibling’s time or progress
- Location: tests/browser/plan-task-detail.spec.ts:5:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('[data-node-id="citations"]').getByRole('link', { name: '核对引文', exact: true })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('[data-node-id="citations"]').getByRole('link', { name: '核对引文', exact: true }) with timeout 10000ms
  - waiting for locator('[data-node-id="citations"]').getByRole('link', { name: '核对引文', exact: true })

```

```yaml
- link "跳到主要内容":
  - /url: "#main-content"
- complementary "主导航":
  - link "浪兮效率生活":
    - /url: "#/"
  - paragraph: 时间与生活，彼此关联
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
  - paragraph: 浪兮效率生活 v3.11.0
- banner:
  - text: 浪兮效率生活 计划
  - time: 12月2日星期三
  - link "收件箱，0 条未读":
    - /url: "#/inbox"
  - button "记录行动"
- main:
  - link "返回 · 计划":
    - /url: "#/plans"
  - heading "春季校样" [level=1]
  - button "设置整个计划的时间类别"
  - button "编辑计划"
  - button "归档"
  - button "记录进展"
  - paragraph: 计划结构
  - strong: 0 / 2
  - paragraph: 执行日志
  - strong: "2"
  - paragraph: 已记录投入
  - strong: 20 分钟
  - heading "计划结构" [level=2]
  - button "添加分组"
  - button "添加子项"
  - button "拖动 核对引文（方向键调整位置与层级）"
  - 'button "标记完成: 核对引文"'
  - paragraph: 工作 核对引文
  - 'button "记录进展: 核对引文"'
  - button "更多操作"
  - button "拖动 核对表格（方向键调整位置与层级）"
  - 'button "标记完成: 核对表格"'
  - paragraph: 工作 核对表格
  - 'button "记录进展: 核对表格"'
  - button "更多操作"
  - paragraph
  - heading "执行日志" [level=2]
  - text: 4月8日 09:20
  - button "更多操作"
  - link "核对表格":
    - /url: "#/plans/publication?task=tables"
  - paragraph: 复核表格数据
  - link "查看时间":
    - /url: "#/time?record=timed&date=2026-04-08"
  - text: 4月8日 09:00
  - button "更多操作"
  - link "核对引文":
    - /url: "#/plans/publication?task=citations"
  - paragraph: 已核对三条出处
- iframe
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test'
  2  | import { emptyWorkspace } from '../../src/domain/initial'
  3  | import { restoreForTest } from '../helpers/workspace-archive'
  4  |
  5  | test('opens an untimed task from its tree title without including a sibling’s time or progress', async ({ page }) => {
  6  |   const at = '2026-04-08T01:00:00Z', state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  7  |   const node = { kind: 'task' as const, description: '', parentId: null, categoryId: 'work', estimatedMinutes: 0 }
  8  |   state.plans.push({ id: 'publication', title: '春季校样', description: '', createdAt: at, updatedAt: at,
  9  |     nodes: [{ ...node, id: 'citations', title: '核对引文', order: 0 }, { ...node, id: 'tables', title: '核对表格', order: 1 }],
  10 |     logs: [{ id: 'log-a', kind: 'progress', occurredAt: at, taskId: 'citations', content: '已核对三条出处', recordIds: [] },
  11 |       { id: 'log-b', kind: 'progress', occurredAt: '2026-04-08T01:20:00Z', taskId: 'tables', content: '复核表格数据', recordIds: ['timed'] }] })
  12 |   state.records.push({ id: 'timed', title: '复核表格数据', note: '', categoryId: 'work', source: 'manual', timing: 'actual', planId: 'publication', taskId: 'tables', logId: 'log-b',
  13 |     startAt: at, endAt: '2026-04-08T01:20:00Z' })
  14 |   await restoreForTest(page, state)
  15 |   await page.goto('/#/plans/publication')
  16 |   const source = page.locator('[data-node-id="citations"]').getByRole('link', { name: '核对引文', exact: true })
> 17 |   await expect(source).toBeVisible()
     |                        ^ Error: expect(locator).toBeVisible() failed
  18 |   await source.click()
  19 |   await expect(page.getByRole('heading', { name: '核对引文', exact: true })).toBeVisible()
  20 |   await expect(page.getByText('已核对三条出处', { exact: true })).toBeVisible()
  21 |   await expect(page.getByText('复核表格数据', { exact: true })).toHaveCount(0)
  22 |   await expect(page.getByText('0 分钟', { exact: true })).toBeVisible()
  23 |   await expect(page.getByText('20 分钟', { exact: true })).toHaveCount(0)
  24 |   await page.reload()
  25 |   await page.getByRole('link', { name: '返回', exact: true }).click()
  26 |   await expect(source).toBeFocused()
  27 | })
  28 |
```
