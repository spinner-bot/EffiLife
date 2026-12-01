# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: workflows.spec.ts >> records partial progress and actual time once, persists, and links both views
- Location: tests/browser/workflows.spec.ts:91:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.list-row')
Expected: 1
Received: 2
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" locator('.list-row') with timeout 10000ms
  - waiting for locator('.list-row')
    24 × locator resolved to 2 elements
       - unexpected value "2"

```

# Page snapshot

```yaml
- generic [ref=f2e2]:
  - link "跳到主要内容" [ref=f2e3] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=f2e4]:
    - complementary "主导航" [ref=f2e5]:
      - generic [ref=f2e6]:
        - link "浪兮效率生活" [ref=f2e7] [cursor=pointer]:
          - /url: "#/"
        - paragraph [ref=f2e11]: 时间与生活，彼此关联
      - navigation "主导航" [ref=f2e12]:
        - link "总览" [ref=f2e13] [cursor=pointer]:
          - /url: "#/"
        - link "计划" [ref=f2e20] [cursor=pointer]:
          - /url: "#/plans"
        - link "时间" [ref=f2e24] [cursor=pointer]:
          - /url: "#/time"
        - link "待办" [ref=f2e29] [cursor=pointer]:
          - /url: "#/todos"
        - link "更多" [ref=f2e34] [cursor=pointer]:
          - /url: "#/more"
      - paragraph [ref=f2e41]: 浪兮效率生活 v3.9.0
    - generic [ref=f2e42]:
      - banner [ref=f2e43]:
        - generic [ref=f2e44]: 浪兮效率生活 / 时间
        - time [ref=f2e45]: 12月2日星期三
        - generic [ref=f2e46]:
          - link "收件箱，0 条未读" [ref=f2e47] [cursor=pointer]:
            - /url: "#/inbox"
          - button "记录行动" [ref=f2e51] [cursor=pointer]
      - main [ref=f2e53]:
        - generic [ref=f2e54]:
          - generic [ref=f2e55]:
            - heading "看清时间，也照顾生活。" [level=1] [ref=f2e56]
            - paragraph [ref=f2e57]: 按日期回看实际投入，理解每天的分配。
          - generic [ref=f2e59]:
            - button "上一天" [ref=f2e60] [cursor=pointer]
            - generic [ref=f2e63]:
              - generic [ref=f2e64]: 日期
              - textbox "日期" [ref=f2e65]: 2026-11-11
            - button "下一天" [ref=f2e66] [cursor=pointer]
            - button "今天" [ref=f2e69] [cursor=pointer]
        - generic [ref=f2e70]:
          - generic [ref=f2e71]:
            - heading "每日回顾" [level=2] [ref=f2e74]
            - generic [ref=f2e76]:
              - generic [ref=f2e77]:
                - term [ref=f2e78]: 已记录时间
                - definition [ref=f2e79]: 40 分钟
              - generic [ref=f2e80]:
                - term [ref=f2e81]: 计划日志
                - definition [ref=f2e82]: "1"
              - generic [ref=f2e83]:
                - term [ref=f2e84]: 完成待办
                - definition [ref=f2e85]: "0"
            - link "极限与连续 09:40 计划日志 数学课程复习 完成前三节，尚未完成" [ref=f2e86] [cursor=pointer]:
              - /url: "#/plans/f834316a-54da-41a5-a892-aee078ed043a?from=daily&date=2026-11-11&returnRow=daily-log-9874c65e-0065-445d-9a9b-899ada40a325&task=d8b38406-f4e0-4bce-81ff-f89dc91fb770&log=9874c65e-0065-445d-9a9b-899ada40a325"
              - generic [ref=f2e91]:
                - paragraph [ref=f2e92]: 极限与连续
                - generic [ref=f2e93]:
                  - strong [ref=f2e94]: 09:40
                  - generic [ref=f2e95]: 计划日志
                  - generic [ref=f2e96]: 数学课程复习
                - paragraph [ref=f2e97]: 完成前三节，尚未完成
          - generic [ref=f2e100]:
            - heading "类别用时与行动" [level=2] [ref=f2e103]
            - generic [ref=f2e105]:
              - heading "学习" [level=3] [ref=f2e106]
              - 'img "学习: 40 分钟" [ref=f2e108]':
                - generic [ref=f2e112]:
                  - strong [ref=f2e113]: 40 分钟
                  - generic [ref=f2e114]: 已记录时间
              - link "极限与连续 40 分钟" [ref=f2e116] [cursor=pointer]:
                - /url: "#/time/records/c75fe9a5-dc1a-4f5b-8112-9cf044b7969a?date=2026-11-11"
                - generic [ref=f2e117]: 极限与连续
                - generic [ref=f2e120]: 40 分钟
          - generic [ref=f2e121]:
            - generic [ref=f2e122]:
              - heading "分配方案" [level=2] [ref=f2e124]
              - button "更多操作" [ref=f2e125] [cursor=pointer]
            - generic [ref=f2e131]:
              - heading "给这一天，一份合理的安排" [level=3] [ref=f2e135]
              - paragraph [ref=f2e136]: 设置工作、学习、休息与生活的目标分配，并与实际记录对照。
              - button "新建分配方案" [ref=f2e137] [cursor=pointer]
          - generic [ref=f2e138]:
            - heading "时间记录" [level=2] [ref=f2e141]
            - generic [ref=f2e142]:
              - 'link "查看详情: 极限与连续" [ref=f2e143] [cursor=pointer]':
                - /url: "#/time/records/c75fe9a5-dc1a-4f5b-8112-9cf044b7969a?date=2026-11-11"
                - generic [ref=f2e144]:
                  - paragraph [ref=f2e145]:
                    - generic [ref=f2e146]: 学习
                    - text: 极限与连续
                  - link "数学课程复习" [ref=f2e148]:
                    - /url: "#/plans/f834316a-54da-41a5-a892-aee078ed043a?task=d8b38406-f4e0-4bce-81ff-f89dc91fb770&log=9874c65e-0065-445d-9a9b-899ada40a325"
                - paragraph [ref=f2e151]:
                  - strong [ref=f2e152]: 09:00 — 09:40 · 40 分钟
                  - generic "完成前三节，尚未完成" [ref=f2e153]
                  - generic [ref=f2e154]: 实际区间
              - button "更多操作" [ref=f2e155] [cursor=pointer]
  - iframe [ref=f2e160]
