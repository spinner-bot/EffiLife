# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: allocation-copy.spec.ts >> saves distinct suggested names when two open copies are submitted together
- Location: tests/browser/allocation-copy.spec.ts:144:1

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 3
Received: 2
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "跳到主要内容" [ref=e3] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=e4]:
    - complementary "主导航" [ref=e5]:
      - generic [ref=e6]:
        - link "浪兮效率生活" [ref=e7] [cursor=pointer]:
          - /url: "#/"
        - paragraph [ref=e11]: 时间与生活，彼此关联
      - navigation "主导航" [ref=e12]:
        - link "总览" [ref=e13] [cursor=pointer]:
          - /url: "#/"
        - link "计划" [ref=e20] [cursor=pointer]:
          - /url: "#/plans"
        - link "时间" [ref=e24] [cursor=pointer]:
          - /url: "#/time"
        - link "待办" [ref=e29] [cursor=pointer]:
          - /url: "#/todos"
        - link "更多" [ref=e34] [cursor=pointer]:
          - /url: "#/more"
      - paragraph [ref=e41]: 浪兮效率生活 v3.14.0
    - generic [ref=e42]:
      - banner [ref=e43]:
        - generic [ref=e44]: 浪兮效率生活 / 让工具适合你的生活。
        - time [ref=e45]: 12月2日星期三
        - generic [ref=e46]:
          - link "收件箱，0 条未读" [ref=e47] [cursor=pointer]:
            - /url: "#/inbox"
          - button "记录行动" [ref=e51] [cursor=pointer]
      - main [ref=e53]:
        - generic [ref=e55]:
          - link "返回" [ref=e56] [cursor=pointer]:
            - /url: "#/more"
          - heading "让工具适合你的生活。" [level=1] [ref=e59]
          - paragraph [ref=e60]: 外观、语言与数据，都可以清楚地管理。
        - generic [ref=e61]:
          - generic [ref=e62]:
            - heading "语言" [level=2] [ref=e65]
            - generic [ref=e66]:
              - generic [ref=e67]:
                - generic [ref=e68]: 语言
                - combobox "语言" [ref=e69]:
                  - option "简体中文" [selected]
                  - option "English"
              - generic [ref=e70]:
                - generic [ref=e71]: 每周的第一天
                - combobox "每周的第一天" [ref=e72]:
                  - option "周一" [selected]
                  - option "周二"
                  - option "周三"
                  - option "周四"
                  - option "周五"
                  - option "周六"
                  - option "周日"
              - generic [ref=e73]:
                - generic [ref=e74]: 时区
                - combobox "时区" [ref=e75]: Asia/Shanghai
          - generic [ref=e76]:
            - generic [ref=e77]:
              - heading "数据与恢复" [level=2] [ref=e80]
              - generic [ref=e82]:
                - generic [ref=e83]:
                  - button "导出存档" [ref=e84] [cursor=pointer]
                  - button "导入存档" [ref=e88] [cursor=pointer]
                  - button "恢复上一份有效备份" [ref=e92] [cursor=pointer]
                - button "导入存档" [ref=e96]
            - generic [ref=e97]:
              - heading "关于浪兮效率生活" [level=2] [ref=e100]
              - generic [ref=e101]:
                - strong [ref=e102]: 浪兮效率生活
                - paragraph [ref=e103]: 版本 3.14.0 · 时间与生活，彼此关联
          - generic [ref=e104]:
            - heading "顶栏时间与日期" [level=2] [ref=e107]
            - generic [ref=e108]:
              - generic [ref=e109]:
                - generic [ref=e110]: 显示内容
                - combobox "显示内容" [ref=e111]:
                  - option "仅日期" [selected]
                  - option "仅时间"
                  - option "时间与日期"
              - generic [ref=e112]:
                - generic [ref=e113]: 时制
                - combobox "时制" [disabled] [ref=e114]:
                  - option "24 小时制" [selected]
                  - option "12 小时制"
              - generic [ref=e115] [cursor=pointer]:
                - checkbox "12 小时制显示 AM / PM（本地化时段）" [checked] [disabled] [ref=e116]
                - text: 12 小时制显示 AM / PM（本地化时段）
              - generic [ref=e117]:
                - generic [ref=e118]: 显示位置
                - combobox "显示位置" [ref=e119]:
                  - option "右置" [selected]
                  - option "居中"
          - generic [ref=e120]:
            - generic [ref=e121]:
              - heading "扩展与资源" [level=2] [ref=e123]
              - button "安装扩展包" [ref=e124] [cursor=pointer]
            - button "安装扩展包" [ref=e126]
            - paragraph [ref=e128]: 安装主题、语言或字体，让浪兮效率生活更适合你的日常。
  - iframe [ref=e129]
  - generic:
    - status [ref=e130]:
      - generic [ref=e134]: 存档已导入
      - button "关闭" [ref=e135] [cursor=pointer]
    - status [ref=e139]:
      - generic [ref=e143]: 存档已导出
      - button "关闭" [ref=e144] [cursor=pointer]
