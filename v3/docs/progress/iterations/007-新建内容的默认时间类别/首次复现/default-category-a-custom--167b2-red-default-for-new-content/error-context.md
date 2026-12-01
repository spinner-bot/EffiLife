# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: default-category.spec.ts >> a custom-only workspace supports quick capture and a shared default for new content
- Location: tests/browser/default-category.spec.ts:4:1

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator: locator('.list-row').filter({ hasText: '取资料' }).locator('.category-badge')
Expected: "家庭"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" locator('.list-row').filter({ hasText: '取资料' }).locator('.category-badge') with timeout 10000ms
  - waiting for locator('.list-row').filter({ hasText: '取资料' }).locator('.category-badge')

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
  - paragraph: 浪兮效率生活 v3.6.1
- banner:
  - text: 浪兮效率生活 待办
  - time: 12月2日星期三
  - link "收件箱，0 条未读":
    - /url: "#/inbox"
  - button "记录行动"
- main:
  - heading "把小事放下，把注意力留住。" [level=1]
  - paragraph: 收集日常事项，以优先排位帮助自己做选择。
  - button "添加待办"
  - text: 有什么需要记住的？
  - textbox "有什么需要记住的？": 取资料
  - button "添加待办"
  - button "待处理" [pressed]
  - button "已完成"
  - button "归档"
  - text: 搜索
  - searchbox "搜索"
  - group: 筛选与排序
  - heading "心里少放一件事" [level=3]
  - paragraph: 把需要及时处理的小事记在这里。
- iframe
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test'
  2  | import { emptyWorkspace } from '../../src/domain/initial'
  3  |
  4  | test('a custom-only workspace supports quick capture and a shared default for new content', async ({ page }, info) => {
  5  |   const at = '2026-12-02T08:30:00.000Z'
  6  |   const workspace = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  7  |   workspace.categories = [
  8  |     { id: 'home', name: '家庭', color: '#377863', icon: 'book', difficulty: 3 },
  9  |     { id: 'practice', name: '练习', color: '#6756a8', icon: 'book', difficulty: 4 },
  10 |   ]
  11 |   await page.goto('/#/more/settings')
  12 |   await page.getByLabel('导入存档').setInputFiles({ name: 'older.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(workspace)) })
  13 |   const dialog = page.getByRole('dialog')
  14 |   await dialog.getByRole('button', { name: '确认替换并导入' }).click()
  15 |   await expect(dialog).not.toBeVisible()
  16 |   await page.goto('/#/todos')
  17 |   async function capture(title: string) {
  18 |     await page.locator('.quick-capture input').fill(title)
  19 |     await page.locator('.quick-capture').getByRole('button', { name: '添加待办' }).click()
  20 |     return page.locator('.list-row').filter({ hasText: title })
  21 |   }
> 22 |   await expect((await capture('取资料')).locator('.category-badge')).toHaveText('家庭')
     |                                                                   ^ Error: expect(locator).toHaveText(expected) failed
  23 |   await page.goto('/#/more/categories')
  24 |   const choice = page.getByRole('combobox', { name: '新建内容的默认类别' })
  25 |   await expect(choice).toHaveValue('home')
  26 |   await choice.selectOption('practice')
  27 |   await expect(choice).toBeEnabled()
  28 |   await page.reload()
  29 |   await expect(choice).toHaveValue('practice')
  30 |   await page.setViewportSize({ width: 390, height: 844 })
  31 |   await page.screenshot({ path: info.outputPath('default-category.png') })
  32 |   await page.goto('/#/todos')
  33 |   await expect((await capture('视唱练习')).locator('.category-badge')).toHaveText('练习')
  34 |   await expect(page.locator('.list-row').filter({ hasText: '取资料' }).locator('.category-badge')).toHaveText('家庭')
  35 |   await page.getByRole('button', { name: '添加待办', exact: true }).first().click()
  36 |   await expect(dialog.getByRole('combobox', { name: '时间类别', exact: true })).toHaveValue('practice')
  37 |   await dialog.getByRole('button', { name: '取消' }).click()
  38 |   await page.goto('/#/plans')
  39 |   await page.getByRole('button', { name: '新建计划' }).click()
  40 |   await expect(dialog.getByRole('combobox', { name: '背景时间类别' })).toHaveValue('practice')
  41 |   await dialog.getByRole('button', { name: '取消' }).click()
  42 |   await page.goto('/#/time')
  43 |   await page.locator('.app-topbar').getByRole('button', { name: '记录行动' }).click()
  44 |   await expect(dialog.getByRole('combobox', { name: '时间类别', exact: true })).toHaveValue('practice')
  45 | })
  46 |
  47 | test('quick capture keeps the typed title while creating the first category', async ({ page }) => {
  48 |   const workspace = emptyWorkspace('3.2.6', undefined, 'UTC')
  49 |   workspace.categories = []
  50 |   await page.goto('/#/more/settings')
  51 |   await page.getByLabel('导入存档').setInputFiles({ name: 'empty-catalog.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(workspace)) })
  52 |   const dialog = page.getByRole('dialog')
  53 |   await dialog.getByRole('button', { name: '确认替换并导入' }).click()
  54 |   await expect(dialog).not.toBeVisible()
  55 |   await page.goto('/#/todos')
  56 |   const quick = page.locator('.quick-capture')
  57 |   await quick.getByRole('textbox').fill('照看花草')
  58 |   await quick.getByRole('button', { name: '添加待办' }).click()
  59 |   await expect(dialog).toBeVisible()
  60 |   await dialog.getByRole('button', { name: '取消' }).click()
  61 |   await expect(quick.getByRole('textbox')).toHaveValue('照看花草')
  62 |   await quick.getByRole('button', { name: '添加待办' }).click()
  63 |   await dialog.getByRole('textbox', { name: '名称', exact: true }).fill('园艺')
  64 |   await dialog.getByRole('button', { name: '保存' }).click()
  65 |   await expect(page.locator('.list-row').filter({ hasText: '照看花草' }).locator('.category-badge')).toHaveText('园艺')
  66 |   await expect(quick.getByRole('textbox')).toHaveValue('')
  67 | })
  68 |
```