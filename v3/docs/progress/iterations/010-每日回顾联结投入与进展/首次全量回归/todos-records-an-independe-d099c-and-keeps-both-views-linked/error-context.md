# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: todos.spec.ts >> records an independent todo once through the shared entry and keeps both views linked
- Location: tests/browser/todos.spec.ts:88:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.list-row')
Expected: 2
Received: 3
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" locator('.list-row') with timeout 10000ms
  - waiting for locator('.list-row')
    - locator resolved to 1 element
    - unexpected value "1"
    23 × locator resolved to 3 elements
       - unexpected value "3"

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
      - paragraph [ref=e41]: 浪兮效率生活 v3.9.0
    - generic [ref=e42]:
      - banner [ref=e43]:
        - generic [ref=e44]: 浪兮效率生活 / 时间
        - time [ref=e45]: 11月11日星期三
        - generic [ref=e46]:
          - link "收件箱，0 条未读" [ref=e47] [cursor=pointer]:
            - /url: "#/inbox"
          - button "记录行动" [ref=e51] [cursor=pointer]
      - main [ref=e53]:
        - generic [ref=e54]:
          - generic [ref=e55]:
            - heading "看清时间，也照顾生活。" [level=1] [ref=e56]
            - paragraph [ref=e57]: 按日期回看实际投入，理解每天的分配。
          - generic [ref=e59]:
            - button "上一天" [ref=e60] [cursor=pointer]
            - generic [ref=e63]:
              - generic [ref=e64]: 日期
              - textbox "日期" [ref=e65]: 2026-11-11
            - button "下一天" [ref=e66] [cursor=pointer]
            - button "今天" [ref=e69] [cursor=pointer]
        - generic [ref=e70]:
          - generic [ref=e71]:
            - heading "每日回顾" [level=2] [ref=e74]
            - generic [ref=e75]:
              - generic [ref=e76]:
                - generic [ref=e77]:
                  - term [ref=e78]: 已记录时间
                  - definition [ref=e79]: 30 分钟
                - generic [ref=e80]:
                  - term [ref=e81]: 计划日志
                  - definition [ref=e82]: "0"
                - generic [ref=e83]:
                  - term [ref=e84]: 完成待办
                  - definition [ref=e85]: "1"
              - paragraph [ref=e86]: 其中 10 分钟 来自已确认的参考区间。
            - link "生活 取快递 09:30 完成待办" [ref=e87] [cursor=pointer]:
              - /url: "#/todos?from=daily&date=2026-11-11&returnRow=daily-todo-b611cf69-47f9-469f-8956-c7f6122958fe&todo=b611cf69-47f9-469f-8956-c7f6122958fe"
              - generic [ref=e92]:
                - paragraph [ref=e93]:
                  - generic [ref=e94]: 生活
                  - text: 取快递
                - generic [ref=e95]:
                  - strong [ref=e96]: 09:30
                  - generic [ref=e97]: 完成待办
          - generic [ref=e100]:
            - heading "类别用时与行动" [level=2] [ref=e103]
            - generic [ref=e105]:
              - heading "生活" [level=3] [ref=e106]
              - 'img "生活: 30 分钟" [ref=e108]':
                - generic [ref=e113]:
                  - strong [ref=e114]: 30 分钟
                  - generic [ref=e115]: 已记录时间
              - generic [ref=e116]:
                - link "取快递 20 分钟" [ref=e117] [cursor=pointer]:
                  - /url: "#/time/records/97d4cccf-13ea-454b-8c9c-4a83abaaff30?date=2026-11-11"
                  - generic [ref=e118]: 取快递
                  - generic [ref=e121]: 20 分钟
                - link "取快递 10 分钟" [ref=e122] [cursor=pointer]:
                  - /url: "#/time/records/a265b5ad-de63-435c-9a36-9c1650658c5a?date=2026-11-11"
                  - generic [ref=e123]: 取快递
                  - generic [ref=e126]: 10 分钟
          - generic [ref=e127]:
            - generic [ref=e128]:
              - heading "分配方案" [level=2] [ref=e130]
              - button "更多操作" [ref=e131] [cursor=pointer]
            - generic [ref=e137]:
              - heading "给这一天，一份合理的安排" [level=3] [ref=e141]
              - paragraph [ref=e142]: 设置工作、学习、休息与生活的目标分配，并与实际记录对照。
              - button "新建分配方案" [ref=e143] [cursor=pointer]
          - generic [ref=e144]:
            - heading "时间记录" [level=2] [ref=e147]
            - generic [ref=e148]:
              - 'link "查看详情: 取快递" [ref=e149] [cursor=pointer]':
                - /url: "#/time/records/a265b5ad-de63-435c-9a36-9c1650658c5a?date=2026-11-11"
                - generic [ref=e150]:
                  - paragraph [ref=e151]:
                    - generic [ref=e152]: 生活
                    - text: 取快递
                  - link "取快递" [ref=e154]:
                    - /url: "#/todos?todo=b611cf69-47f9-469f-8956-c7f6122958fe"
                - paragraph [ref=e158]:
                  - strong [ref=e159]: 09:20 — 09:30 · 10 分钟 · 已确认参考区间
                  - generic [ref=e160]: 已确认参考区间
              - button "更多操作" [ref=e161] [cursor=pointer]
            - generic [ref=e166]:
              - 'link "查看详情: 取快递" [ref=e167] [cursor=pointer]':
                - /url: "#/time/records/97d4cccf-13ea-454b-8c9c-4a83abaaff30?date=2026-11-11"
                - generic [ref=e168]:
                  - paragraph [ref=e169]:
                    - generic [ref=e170]: 生活
                    - text: 取快递
                  - link "取快递" [ref=e172]:
                    - /url: "#/todos?todo=b611cf69-47f9-469f-8956-c7f6122958fe"
                - paragraph [ref=e176]:
                  - strong [ref=e177]: 09:00 — 09:20 · 20 分钟
                  - generic "先取到了第一个包裹" [ref=e178]
                  - generic [ref=e179]: 实际区间
              - button "更多操作" [ref=e180] [cursor=pointer]
  - iframe [ref=e185]
