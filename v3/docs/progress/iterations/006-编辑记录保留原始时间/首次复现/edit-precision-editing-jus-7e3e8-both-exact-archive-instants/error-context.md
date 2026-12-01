# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: edit-precision.spec.ts >> editing just the note on a repeated wall time preserves both exact archive instants
- Location: tests/browser/edit-precision.spec.ts:28:1

# Error details

```
Error: expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "endAt": "2026-11-01T06:45:47.625Z",
+   "endAt": "2026-11-01T05:45:00.000Z",
    "note": "仅修改备注",
-   "startAt": "2026-11-01T06:15:18.400Z",
+   "startAt": "2026-11-01T05:15:00.000Z",
  }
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
      - paragraph [ref=e41]: 浪兮效率生活 v3.6.0
    - generic [ref=e42]:
      - banner [ref=e43]:
        - generic [ref=e44]: 浪兮效率生活 / 让工具适合你的生活。
        - time [ref=e45]: 12月1日星期二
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
                - combobox "时区" [ref=e75]: America/New_York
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
                - paragraph [ref=e103]: 版本 3.6.0 · 时间与生活，彼此关联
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
  1  | import { expect, test, type Page } from '@playwright/test'
  2  | import { readFile } from 'node:fs/promises'
  3  | import JSZip from 'jszip'
  4  | import { emptyWorkspace } from '../../src/domain/initial'
  5  | import type { Workspace } from '../../src/domain/models'
  6  | 
  7  | const start = '2026-11-01T06:15:18.400Z', end = '2026-11-01T06:45:47.625Z'
  8  | async function restore(page: Page) {
  9  |   const state = emptyWorkspace('3.2.6', end, 'America/New_York')
  10 |   state.records.push({ id: 'fold', title: '复查夜间工作', note: '', categoryId: 'work', startAt: start, endAt: end, source: 'archive', timing: 'actual' },
  11 |     { id: 'short', title: '半分钟', note: '', categoryId: 'work', startAt: '2026-11-02T14:00:05.123Z', endAt: '2026-11-02T14:00:35.456Z', source: 'archive', timing: 'actual' })
  12 |   await page.goto('/#/more/settings')
  13 |   await page.getByLabel('导入存档').setInputFiles({ name: 'precision.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  14 |   const dialog = page.getByRole('dialog')
  15 |   await dialog.getByRole('button', { name: '确认替换并导入' }).click()
  16 |   await expect(dialog).not.toBeVisible()
  17 | }
  18 | async function exported(page: Page, id: string) {
  19 |   await page.goto('/#/more/settings')
  20 |   const download = page.waitForEvent('download')
  21 |   await page.getByRole('button', { name: '导出存档' }).click()
  22 |   const path = await (await download).path()
  23 |   const zip = await JSZip.loadAsync(await readFile(path!))
  24 |   const state: Workspace = JSON.parse(await zip.file('payload/workspace.json')!.async('string'))
  25 |   return state.records.find(item => item.id === id)
  26 | }
  27 | 
  28 | test('editing just the note on a repeated wall time preserves both exact archive instants', async ({ page }) => {
  29 |   await restore(page)
  30 |   await page.goto('/#/time/records/fold')
  31 |   await page.getByRole('button', { name: '编辑', exact: true }).click()
  32 |   const dialog = page.getByRole('dialog')
  33 |   await dialog.getByLabel('这次做了什么？').fill('仅修改备注')
  34 |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  35 |   await expect(dialog).not.toBeVisible()
> 36 |   expect(await exported(page, 'fold')).toMatchObject({ startAt: start, endAt: end, note: '仅修改备注' })
     |                                        ^ Error: expect(received).toMatchObject(expected)
  37 | })
  38 | 
  39 | test('an unchanged sub-minute interval remains editable from the day list', async ({ page }) => {
  40 |   await restore(page)
  41 |   await page.goto('/#/time?date=2026-11-02')
  42 |   await page.locator('.compact-record').getByRole('button', { name: '更多操作' }).click()
  43 |   await page.getByRole('menuitem', { name: '编辑', exact: true }).click()
  44 |   const dialog = page.getByRole('dialog')
  45 |   await dialog.getByLabel('名称', { exact: true }).fill('更正标题')
  46 |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  47 |   await expect(dialog).not.toBeVisible()
  48 |   expect(await exported(page, 'short')).toMatchObject({ title: '更正标题', startAt: '2026-11-02T14:00:05.123Z', endAt: '2026-11-02T14:00:35.456Z' })
  49 | })
  50 | 
  51 | test('adjusting one endpoint in the second 01:00 keeps its occurrence and the other endpoint', async ({ page }) => {
  52 |   await restore(page)
  53 |   await page.goto('/#/time/records/fold')
  54 |   await page.getByRole('button', { name: '编辑', exact: true }).click()
  55 |   const dialog = page.getByRole('dialog')
  56 |   await dialog.getByLabel('结束时间').fill('2026-11-01T01:50')
  57 |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  58 |   await expect(dialog).not.toBeVisible()
  59 |   expect(await exported(page, 'fold')).toMatchObject({ startAt: start, endAt: '2026-11-01T06:50:00.000Z' })
  60 | })
  61 | 
  62 | 
```