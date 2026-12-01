# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: plan-task-search.spec.ts >> locates an imported task whose ID matches the former drag placeholder
- Location: tests/browser/plan-task-search.spec.ts:65:1

# Error details

```
Error: expect(locator).toBeFocused() failed

Locator: locator('.plan-tree').getByRole('link', { name: '审核旧存档编号' })
Expected: focused
Timeout: 2500ms
Error: element(s) not found

Call log:
  - Expect "toBeFocused" locator('.plan-tree').getByRole('link', { name: '审核旧存档编号' }) with timeout 2500ms
  - waiting for locator('.plan-tree').getByRole('link', { name: '审核旧存档编号' })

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
  - paragraph: 浪兮效率生活 v3.20.0
- banner:
  - text: 浪兮效率生活 计划
  - time: 12月2日星期三
  - link "收件箱，0 条未读":
    - /url: "#/inbox"
  - button "记录行动"
- main:
  - link "返回 · 计划":
    - /url: "#/plans"
  - heading "年刊校样" [level=1]
  - button "设置整个计划的时间类别"
  - button "编辑计划"
  - button "归档"
  - button "记录进展"
  - paragraph: 计划结构
  - strong: 1 / 4
  - paragraph: 执行日志
  - strong: "0"
  - paragraph: 已记录投入
  - strong: 0 分钟
  - heading "计划结构" [level=2]
  - button "添加分组"
  - button "添加子项"
  - text: 查找计划子项
  - searchbox "查找计划子项"
  - checkbox "只看未完成"
  - text: 只看未完成
  - button "拖动 正文（方向键调整位置与层级）"
  - button "正文" [expanded]
  - paragraph: 正文
  - button "更多操作"
  - button "拖动 注释（方向键调整位置与层级）"
  - button "注释" [expanded]
  - paragraph: 注释
  - button "更多操作"
  - button "拖动 核对引文（方向键调整位置与层级）"
  - 'button "标记完成: 核对引文"'
  - paragraph:
    - text: 学习
    - link "核对引文":
      - /url: "#/plans/issue/tasks/main%20%2F%23%25"
  - paragraph: 确认作者译名
  - 'button "记录进展: 核对引文"'
  - button "更多操作"
  - button "拖动 附录（方向键调整位置与层级）"
  - button "附录" [expanded]
  - paragraph: 附录
  - button "更多操作"
  - button "拖动 注释（方向键调整位置与层级）"
  - button "注释" [expanded]
  - paragraph: 注释
  - button "更多操作"
  - button "拖动 核对引文（方向键调整位置与层级）"
  - 'button "标记完成: 核对引文"'
  - paragraph:
    - text: 学习
    - link "核对引文":
      - /url: "#/plans/issue/tasks/appendix%20%2F%23%25"
  - paragraph: 确认作者译名
  - 'button "记录进展: 核对引文"'
  - button "更多操作"
  - button "拖动 核对合同（方向键调整位置与层级）"
  - 'button "重新打开: 核对合同" [pressed]'
  - paragraph:
    - text: 工作
    - link "核对合同":
      - /url: "#/plans/issue/tasks/finished"
  - 'button "记录进展: 核对合同"'
  - button "更多操作"
  - text: 松手放置 · 计划最外层
  - paragraph
  - heading "执行日志" [level=2]
  - heading "每次推进，都将在这里积累" [level=3]
- iframe
- status:
  - text: 存档已导入
  - button "关闭"
```

# Test source