```

# Test source

```ts
  17  |   for (const title of ['买盐', '买牛奶']) {
  18  |     await dialog.getByRole('textbox', { name: '添加检查项', exact: true }).fill(title)
  19  |     await dialog.getByRole('button', { name: '添加检查项', exact: true }).click()
  20  |   }
  21  |   await dialog.getByLabel('截止时间', { exact: false }).fill('2026-11-12T09:00')
  22  |   await dialog.locator('summary').click()
  23  |   await dialog.getByRole('combobox', { name: '重复安排', exact: true }).selectOption('week')
  24  |   await dialog.getByRole('checkbox', { name: '置顶', exact: true }).check()
  25  |   await dialog.getByLabel('标签', { exact: true }).fill('生活, 采购')
  26  |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  27  |   await expect(dialog).not.toBeVisible()
  28  |   await page.getByRole('textbox', { name: '有什么需要记住的？', exact: true }).fill('普通事项')
  29  |   await page.locator('.quick-capture').getByRole('button', { name: '添加待办' }).click()
  30  |   await expect(page.locator('.list-row').first()).toContainText('每周采购')
  31  |   await page.getByRole('searchbox', { name: '搜索', exact: true }).fill('牛奶')
  32  |   await expect(page.locator('.list-row')).toHaveCount(1)
  33  |   const row = page.locator('.list-row').first()
  34  |   const id = await row.getAttribute('data-todo-id')
  35  |   await row.locator('summary').click()
  36  |   await row.getByRole('checkbox', { name: '买牛奶', exact: true }).check()
  37  |   await expect(row.locator('summary')).toHaveText('检查项 1 / 2')
  38  |   await expect(row.getByRole('button', { name: '标记完成: 每周采购', exact: true })).toHaveAttribute('aria-pressed', 'false')
  39  |   await page.getByRole('searchbox', { name: '搜索', exact: true }).fill('')
  40  |   await page.locator('.todo-filter-panel summary').click()
  41  |   await page.getByRole('combobox', { name: '按标签筛选', exact: true }).selectOption('采购')
  42  |   await page.locator('.todo-filter-panel summary').click()
  43  |   await expect(page.locator('.list-row')).toHaveCount(1)
  44  |   await page.setViewportSize({ width: 390, height: 950 })
  45  |   expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  46  |   await expect(page.locator('.toast')).toHaveCount(0)
  47  |   await page.screenshot({ path: info.outputPath('recurring-checklist-390.png'), fullPage: true })
  48  |   await row.getByRole('button', { name: '标记完成: 每周采购', exact: true }).click()
  49  |   await expect(page.locator('.list-row')).toHaveCount(1)
  50  |   await expect(page.locator('.list-row')).toContainText('11月19日')
  51  |   await expect(page.locator('.list-row').locator('summary')).toHaveText('检查项 0 / 2')
  52  |   await page.getByRole('button', { name: '已完成', exact: true }).click()
  53  |   await expect(page.locator('.list-row').locator('summary')).toHaveText('检查项 1 / 2')
  54  |   await page.getByRole('button', { name: '重新打开: 每周采购', exact: true }).click()
  55  |   await page.getByRole('button', { name: '待处理', exact: true }).click()
  56  |   await expect(page.locator('.list-row')).toHaveCount(2)
  57  |   await page.locator('[data-todo-id="' + id + '"]').getByRole('button', { name: '标记完成: 每周采购', exact: true }).click()
  58  |   await expect(page.locator('.list-row')).toHaveCount(1)
  59  |   await page.locator('.list-row').getByRole('button', { name: '更多操作', exact: true }).click()
  60  |   await page.getByRole('menuitem', { name: '归档', exact: true }).click()
  61  |   await page.getByRole('button', { name: '归档', exact: true }).click()
  62  |   await expect(page.locator('.list-row')).toHaveCount(1)
  63  |   await page.reload()
  64  |   await page.getByRole('button', { name: '归档', exact: true }).click()
  65  |   await expect(page.locator('.list-row')).toContainText('每周采购')
  66  | })
  67  |
  68  | test('previews standalone legacy todo exports and keeps checklist and scheduling fields editable', async ({ page }) => {
  69  |   const data = { version: '0.5.0', categories: [{ id: 'home', name: '家务', color: '#526ac9' }], todos: [{ id: 'one', title: '旧版采购', description: '保留说明', created_at: '2026-11-01T00:00:00Z', category: 'home', status: 'in-progress', pinned: true, recurrence: 'weekly', tags: ['迁移'], subtasks: [{ id: 'salt', title: '买盐', completed: true }, { id: 'milk', title: '买牛奶', completed: false }] }] }
  70  |   await page.goto('/#/settings')
  71  |   await page.getByLabel('导入存档', { exact: true }).setInputFiles({ name: 'todos.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)) })
  72  |   const preview = page.getByRole('dialog', { name: '检查即将导入的内容' })
  73  |   await expect(preview).toContainText('1 条待办')
  74  |   await preview.getByRole('button', { name: '确认替换并导入', exact: true }).click()
  75  |   await expect(preview).not.toBeVisible()
  76  |   await page.goto('/#/todos')
  77  |   await expect(page.locator('.list-row')).toContainText('进行中')
  78  |   await expect(page.locator('.list-row').locator('summary')).toHaveText('检查项 1 / 2')
  79  |   await page.locator('.list-row').getByRole('button', { name: '更多操作', exact: true }).click()
  80  |   await page.getByRole('menuitem', { name: '编辑', exact: true }).click()
  81  |   const dialog = page.getByRole('dialog', { name: '编辑', exact: true })
  82  |   await expect(dialog.getByLabel('检查项名称 1', { exact: true })).toHaveValue('买盐')
  83  |   await dialog.locator('summary').click()
  84  |   await expect(dialog.getByRole('combobox', { name: '重复安排', exact: true })).toHaveValue('week')
  85  |   await expect(dialog.getByRole('checkbox', { name: '置顶', exact: true })).toBeChecked()
  86  | })
  87  |
  88  | test('records an independent todo once through the shared entry and keeps both views linked', async ({ page }) => {
  89  |   await page.goto('/#/todos')
  90  |   await page.getByRole('textbox', { name: '有什么需要记住的？', exact: true }).fill('取快递')
  91  |   await page.locator('.quick-capture').getByRole('button', { name: '添加待办' }).click()
  92  |   await expect(page.locator('.list-row')).toContainText('取快递')
  93  |   await page.locator('.app-topbar').getByRole('button', { name: '记录行动', exact: true }).click()
  94  |   let dialog = page.getByRole('dialog', { name: '记录一次行动' })
  95  |   await dialog.getByRole('combobox', { name: '关联事项', exact: true }).selectOption({ label: '取快递' })
  96  |   await expect(dialog.getByLabel('名称', { exact: true })).toHaveValue('取快递')
  97  |   await dialog.getByLabel('这次做了什么？').fill('先取到了第一个包裹')
  98  |   await dialog.getByLabel('开始时间', { exact: true }).fill('2026-11-11T09:00')
  99  |   await dialog.getByLabel('结束时间', { exact: true }).fill('2026-11-11T09:20')
  100 |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  101 |   await expect(dialog).not.toBeVisible()
  102 |   await expect(page.locator('.list-row')).toContainText('已记录 20 分钟')
  103 |   await expect(page.locator('.list-row').getByRole('button', { name: '标记完成: 取快递', exact: true })).toHaveAttribute('aria-pressed', 'false')
  104 |   await page.locator('.list-row').getByRole('button', { name: '更多操作', exact: true }).click()
  105 |   await page.getByRole('menuitem', { name: '记录本次用时', exact: true }).click()
  106 |   dialog = page.getByRole('dialog', { name: '记录一次行动' })
  107 |   await dialog.getByLabel('结束时间', { exact: true }).fill('2026-11-11T09:30')
  108 |   await expect(dialog).toContainText('上次观测之后约 10 分钟')
  109 |   await dialog.getByRole('button', { name: '将参考区间填入表单', exact: true }).click()
  110 |   await expect(dialog.getByLabel('开始时间', { exact: true })).toHaveValue('2026-11-11T09:20')
  111 |   await dialog.getByLabel('同时标记这条待办完成', { exact: true }).check()
  112 |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  113 |   await expect(dialog).not.toBeVisible()
  114 |   await page.getByRole('button', { name: '已完成', exact: true }).click()
  115 |   await expect(page.locator('.list-row')).toContainText('已记录 30 分钟')
  116 |   await page.locator('.list-row').getByRole('link', { name: '已记录 30 分钟', exact: true }).click()
> 117 |   await expect(page.locator('.list-row')).toHaveCount(2)
      |                                           ^ Error: expect(locator).toHaveCount(expected) failed
  118 |   await page.locator('.list-row').first().getByRole('link', { name: '取快递', exact: true }).click()
  119 |   await expect(page.getByRole('button', { name: '已完成', exact: true })).toHaveAttribute('aria-pressed', 'true')
  120 |   await expect(page.locator('.list-row')).toHaveAttribute('data-selected', 'true')
  121 |   await page.locator('.list-row').getByRole('button', { name: '更多操作', exact: true }).click()
  122 |   await page.getByRole('menuitem', { name: '删除', exact: true }).click()
  123 |   await page.getByRole('dialog').getByRole('button', { name: '确认', exact: true }).click()
  124 |   await page.goto('/#/time?date=2026-11-11')
  125 |   await expect(page.locator('.list-row')).toHaveCount(2)
  126 |   await expect(page.getByRole('link', { name: '取快递', exact: true })).toHaveCount(0)
  127 | })
  128 |
  129 |
```
