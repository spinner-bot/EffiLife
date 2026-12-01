# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: plan-task-search.spec.ts >> waits for composed search text and keeps long paths readable at phone width
- Location: tests/browser/plan-task-search.spec.ts:65:1

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: 2
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "跳到主要内容" [ref=e3] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=e4]:
    - complementary "主导航" [ref=e5]:
      - navigation "主导航" [ref=e6]:
        - link "总览" [ref=e7] [cursor=pointer]:
          - /url: "#/"
        - link "计划" [ref=e14] [cursor=pointer]:
          - /url: "#/plans"
        - link "时间" [ref=e18] [cursor=pointer]:
          - /url: "#/time"
        - link "待办" [ref=e23] [cursor=pointer]:
          - /url: "#/todos"
        - link "更多" [ref=e28] [cursor=pointer]:
          - /url: "#/more"
    - generic [ref=e34]:
      - banner [ref=e35]:
        - link "浪兮效率生活" [ref=e36] [cursor=pointer]:
          - /url: "#/"
        - time [ref=e37]: 12月2日星期三
        - generic [ref=e38]:
          - link "收件箱，0 条未读" [ref=e39] [cursor=pointer]:
            - /url: "#/inbox"
          - button "记录行动" [ref=e43] [cursor=pointer]
      - main [ref=e45]:
        - link "返回 · 计划" [ref=e46] [cursor=pointer]:
          - /url: "#/plans"
        - generic [ref=e47]:
          - heading "年刊校样" [level=1] [ref=e49]
          - generic [ref=e50]:
            - button "设置整个计划的时间类别" [ref=e51] [cursor=pointer]
            - button "编辑计划" [ref=e55] [cursor=pointer]
            - button "归档" [ref=e59] [cursor=pointer]
            - button "记录进展" [ref=e63] [cursor=pointer]
        - generic [ref=e67]:
          - generic [ref=e69]:
            - paragraph [ref=e70]: 计划结构
            - strong [ref=e71]: 1 / 4
          - generic [ref=e73]:
            - paragraph [ref=e74]: 执行日志
            - strong [ref=e75]: "0"
          - generic [ref=e77]:
            - paragraph [ref=e78]: 已记录投入
            - strong [ref=e79]: 0 分钟
        - generic [ref=e80]:
          - generic [ref=e81]:
            - generic [ref=e82]:
              - heading "计划结构" [level=2] [ref=e84]
              - generic [ref=e85]:
                - button "添加分组" [ref=e86] [cursor=pointer]
                - button "添加子项" [ref=e88] [cursor=pointer]
            - generic [ref=e90]:
              - generic [ref=e91]:
                - generic [ref=e92]: 查找计划子项
                - searchbox "查找计划子项" [active] [ref=e93]: 附录 确认
              - generic [ref=e94] [cursor=pointer]:
                - checkbox "只看未完成" [ref=e95]
                - text: 只看未完成
            - generic [ref=e96]:
              - status [ref=e97]: 找到 2 个子项
              - button "清除筛选" [ref=e98] [cursor=pointer]
            - list [ref=e99]:
              - listitem [ref=e100]:
                - generic [ref=e101]:
                  - paragraph [ref=e102]:
                    - generic [ref=e103]: 学习
                    - link "核对引文" [ref=e104] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/appendix%20%2F%23%25?origin=/plans/issue?find=%25E9%2599%2584%25E5%25BD%2595%2B%25E7%25A1%25AE%25E8%25AE%25A4%23plan-row-task-appendix%2520/%23%2525"
                  - generic [ref=e105]:
                    - 'button "在计划树中定位: 核对引文" [ref=e106] [cursor=pointer]':
                      - generic [ref=e107]: 附录 › 注释
                    - generic [ref=e111]: 确认作者译名
                - 'button "记录进展: 核对引文" [ref=e112] [cursor=pointer]'
              - listitem [ref=e116]:
                - generic [ref=e117]:
                  - paragraph [ref=e118]:
                    - generic [ref=e119]: 运动
                    - link "确认作者" [ref=e120] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/long-task?origin=/plans/issue?find=%25E9%2599%2584%25E5%25BD%2595%2B%25E7%25A1%25AE%25E8%25AE%25A4%23plan-row-task-long-task"
                  - generic [ref=e121]:
                    - 'button "在计划树中定位: 确认作者" [ref=e122] [cursor=pointer]':
                      - generic [ref=e123]: 附录校样附录校样附录校样附录校样附录校样附录校样附录校样附录校样附录校样附录校样附录校样附录校样附录校样附录校样附录校样附录校样附录校样附录校样
                    - generic [ref=e127]: 确认第二次修订
                - 'button "记录进展: 确认作者" [ref=e128] [cursor=pointer]'
          - generic [ref=e132]:
            - heading "执行日志" [level=2] [ref=e135]
            - heading "每次推进，都将在这里积累" [level=3] [ref=e141]
  - iframe [ref=e142]
  - status [ref=e143]:
    - generic [ref=e147]: 存档已导入
    - button "关闭" [ref=e148] [cursor=pointer]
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
  65  | test('waits for composed search text and keeps long paths readable at phone width', async ({ page }, info) => {
  66  |   const { ws, add } = fixture()
  67  |   add('long', '附录校样'.repeat(18), null, { kind: 'group', categoryId: 'exercise' })
  68  |   add('long-task', '确认作者', 'long', { description: '确认第二次修订' })
  69  |   await restoreForTest(page, ws)
  70  |   await page.setViewportSize({ width: 320, height: 710 })
  71  |   await page.goto('/#/plans/issue')
  72  |   const search = page.getByRole('searchbox', { name: '查找计划子项' })
  73  |   await search.focus()
  74  |   await search.evaluate((el: HTMLInputElement) => {
  75  |     el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
  76  |     el.value = 'f'
  77  |     el.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }))
  78  |   })
  79  |   await expect(page.locator('.plan-tree')).toBeVisible()
  80  |   await expect(page).not.toHaveURL(/find=/)
  81  |   await search.evaluate((el: HTMLInputElement) => {
  82  |     el.value = '附录 确认'
  83  |     el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '确认' }))
  84  |   })
  85  |   const rows = page.locator('.task-search-result')
  86  |   await expect(rows).toHaveCount(2)
  87  |   const long = rows.filter({ has: page.getByRole('link', { name: '确认作者', exact: true }) })
  88  |   await expect(long).toContainText('运动')
  89  |   await expect(long.locator('.locate-task')).toContainText('附录校样'.repeat(18))
  90  |   const fits = await long.evaluate(el => el.scrollWidth <= el.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1)
  91  |   expect(fits).toBe(true)
  92  |   const panel = page.locator('.panel').filter({ has: search })
  93  |   const heading = panel.getByRole('heading', { name: '计划结构', exact: true })
  94  |   const titleHeight = await heading.evaluate(el => {
  95  |     const range = document.createRange()
  96  |     range.selectNodeContents(el)
  97  |     return range.getClientRects().length
  98  |   })
