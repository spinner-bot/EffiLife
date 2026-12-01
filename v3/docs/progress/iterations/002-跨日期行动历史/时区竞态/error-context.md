# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: review-regressions.spec.ts >> previews invalid legacy wall times and deletes a migrated task without losing its todo
- Location: tests/browser/review-regressions.spec.ts:84:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('dialog', { name: '检查即将导入的内容' }).getByText(/部分旧时间在所选时区不存在或无效/)
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('dialog', { name: '检查即将导入的内容' }).getByText(/部分旧时间在所选时区不存在或无效/) with timeout 10000ms
  - waiting for getByRole('dialog', { name: '检查即将导入的内容' }).getByText(/部分旧时间在所选时区不存在或无效/)

```

```yaml
- dialog "检查即将导入的内容":
  - heading "检查即将导入的内容" [level=2]
  - paragraph: 确认后替换当前工作区，并自动保存替换前备份。
  - button "关闭"
  - paragraph: 1 份计划 · 0 条日志 · 2 条时间记录 · 1 条待办
  - heading "兼容迁移提示" [level=3]
  - list:
    - listitem: 旧版原始设置和数据已完整保留，部分功能将在后续迁移中承接。
  - button "取消"
  - button "确认替换并导入"
```

# Test source

```ts
  1   | import { expect, test, type Page } from '@playwright/test'
  2   |
  3   | const errors = new WeakMap<Page, string[]>()
  4   | test.beforeEach(({ page }) => {
  5   |   errors.set(page, [])
  6   |   page.on('pageerror', error => errors.get(page)!.push(error.message))
  7   |   page.on('console', entry => { if (['warning', 'error'].includes(entry.type())) errors.get(page)!.push(entry.text()) })
  8   | })
  9   | test.afterEach(({ page }) => expect(errors.get(page)).toEqual([]))
  10  |
  11  | for (const [zone, date] of [['America/Santiago', '2026-09-06'], ['America/Havana', '2026-03-08']]) {
  12  |   test.describe(zone!, () => {
  13  |     test.use({ timezoneId: zone })
  14  |     test('opens the DST midnight day and saves its time plan', async ({ page }) => {
  15  |       await page.clock.install({ time: new Date(date + 'T12:00:00Z') })
  16  |       await page.goto('/')
  17  |       await expect(page.getByRole('heading', { level: 1 })).toHaveText('让每一份投入，都有迹可循。')
  18  |       await page.goto('/#/time?date=' + date)
  19  |       await page.getByRole('button', { name: '新建分配方案', exact: true }).click()
  20  |       const dialog = page.getByRole('dialog', { name: '新建分配方案', exact: true })
  21  |       await dialog.getByLabel('名称', { exact: true }).fill('DST 日方案')
  22  |       await dialog.getByRole('button', { name: '保存', exact: true }).click()
  23  |       await expect(dialog).not.toBeVisible()
  24  |       await expect(page.getByRole('heading', { name: 'DST 日方案', exact: true })).toBeVisible()
  25  |       await page.reload()
  26  |       await expect(page.getByRole('heading', { name: 'DST 日方案', exact: true })).toBeVisible()
  27  |     })
  28  |   })
  29  | }
  30  |
  31  | test('keeps a metadata-edited built-in category localized but preserves a custom rename', async ({ page }) => {
  32  |   await page.goto('/#/more/categories')
  33  |   await page.getByRole('button', { name: '编辑: 工作', exact: true }).click()
  34  |   let dialog = page.getByRole('dialog', { name: '编辑', exact: true })
  35  |   await dialog.getByRole('spinbutton').fill('8')
  36  |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  37  |   await expect(dialog).not.toBeVisible()
  38  |   await page.goto('/#/more/settings')
  39  |   await page.getByRole('combobox', { name: '语言', exact: true }).selectOption('en-US')
  40  |   await page.goto('/#/more/categories')
  41  |   await expect(page.getByRole('button', { name: 'Edit: Work', exact: true })).toBeVisible()
  42  |   await page.getByRole('button', { name: 'Edit: Work', exact: true }).click()
  43  |   dialog = page.getByRole('dialog', { name: 'Edit', exact: true })
  44  |   await dialog.getByRole('textbox', { name: 'Title', exact: true }).fill('我的工作')
  45  |   await dialog.getByRole('button', { name: 'Save', exact: true }).click()
  46  |   await expect(dialog).not.toBeVisible()
  47  |   await page.goto('/#/more/settings')
  48  |   await page.getByRole('combobox', { name: 'Language', exact: true }).selectOption('zh-CN')
  49  |   await page.goto('/#/more/categories')
  50  |   await page.reload()
  51  |   await expect(page.getByRole('button', { name: '编辑: 我的工作', exact: true })).toBeVisible()
  52  | })
  53  |
  54  | test('editing a template leaves an automatic date free to follow later calendar rules', async ({ page }) => {
  55  |   await page.goto('/#/time?date=2026-11-11')
  56  |   await page.getByRole('button', { name: '新建分配方案', exact: true }).click()
  57  |   let dialog = page.getByRole('dialog')
  58  |   await dialog.getByLabel('名称', { exact: true }).fill('原默认方案')
  59  |   await dialog.getByLabel('设为其他日期的默认方案', { exact: true }).check()
  60  |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  61  |   await expect(dialog).not.toBeVisible()
  62  |   await page.goto('/#/time?date=2026-11-12')
  63  |   const panel = page.locator('.panel').filter({ has: page.getByRole('heading', { name: '分配方案', exact: true }) })
  64  |   await panel.getByRole('button', { name: '更多操作', exact: true }).click()
  65  |   await page.getByRole('menuitem', { name: '编辑分配方案', exact: true }).click()
  66  |   dialog = page.getByRole('dialog')
  67  |   await expect(dialog.getByLabel('同时将此方案指定给当前日期', { exact: true })).not.toBeChecked()
  68  |   await dialog.getByLabel('名称', { exact: true }).fill('编辑后的原方案')
  69  |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  70  |   await expect(dialog).not.toBeVisible()
  71  |   await panel.getByRole('button', { name: '更多操作', exact: true }).click()
  72  |   await page.getByRole('menuitem', { name: '新建分配方案', exact: true }).click()
  73  |   dialog = page.getByRole('dialog')
  74  |   await dialog.getByLabel('名称', { exact: true }).fill('新默认方案')
  75  |   await dialog.getByLabel('设为其他日期的默认方案', { exact: true }).check()
  76  |   await dialog.getByLabel('同时将此方案指定给当前日期', { exact: true }).uncheck()
  77  |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  78  |   await expect(dialog).not.toBeVisible()
  79  |   await expect(panel.getByRole('heading', { name: '新默认方案', exact: true })).toBeVisible()
  80  |   await page.goto('/#/time?date=2026-11-11')
  81  |   await expect(panel.getByRole('heading', { name: '编辑后的原方案', exact: true })).toBeVisible()
  82  | })
  83  |
  84  | test('previews invalid legacy wall times and deletes a migrated task without losing its todo', async ({ page }) => {
  85  |   await page.goto('/#/settings')
  86  |   await page.getByLabel('时区', { exact: true }).fill('America/Santiago')
  87  |   await page.getByLabel('时区', { exact: true }).press('Tab')
  88  |   const source = {
  89  |     records: { '2026-09-06': [{ start: '00:30', end: '00:45', content: '不存在的时间' }, { start: '01:00', end: '01:30', content: '真实有效记录' }] },
  90  |     planHelper: { plans: [{ head: { index: 7, name: '迁移计划', date: [2026, 9, 6] }, main: [{ name: '章节', plan: [null, { content: '可删除任务', is_active: true }] }], log: [] }] },
  91  |     todos: [{ id: 'related', title: '保留的待办', created_at: '2026-09-06T04:00:00Z', related_plan_id: 7, related_plan_task_id: 'A1' }],
  92  |   }
  93  |   await page.getByLabel('导入存档', { exact: true }).setInputFiles({ name: 'legacy-review.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(source)) })
  94  |   let dialog = page.getByRole('dialog', { name: '检查即将导入的内容' })
> 95  |   await expect(dialog.getByText(/部分旧时间在所选时区不存在或无效/)).toBeVisible()
      |                                                      ^ Error: expect(locator).toBeVisible() failed
  96  |   await dialog.getByRole('button', { name: '确认替换并导入', exact: true }).click()
  97  |   await expect(dialog).not.toBeVisible()
  98  |   await page.goto('/#/time?date=2026-09-06')
  99  |   await expect(page.locator('.list-row')).toHaveCount(1)
  100 |   await expect(page.locator('.list-row')).toContainText('真实有效记录')
  101 |   await page.goto('/#/plans')
  102 |   await page.getByRole('link', { name: /迁移计划/ }).click()
  103 |   await page.getByRole('button', { name: '更多操作', exact: true }).first().click()
  104 |   await page.getByRole('menuitem', { name: '删除', exact: true }).click()
  105 |   dialog = page.getByRole('dialog')
  106 |   await expect(dialog).toContainText('相关待办会保留')
  107 |   await dialog.getByRole('button', { name: '确认', exact: true }).click()
  108 |   await expect(page.getByText('可删除任务', { exact: true })).not.toBeVisible()
  109 |   await page.goto('/#/todos')
  110 |   await expect(page.locator('.list-row')).toContainText('保留的待办')
  111 |   await page.reload()
  112 |   await expect(page.locator('.list-row')).toContainText('保留的待办')
  113 | })
  114 |
```