```

# Test source

```ts
  56  | 
  57  | test('renames an archived plan with precise minute targets without changing its stored amounts', async ({ page }) => {
  58  |   const state = officeWeek()
  59  |   await restoreForTest(page, state)
  60  |   await page.goto('/#/more/time-plans')
  61  |   await page.getByRole('button', { name: '编辑: 办公室日' }).click()
  62  |   const dialog = page.getByRole('dialog')
  63  |   await dialog.getByLabel('名称', { exact: true }).fill('办公室常规日')
  64  |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  65  |   await expect(dialog).toBeHidden()
  66  |   const saved = await exportForTest(page)
  67  |   expect(saved.timePlanning).toEqual({ ...state.timePlanning, plans: [{ ...state.timePlanning!.plans[0], name: '办公室常规日' }] })
  68  | })
  69  | 
  70  | test('saves a numbered allocation copy for the chosen day only when explicitly assigned', async ({ page }) => {
  71  |   const state = officeWeek(), planning = state.timePlanning!
  72  |   const ordinary = { id: 'weekend', mode: 'allocation' as const, name: '周末', items: [{ categoryId: 'life', minutes: 90 }] }
  73  |   planning.plans.push(ordinary, { ...ordinary, id: 'old-copy', name: '周末（副本）' })
  74  |   await page.clock.setFixedTime(new Date('2026-04-10T04:00:00Z'))
  75  |   await restoreForTest(page, state)
  76  |   await page.goto('/#/more/time-plans')
  77  |   await page.getByRole('button', { name: '复制分配方案: 周末', exact: true }).click()
  78  |   const dialog = page.getByRole('dialog')
  79  |   await expect(dialog.getByLabel('名称', { exact: true })).toHaveValue('周末（副本 2）')
  80  |   await expect(dialog.getByRole('combobox', { name: '背景类别', exact: true })).toHaveCount(0)
  81  |   await expect(dialog.getByLabel('生活 目标小时数')).toHaveValue('1.5')
  82  |   await dialog.getByLabel('同时将此方案指定给当前日期').check()
  83  |   await dialog.getByRole('button', { name: '保存' }).click()
  84  |   await expect(dialog).toBeHidden()
  85  |   await page.goto('/#/time?date=2026-04-10')
  86  |   await expect(page.getByRole('heading', { name: '周末（副本 2）', exact: true })).toBeVisible()
  87  |   const saved = (await exportForTest(page)).timePlanning!
  88  |   const copy = saved.plans.at(-1)!
  89  |   expect(copy).toEqual({ ...ordinary, id: copy.id, name: '周末（副本 2）' })
  90  |   expect(copy.id).not.toBe(ordinary.id)
  91  |   expect(saved.rules).toEqual(planning.rules)
  92  |   expect(saved.overrides).toEqual({ ...planning.overrides, '2026-04-10': copy.id })
  93  | })
  94  | 
  95  | test('changing units preserves a blank input and cancelling a modified copy discards the entire draft', async ({ page }) => {
  96  |   const state = officeWeek()
  97  |   await restoreForTest(page, state)
  98  |   await page.goto('/#/more/time-plans')
  99  |   const copy = page.getByRole('button', { name: '复制分配方案: 办公室日', exact: true })
  100 |   await copy.focus()
  101 |   await copy.press('Enter')
  102 |   const dialog = page.getByRole('dialog', { name: '复制分配方案' })
  103 |   const unit = dialog.getByRole('combobox', { name: '目标用时单位' })
  104 |   await unit.selectOption('hours')
  105 |   await dialog.getByRole('button', { name: '取消' }).click()
  106 |   await expect(dialog).toBeHidden()
  107 |   await expect(copy).toBeFocused()
  108 |   await copy.press('Enter')
  109 |   await dialog.getByLabel('工作 目标分钟数').fill('')
  110 |   await unit.selectOption('hours')
  111 |   await expect(dialog.getByLabel('工作 目标小时数')).toHaveValue('')
  112 |   await dialog.getByRole('button', { name: '保存' }).click()
  113 |   await expect(dialog).toBeVisible()
  114 |   await dialog.getByRole('button', { name: '取消' }).click()
  115 |   await page.getByRole('button', { name: '确认', exact: true }).click()
  116 |   await expect(dialog).toBeHidden()
  117 |   const saved = await exportForTest(page)
  118 |   expect(saved.timePlanning).toEqual(state.timePlanning)
  119 | })
  120 | 
  121 | test('reaches a localized copy of a long named allocation from the keyboard on a small screen', async ({ page }, info) => {
  122 |   const state = officeWeek()
  123 |   state.preferences.locale = 'en-US'
  124 |   const original = state.timePlanning!.plans[0]!
  125 |   original.name = 'Library and studio – alternating workday'
  126 |   await restoreForTest(page, state)
  127 |   await page.setViewportSize({ width: 360, height: 800 })
  128 |   await page.goto('/#/more/time-plans')
  129 |   const copy = page.getByRole('button', { name: 'Duplicate allocation: ' + original.name })
  130 |   await copy.focus()
  131 |   const row = copy.locator('..')
  132 |   expect(await row.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true)
  133 |   await row.screenshot({ path: info.outputPath('allocation-actions-phone.png') })
  134 |   await copy.press('Enter')
  135 |   const dialog = page.getByRole('dialog', { name: 'Duplicate allocation' })
  136 |   await expect(dialog.locator('input.input').first()).toBeFocused()
  137 |   await expect(dialog.locator('input.input').first()).toHaveValue('Copy of ' + original.name)
  138 |   await expect(dialog.getByRole('combobox', { name: 'Target duration unit' })).toHaveValue('minutes')
  139 |   await page.keyboard.press('Escape')
  140 |   await expect(dialog).toBeHidden()
  141 |   await expect(copy).toBeFocused()
  142 | })
  143 | 
  144 | test('saves distinct suggested names when two open copies are submitted together', async ({ page, context }) => {
  145 |   const state = officeWeek()
  146 |   await restoreForTest(page, state)
  147 |   const second = await context.newPage()
  148 |   for (const window of [page, second]) {
  149 |     await window.goto('/#/more/time-plans')
  150 |     await window.getByRole('button', { name: '复制分配方案: 办公室日', exact: true }).click()
  151 |     await expect(window.getByLabel('名称', { exact: true })).toHaveValue('办公室日（副本）')
  152 |   }
  153 |   await Promise.all([page, second].map(window => window.getByRole('dialog').getByRole('button', { name: '保存' }).click()))
  154 |   for (const window of [page, second]) await expect(window.getByRole('dialog')).toBeHidden()
  155 |   const planning = (await exportForTest(page)).timePlanning!
> 156 |   expect(new Set(planning.plans.map(plan => plan.name)).size).toBe(3)
      |                                                               ^ Error: expect(received).toBe(expected) // Object.is equality
  157 |   expect(new Set(planning.plans.map(plan => plan.id)).size).toBe(3)
  158 |   expect(planning.rules).toEqual(state.timePlanning!.rules)
  159 |   expect(planning.overrides).toEqual(state.timePlanning!.overrides)
  160 | })
  161 | 
```