```

# Test source

```ts
  7   | test.beforeEach(async ({ page }) => {
  8   |   const errors: string[] = []
  9   |   browserErrors.set(page, errors)
  10  |   page.on('pageerror', error => errors.push(error.message))
  11  |   page.on('console', message => { if (message.type() === 'error' || message.type() === 'warning') errors.push(message.text()) })
  12  | })
  13  | test.afterEach(async ({ page }) => { expect(browserErrors.get(page)).toEqual([]) })
  14  |
  15  | async function createPlan(page: Page, title = '数学课程复习') {
  16  |   await page.goto('/#/plans')
  17  |   await page.getByRole('button', { name: '新建计划', exact: true }).first().click()
  18  |   const dialog = page.getByRole('dialog', { name: '开始一份主题计划' })
  19  |   await dialog.getByLabel('名称', { exact: true }).fill(title)
  20  |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  21  |   await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
  22  | }
  23  |
  24  | async function createTask(page: Page) {
  25  |   await createPlan(page)
  26  |   await page.getByRole('button', { name: '添加分组', exact: true }).first().click()
  27  |   let dialog = page.getByRole('dialog', { name: '添加分组', exact: true })
  28  |   await dialog.getByLabel('名称', { exact: true }).fill('微积分')
  29  |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  30  |   await expect(dialog).not.toBeVisible()
  31  |   await page.getByRole('button', { name: '更多操作', exact: true }).first().click()
  32  |   await page.getByRole('menuitem', { name: '添加子项', exact: true }).click()
  33  |   dialog = page.getByRole('dialog', { name: '添加子项', exact: true })
  34  |   await dialog.getByLabel('名称', { exact: true }).fill('极限与连续')
  35  |   await dialog.getByLabel('预计用时（分钟）').fill('60')
  36  |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  37  |   await expect(dialog).not.toBeVisible()
  38  |   await page.getByRole('button', { name: '更多操作', exact: true }).first().click()
  39  |   await page.getByRole('menuitem', { name: '统一设置分组内子项类别', exact: true }).click()
  40  |   dialog = page.getByRole('dialog', { name: '统一设置分组内子项类别', exact: true })
  41  |   await dialog.getByRole('combobox', { name: '时间类别', exact: true }).selectOption('study')
  42  |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  43  |   await expect(dialog).not.toBeVisible()
  44  | }
  45  |
  46  | test('assigns categories from the whole plan while preserving explicit branches', async ({ page }) => {
  47  |   await createTask(page)
  48  |   const assign = async (category: string, wholePlan = false) => {
  49  |     await page.getByRole('button', { name: '设置整个计划的时间类别', exact: true }).click()
  50  |     const dialog = page.getByRole('dialog', { name: '背景时间类别', exact: true })
  51  |     await dialog.getByRole('combobox', { name: '时间类别', exact: true }).selectOption(category)
  52  |     await expect(dialog.getByRole('checkbox')).toHaveCount(0)
  53  |     await dialog.getByRole('button', { name: wholePlan ? '统一设置全部分组与子项（覆盖现有类别）' : '保存', exact: true }).click()
  54  |     await expect(dialog).not.toBeVisible()
  55  |   }
  56  |   const checkRecording = async (category: string, task?: string) => {
  57  |     await page.getByRole('button', { name: task ? '记录进展: ' + task : '记录进展', exact: true }).click()
  58  |     const dialog = page.getByRole('dialog', { name: '记录一次行动' })
  59  |     await expect(dialog.getByRole('combobox', { name: '时间类别', exact: true })).toHaveValue(category)
  60  |     await page.keyboard.press('Escape')
  61  |     await expect(dialog).not.toBeVisible()
  62  |   }
  63  |   await assign('work')
  64  |   await checkRecording('study', '极限与连续')
  65  |   await checkRecording('work')
  66  |   await page.getByRole('button', { name: '添加子项', exact: true }).first().click()
  67  |   const dialog = page.getByRole('dialog', { name: '添加子项', exact: true })
  68  |   await dialog.getByLabel('名称', { exact: true }).fill('新根任务')
  69  |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  70  |   await expect(dialog).not.toBeVisible()
  71  |   await checkRecording('work', '新根任务')
  72  |   await assign('rest')
  73  |   await checkRecording('study', '极限与连续')
  74  |   await checkRecording('rest', '新根任务')
  75  |   await assign('exercise', true)
  76  |   await checkRecording('exercise', '极限与连续')
  77  |   await checkRecording('exercise', '新根任务')
  78  |   await page.reload()
  79  |   await checkRecording('exercise')
  80  | })
  81  |
  82  | test('starts with honest empty data and bundled readable fonts', async ({ page }, info) => {
  83  |   await page.goto('/')
  84  |   await expect(page.getByRole('heading', { level: 1 })).toHaveText('让每一份投入，都有迹可循。')
  85  |   await expect(page.getByText('给重要的事情，一个清晰的主题', { exact: true })).toBeVisible()
  86  |   await page.evaluate(() => document.fonts.ready)
  87  |   expect(await page.evaluate(() => document.fonts.check('15px "Inter Variable"') && document.fonts.check('15px "Noto Sans SC"', '生活管理'))).toBe(true)
  88  |   await page.screenshot({ path: info.outputPath('overview-empty-1440.png'), fullPage: true })
  89  | })
  90  |
  91  | test('records partial progress and actual time once, persists, and links both views', async ({ page }, info) => {
  92  |   await createTask(page)
  93  |   await page.getByRole('button', { name: '记录进展: 极限与连续', exact: true }).click()
  94  |   const dialog = page.getByRole('dialog', { name: '记录一次行动' })
  95  |   await expect(dialog.getByRole('combobox', { name: '时间类别', exact: true })).toHaveValue('study')
  96  |   await dialog.getByLabel('这次做了什么？').fill('完成前三节，尚未完成')
  97  |   await dialog.getByLabel('开始时间', { exact: true }).fill('2026-11-11T09:00')
  98  |   await dialog.getByLabel('结束时间', { exact: true }).fill('2026-11-11T09:40')
  99  |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  100 |   await expect(dialog).not.toBeVisible()
  101 |   await expect(page.getByText('完成前三节，尚未完成', { exact: true })).toBeVisible()
  102 |   await expect(page.getByRole('button', { name: '标记完成: 极限与连续', exact: true })).toHaveAttribute('aria-pressed', 'false')
  103 |   await page.reload()
  104 |   await expect(page.getByText('完成前三节，尚未完成', { exact: true })).toBeVisible()
  105 |   await page.screenshot({ path: info.outputPath('plan-progress-1440.png'), fullPage: true })
  106 |   await page.goto('/#/time?date=2026-11-11')
> 107 |   await expect(page.locator('.list-row')).toHaveCount(1)
      |                                           ^ Error: expect(locator).toHaveCount(expected) failed
  108 |   await expect(page.locator('.list-row')).toContainText('40 分钟')
  109 |   await page.locator('.list-row').getByRole('link', { name: '数学课程复习' }).click()
  110 |   await expect(page.getByRole('heading', { level: 1 })).toHaveText('数学课程复习')
  111 |   await expect(page.getByText('完成前三节，尚未完成', { exact: true })).toBeVisible()
  112 | })
  113 |
  114 | test('keeps progress-only logs distinct from completed tasks and recorded durations', async ({ page }) => {
  115 |   await createTask(page)
  116 |   await page.getByRole('button', { name: '记录进展: 极限与连续', exact: true }).click()
  117 |   const dialog = page.getByRole('dialog', { name: '记录一次行动' })
  118 |   await dialog.getByLabel('这次做了什么？').fill('整理了思路，继续推进')
  119 |   await dialog.getByLabel('同时记录实际用时').uncheck()
  120 |   await dialog.getByLabel('进展发生时间').fill('2026-11-11T10:00')
  121 |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  122 |   await expect(dialog).not.toBeVisible()
  123 |   await expect(page.getByText('整理了思路，继续推进', { exact: true })).toBeVisible()
  124 |   await expect(page.getByRole('button', { name: '标记完成: 极限与连续', exact: true })).toHaveAttribute('aria-pressed', 'false')
  125 |   await page.goto('/#/time?date=2026-11-11')
  126 |   await expect(page.getByText('这一天，还没有时间记录', { exact: true })).toBeVisible()
  127 | })
  128 |
  129 | test('captures, completes and reopens independent small tasks', async ({ page }) => {
  130 |   await page.goto('/#/todos')
  131 |   await page.getByPlaceholder('有什么需要记住的？').fill('订火车票')
  132 |   await page.locator('.quick-capture').getByRole('button', { name: '添加待办', exact: true }).click()
  133 |   await expect(page.locator('.list-row')).toContainText('订火车票')
  134 |   await page.getByRole('button', { name: '标记完成: 订火车票', exact: true }).click()
  135 |   await expect(page.locator('.list-row')).toHaveCount(0)
  136 |   await page.getByRole('button', { name: '已完成', exact: true }).click()
  137 |   await expect(page.locator('.list-row')).toContainText('订火车票')
  138 |   await page.getByRole('button', { name: '重新打开: 订火车票', exact: true }).click()
  139 |   await page.getByRole('button', { name: '待处理', exact: true }).click()
  140 |   await expect(page.locator('.list-row')).toContainText('订火车票')
  141 | })
  142 |
  143 | test('persists locale and theme through the shared registry', async ({ page }, info) => {
  144 |   await page.goto('/#/settings')
  145 |   await page.getByRole('combobox', { name: '语言', exact: true }).selectOption('en-US')
  146 |   await expect(page.getByRole('heading', { level: 1 })).toHaveText('Make it feel like yours.')
  147 |   await page.goto('/#/more/appearance')
  148 |   await page.getByRole('button', { name: 'Midnight', exact: true }).click()
  149 |   await expect(page.getByRole('button', { name: 'Midnight', exact: true })).toHaveAttribute('aria-pressed', 'true')
  150 |   await page.reload()
  151 |   await expect(page.getByRole('button', { name: 'Midnight', exact: true })).toHaveAttribute('aria-pressed', 'true')
  152 |   await page.goto('/#/more/settings')
  153 |   await expect(page.getByRole('combobox', { name: 'Language', exact: true })).toHaveValue('en-US')
  154 |   await expect(page.getByText('Version ' + version, { exact: false })).toBeVisible()
  155 |   await page.screenshot({ path: info.outputPath('settings-dark-1440.png'), fullPage: true })
  156 | })
  157 |
  158 | test('exports, previews replacement, imports and restores the prior workspace', async ({ page }, info) => {
  159 |   await createPlan(page, '保留的计划')
  160 |   await page.goto('/#/settings')
  161 |   const downloadEvent = page.waitForEvent('download')
  162 |   await page.getByRole('button', { name: '导出存档', exact: true }).click()
  163 |   const download = await downloadEvent
  164 |   const path = info.outputPath(download.suggestedFilename())
  165 |   await download.saveAs(path)
  166 |   await createPlan(page, '导出之后新建的计划')
  167 |   await page.goto('/#/settings')
  168 |   await page.getByLabel('导入存档', { exact: true }).setInputFiles(path)
  169 |   const dialog = page.getByRole('dialog', { name: '检查即将导入的内容' })
  170 |   await expect(dialog).toContainText('1 份计划')
  171 |   await dialog.getByRole('button', { name: '确认替换并导入', exact: true }).click()
  172 |   await expect(dialog).not.toBeVisible()
  173 |   await page.goto('/#/plans')
  174 |   await expect(page.getByRole('link', { name: /保留的计划/ })).toBeVisible()
  175 |   await expect(page.getByRole('link', { name: /导出之后新建的计划/ })).toHaveCount(0)
  176 |   await page.goto('/#/settings')
  177 |   await page.getByRole('button', { name: '恢复上一份有效备份', exact: true }).click()
  178 |   await page.getByRole('dialog').getByRole('button', { name: '确认', exact: true }).click()
  179 |   await page.goto('/#/plans')
  180 |   await expect(page.getByRole('link', { name: /导出之后新建的计划/ })).toBeVisible()
  181 | })
  182 |
  183 | test('keeps major screens within seven viewport widths', async ({ page }, info) => {
  184 |   for (const width of [320, 390, 768, 1024, 1280, 1440, 1920]) {
  185 |     await page.setViewportSize({ width, height: 950 })
  186 |     for (const path of ['/', '/plans', '/time', '/todos', '/more', '/more/categories', '/more/time-plans', '/more/rules', '/more/appearance', '/more/settings']) {
  187 |       await page.goto('/#' + path)
  188 |       await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  189 |       const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  190 |       expect(overflow, path + ' at ' + width).toBeLessThanOrEqual(1)
  191 |     }
  192 |     if (width === 390) {
  193 |       await page.goto('/')
  194 |       await page.screenshot({ path: info.outputPath('overview-empty-390.png'), fullPage: true })
  195 |     }
  196 |   }
  197 | })
  198 |
  199 | test('maintains daily allocation and partition semantics without creating actual records', async ({ page }) => {
  200 |   await page.goto('/#/time?date=2026-11-11')
  201 |   await page.getByRole('button', { name: '新建分配方案', exact: true }).click()
  202 |   let dialog = page.getByRole('dialog', { name: '新建分配方案', exact: true })
  203 |   await dialog.getByLabel('名称', { exact: true }).fill('平衡工作日')
  204 |   for (const category of ['工作', '生活', '休息']) await dialog.getByRole('spinbutton', { name: category + ' 目标小时数', exact: true }).fill('8')
  205 |   await dialog.getByRole('checkbox', { name: '设为其他日期的默认方案', exact: true }).check()
  206 |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  207 |   await expect(dialog).not.toBeVisible()
```