```ts
  1   | import { expect, test } from '@playwright/test'
  2   | import { emptyWorkspace } from '../../src/domain/initial'
  3   | import type { Plan, PlanNode } from '../../src/domain/models'
  4   | import { exportForTest, restoreForTest } from '../helpers/workspace-archive'
  5   |
  6   | const at = '2026-12-02T04:00:00Z'
  7   | function fixture() {
  8   |   const ws = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  9   |   const plan: Plan = { id: 'issue', title: '年刊校样', description: '', categoryId: 'work', createdAt: at, updatedAt: at, logs: [], nodes: [] }
  10  |   function add(id: string, title: string, parentId: string | null, extra: Partial<PlanNode> = {}) {
  11  |     plan.nodes.push({ id, title, parentId, kind: 'task', description: '', order: plan.nodes.length, estimatedMinutes: 0, ...extra })
  12  |   }
  13  |   for (const [id, title] of [['main','正文'],['appendix','附录']] as const) {
  14  |     add(id,title,null,{ kind: 'section' }); add(id+'-notes','注释',id,{ kind: 'group' })
  15  |     add(id+' /#%','核对引文',id+'-notes',{ description: '确认作者译名', categoryId: 'study' })
  16  |   }
  17  |   add('finished','核对合同','appendix-notes',{ completedAt: at })
  18  |   ws.plans.push(plan)
  19  |   return { ws, add }
  20  | }
  21  |
  22  | test('finds a folded same-name item, records untimed progress and reveals only its original branch', async ({ page }, info) => {
  23  |   const { ws } = fixture()
  24  |   await restoreForTest(page, ws)
  25  |   await page.setViewportSize({ width: 390, height: 844 })
  26  |   await page.goto('/#/plans/issue')
  27  |   const tree = page.locator('.plan-tree')
  28  |   for (const title of ['正文','注释','附录']) await tree.getByRole('button', { name: title, exact: true }).last().click()
  29  |   await expect(tree.getByRole('link', { name: '核对引文' })).toHaveCount(0)
  30  |   const search = page.getByRole('searchbox', { name: '查找计划子项', exact: true })
  31  |   await search.fill('引文')
  32  |   const rows = page.locator('.task-search-result')
  33  |   await expect(rows).toHaveCount(2)
  34  |   await expect(rows.first()).toContainText('正文 › 注释')
  35  |   await search.fill('附录 作者译名')
  36  |   await expect(rows).toHaveCount(1)
  37  |   await expect(rows).toContainText('附录 › 注释')
  38  |   await expect(rows).toContainText('学习')
  39  |   await rows.screenshot({ path: info.outputPath('appendix-result.png') })
  40  |   const record = rows.getByRole('button', { name: '记录进展: 核对引文' })
  41  |   await record.focus()
  42  |   await record.press('Enter')
  43  |   const dialog = page.getByRole('dialog')
  44  |   await expect(dialog.getByLabel('计划子项')).toHaveValue('appendix /#%')
  45  |   await dialog.getByLabel('同时记录实际用时').uncheck()
  46  |   await dialog.getByLabel('这次做了什么？').fill('已向作者确认两处译名')
  47  |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  48  |   await expect(dialog).toBeHidden()
  49  |   await expect(record).toBeFocused()
  50  |   await page.getByRole('button', { name: '清除筛选' }).click()
  51  |   await expect(search).toBeFocused()
  52  |   await expect(tree.getByRole('link', { name: '核对引文' })).toHaveCount(0)
  53  |   await search.fill('附录 引文')
  54  |   await rows.getByRole('button', { name: '在计划树中定位: 核对引文' }).click()
  55  |   const target = tree.getByRole('link', { name: '核对引文', exact: true })
  56  |   await expect(target).toHaveCount(1)
  57  |   await expect(target).toBeFocused()
  58  |   await expect(tree.getByRole('button', { name: '正文', exact: true })).toHaveAttribute('aria-expanded', 'false')
  59  |   const saved = await exportForTest(page)
  60  |   expect(saved.plans[0]?.logs).toMatchObject([{ taskId: 'appendix /#%', content: '已向作者确认两处译名', kind: 'progress', recordIds: [] }])
  61  |   expect(saved.plans[0]?.nodes).toEqual(ws.plans[0]?.nodes)
  62  |   expect(saved.records).toEqual([])
  63  | })
  64  |
  65  | test('locates an imported task whose ID matches the former drag placeholder', async ({ page }) => {
  66  |   const { ws, add } = fixture()
  67  |   add('__gap__','审核旧存档编号','appendix-notes')
  68  |   await restoreForTest(page, ws)
  69  |   await page.goto('/#/plans/issue?find=' + encodeURIComponent('旧存档'))
  70  |   const row = page.locator('.task-search-result')
  71  |   await row.getByRole('button', { name: '在计划树中定位: 审核旧存档编号' }).click()
> 72  |   await expect(page.locator('.plan-tree').getByRole('link', { name: '审核旧存档编号' })).toBeFocused({ timeout: 2_500 })
      |                                                                                   ^ Error: expect(locator).toBeFocused() failed
  73  |   await expect(page.locator('.tree-drop-gap')).toHaveCount(0)
  74  | })
  75  |
  76  | test('keeps focus usable when completion removes the source or another window completes a reviewed result', async ({ page, context }) => {
  77  |   const { ws } = fixture()
  78  |   await restoreForTest(page, ws)
  79  |   await page.goto('/#/plans/issue?find=' + encodeURIComponent('作者') + '&unfinished=1')
  80  |   const rows = page.locator('.task-search-result')
  81  |   const appendix = rows.filter({ hasText: '附录 › 注释' })
  82  |   await appendix.getByRole('button', { name: '记录进展: 核对引文' }).click()
  83  |   const dialog = page.getByRole('dialog')
  84  |   await dialog.getByLabel('同时记录实际用时').uncheck()
  85  |   await dialog.getByLabel('本次已完成该子项').check()
  86  |   await dialog.getByLabel('这次做了什么？').fill('附录核对完毕')
  87  |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  88  |   await expect(appendix).toHaveCount(0)
  89  |   const search = page.getByRole('searchbox', { name: '查找计划子项' })
  90  |   await expect(search).toBeFocused()
  91  |   await rows.getByRole('link', { name: '核对引文' }).click()
  92  |   const other = await context.newPage()
  93  |   await other.goto('/#/plans/issue')
  94  |   await other.locator('[data-node-id="main /#%"] .todo-check').click()
  95  |   await expect(other.locator('[data-node-id="main /#%"] .todo-check')).toHaveAttribute('aria-pressed','true')
  96  |   await page.locator('.back-link').click()
  97  |   await expect(page.locator('.plan-search-summary').getByRole('status')).toHaveText('没有符合条件的子项')
  98  |   await expect(search).toBeFocused()
  99  |   await page.getByRole('checkbox', { name: '只看未完成' }).uncheck()
  100 |   await expect(rows).toHaveCount(2)
  101 |   await other.close()
  102 | })
  103 |
  104 | test('keeps paged unfinished search on reload and returns to the chosen result in an archived plan', async ({ page }) => {
  105 |   const { ws, add } = fixture()
  106 |   ws.preferences.locale = 'en-US'
  107 |   ws.plans[0]!.archivedAt = at
  108 |   for (let i=1; i<=35; i++) add('proof-'+i, 'Proof '+i, 'appendix')
  109 |   add('past','Proof 99','appendix',{ completedAt: at })
  110 |   await restoreForTest(page, ws)
  111 |   await page.goto('/#/plans/issue')
  112 |   const search = page.getByRole('searchbox', { name: 'Find plan items' })
  113 |   await search.fill('Ｐｒｏｏｆ')
  114 |   await expect(page.locator('.plan-search-summary').getByRole('status')).toContainText('36')
  115 |   await page.getByRole('checkbox', { name: 'Unfinished only' }).check()
  116 |   await expect(page.locator('.plan-search-summary').getByRole('status')).toContainText('35')
  117 |   await expect(page.locator('.task-search-result')).toHaveCount(30)
  118 |   await page.getByRole('button', { name: 'Show more items' }).click()
  119 |   const chosen = page.getByRole('link', { name: 'Proof 31', exact: true })
  120 |   await expect(chosen).toBeFocused()
  121 |   await expect(page.getByRole('button', { name: /Record progress:/ })).toHaveCount(0)
  122 |   await chosen.press('Enter')
  123 |   await expect(page.getByRole('heading', { level: 1 })).toHaveText('Proof 31')
  124 |   await page.reload()
  125 |   await page.locator('.back-link').click()
  126 |   await expect(chosen).toBeFocused()
  127 |   await expect(search).toHaveValue('Ｐｒｏｏｆ')
  128 |   await expect(page.getByRole('checkbox', { name: 'Unfinished only' })).toBeChecked()
  129 |   await expect(page.locator('.task-search-result')).toHaveCount(35)
  130 |   await search.fill('missing title')
  131 |   await expect(page.locator('.plan-search-summary').getByRole('status')).toHaveText('No matching items')
  132 |   await page.getByRole('button', { name: 'Clear filters' }).click()
  133 |   await expect(search).toBeFocused()
  134 |   await expect(page.locator('.plan-tree a.task-title-link')).toHaveCount(39)
  135 | })
  136 |
```