> 99  |   expect(titleHeight).toBe(1)
      |                       ^ Error: expect(received).toBe(expected) // Object.is equality
  100 |   await page.locator('.toast').waitFor({ state: 'hidden' })
  101 |   await panel.screenshot({ path: info.outputPath('phone-search.png') })
  102 | })
  103 | 
  104 | test('clears a saved search into a usable empty plan and ignores malformed search parameters', async ({ page }) => {
  105 |   const { ws } = fixture()
  106 |   ws.plans[0]!.nodes.forEach(node => { node.deletedAt = at })
  107 |   await restoreForTest(page, ws)
  108 |   await page.goto('/#/plans/issue?find=old')
  109 |   await expect(page.locator('.plan-search-summary')).toContainText('没有符合条件的子项')
  110 |   await page.getByRole('button', { name: '清除筛选' }).click()
  111 |   await expect(page.getByRole('heading', { name: '先为计划添加一个分组或子项' })).toBeVisible()
  112 |   await expect(page.locator('#plan-first-group')).toBeFocused()
  113 |   await page.goto('/#/plans/issue?find=one&find=two&treePage=invalid')
  114 |   await expect(page.getByRole('heading', { name: '先为计划添加一个分组或子项' })).toBeVisible()
  115 |   await expect(page.locator('.plan-search-results')).toHaveCount(0)
  116 | })
  117 | 
  118 | test('locates an imported task whose ID matches the former drag placeholder', async ({ page }) => {
  119 |   const { ws, add } = fixture()
  120 |   add('__gap__','审核旧存档编号','appendix-notes')
  121 |   await restoreForTest(page, ws)
  122 |   await page.goto('/#/plans/issue?find=' + encodeURIComponent('旧存档'))
  123 |   const row = page.locator('.task-search-result')
  124 |   await row.getByRole('button', { name: '在计划树中定位: 审核旧存档编号' }).click()
  125 |   await expect(page.locator('.plan-tree').getByRole('link', { name: '审核旧存档编号' })).toBeFocused({ timeout: 2_500 })
  126 |   await expect(page.locator('.tree-drop-gap')).toHaveCount(0)
  127 | })
  128 | 
  129 | test('keeps focus usable when completion removes the source or another window completes a reviewed result', async ({ page, context }) => {
  130 |   const { ws } = fixture()
  131 |   await restoreForTest(page, ws)
  132 |   await page.goto('/#/plans/issue?find=' + encodeURIComponent('作者') + '&unfinished=1')
  133 |   const rows = page.locator('.task-search-result')
  134 |   const appendix = rows.filter({ hasText: '附录 › 注释' })
  135 |   await appendix.getByRole('button', { name: '记录进展: 核对引文' }).click()
  136 |   const dialog = page.getByRole('dialog')
  137 |   await dialog.getByLabel('同时记录实际用时').uncheck()
  138 |   await dialog.getByLabel('本次已完成该子项').check()
  139 |   await dialog.getByLabel('这次做了什么？').fill('附录核对完毕')
  140 |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  141 |   await expect(appendix).toHaveCount(0)
  142 |   const search = page.getByRole('searchbox', { name: '查找计划子项' })
  143 |   await expect(search).toBeFocused()
  144 |   await rows.getByRole('link', { name: '核对引文' }).click()
  145 |   const other = await context.newPage()
  146 |   await other.goto('/#/plans/issue')
  147 |   await other.locator('[data-node-id="main /#%"] .todo-check').click()
  148 |   await expect(other.locator('[data-node-id="main /#%"] .todo-check')).toHaveAttribute('aria-pressed','true')
  149 |   await page.locator('.back-link').click()
  150 |   await expect(page.locator('.plan-search-summary').getByRole('status')).toHaveText('没有符合条件的子项')
  151 |   await expect(search).toBeFocused()
  152 |   await page.getByRole('checkbox', { name: '只看未完成' }).uncheck()
  153 |   await expect(rows).toHaveCount(2)
  154 |   await other.close()
  155 | })
  156 | 
  157 | test('keeps paged unfinished search on reload and returns to the chosen result in an archived plan', async ({ page }) => {
  158 |   const { ws, add } = fixture()
  159 |   ws.preferences.locale = 'en-US'
  160 |   ws.plans[0]!.archivedAt = at
  161 |   for (let i=1; i<=35; i++) add('proof-'+i, 'Proof '+i, 'appendix')
  162 |   add('past','Proof 99','appendix',{ completedAt: at })
  163 |   await restoreForTest(page, ws)
  164 |   await page.goto('/#/plans/issue')
  165 |   const search = page.getByRole('searchbox', { name: 'Find plan items' })
  166 |   await search.fill('Ｐｒｏｏｆ')
  167 |   await expect(page.locator('.plan-search-summary').getByRole('status')).toContainText('36')
  168 |   await page.getByRole('checkbox', { name: 'Unfinished only' }).check()
  169 |   await expect(page.locator('.plan-search-summary').getByRole('status')).toContainText('35')
  170 |   await expect(page.locator('.task-search-result')).toHaveCount(30)
  171 |   await page.getByRole('button', { name: 'Show more items' }).click()
  172 |   const chosen = page.getByRole('link', { name: 'Proof 31', exact: true })
  173 |   await expect(chosen).toBeFocused()
  174 |   await expect(page.getByRole('button', { name: /Record progress:/ })).toHaveCount(0)
  175 |   await chosen.press('Enter')
  176 |   await expect(page.getByRole('heading', { level: 1 })).toHaveText('Proof 31')
  177 |   await page.reload()
  178 |   await page.locator('.back-link').click()
  179 |   await expect(chosen).toBeFocused()
  180 |   await expect(search).toHaveValue('Ｐｒｏｏｆ')
  181 |   await expect(page.getByRole('checkbox', { name: 'Unfinished only' })).toBeChecked()
  182 |   await expect(page.locator('.task-search-result')).toHaveCount(35)
  183 |   await search.fill('missing title')
  184 |   await expect(page.locator('.plan-search-summary').getByRole('status')).toHaveText('No matching items')
  185 |   await page.getByRole('button', { name: 'Clear filters' }).click()
  186 |   await expect(search).toBeFocused()
  187 |   await expect(page.locator('.plan-tree a.task-title-link')).toHaveCount(39)
  188 | })
  189 | 
```