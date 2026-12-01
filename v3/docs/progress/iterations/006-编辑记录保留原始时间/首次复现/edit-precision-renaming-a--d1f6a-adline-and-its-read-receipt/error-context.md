# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: edit-precision.spec.ts >> renaming a to-do preserves its precise deadline and its read receipt
- Location: tests/browser/edit-precision.spec.ts:70:1

# Error details

```
Error: expect(received).toMatchObject(expected)

- Expected  - 5
+ Received  + 1

  Object {
-   "deadline": "2026-11-01T06:45:47.625Z",
-   "readReminder": Object {
-     "deadline": "2026-11-01T06:45:47.625Z",
-     "stage": "upcoming",
-   },
+   "deadline": "2026-11-01T05:45:00.000Z",
    "title": "凌晨提交定稿",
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
      - paragraph [ref=e41]: 浪兮效率生活 v3.6.1
    - generic [ref=e42]:
      - banner [ref=e43]:
        - generic [ref=e44]: 浪兮效率生活 / 让工具适合你的生活。
        - time [ref=e45]: 11月1日星期日
        - generic [ref=e46]:
          - link "收件箱，1 条未读" [ref=e47] [cursor=pointer]:
            - /url: "#/inbox"
            - generic [aria-hidden] [ref=e51]: "1"
          - button "记录行动" [ref=e52] [cursor=pointer]
      - main [ref=e54]:
        - generic [ref=e56]:
          - link "返回" [ref=e57] [cursor=pointer]:
            - /url: "#/more"
          - heading "让工具适合你的生活。" [level=1] [ref=e60]
          - paragraph [ref=e61]: 外观、语言与数据，都可以清楚地管理。
        - generic [ref=e62]:
          - generic [ref=e63]:
            - heading "语言" [level=2] [ref=e66]
            - generic [ref=e67]:
              - generic [ref=e68]:
                - generic [ref=e69]: 语言
                - combobox "语言" [ref=e70]:
                  - option "简体中文" [selected]
                  - option "English"
              - generic [ref=e71]:
                - generic [ref=e72]: 每周的第一天
                - combobox "每周的第一天" [ref=e73]:
                  - option "周一" [selected]
                  - option "周二"
                  - option "周三"
                  - option "周四"
                  - option "周五"
                  - option "周六"
                  - option "周日"
              - generic [ref=e74]:
                - generic [ref=e75]: 时区
                - combobox "时区" [ref=e76]: America/New_York
          - generic [ref=e77]:
            - generic [ref=e78]:
              - heading "数据与恢复" [level=2] [ref=e81]
              - generic [ref=e83]:
                - generic [ref=e84]:
                  - button "导出存档" [ref=e85] [cursor=pointer]
                  - button "导入存档" [ref=e89] [cursor=pointer]
                  - button "恢复上一份有效备份" [ref=e93] [cursor=pointer]
                - button "导入存档" [ref=e97]
            - generic [ref=e98]:
              - heading "关于浪兮效率生活" [level=2] [ref=e101]
              - generic [ref=e102]:
                - strong [ref=e103]: 浪兮效率生活
                - paragraph [ref=e104]: 版本 3.6.1 · 时间与生活，彼此关联
          - generic [ref=e105]:
            - heading "顶栏时间与日期" [level=2] [ref=e108]
            - generic [ref=e109]:
              - generic [ref=e110]:
                - generic [ref=e111]: 显示内容
                - combobox "显示内容" [ref=e112]:
                  - option "仅日期" [selected]
                  - option "仅时间"
                  - option "时间与日期"
              - generic [ref=e113]:
                - generic [ref=e114]: 时制
                - combobox "时制" [disabled] [ref=e115]:
                  - option "24 小时制" [selected]
                  - option "12 小时制"
              - generic [ref=e116] [cursor=pointer]:
                - checkbox "12 小时制显示 AM / PM（本地化时段）" [checked] [disabled] [ref=e117]
                - text: 12 小时制显示 AM / PM（本地化时段）
              - generic [ref=e118]:
                - generic [ref=e119]: 显示位置
                - combobox "显示位置" [ref=e120]:
                  - option "右置" [selected]
                  - option "居中"
          - generic [ref=e121]:
            - generic [ref=e122]:
              - heading "扩展与资源" [level=2] [ref=e124]
              - button "安装扩展包" [ref=e125] [cursor=pointer]
            - button "安装扩展包" [ref=e127]
            - paragraph [ref=e129]: 安装主题、语言或字体，让浪兮效率生活更适合你的日常。
  - iframe [ref=e130]
  - generic:
    - status [ref=e131]:
      - generic [ref=e135]: 存档已导入
      - button "关闭" [ref=e136] [cursor=pointer]
    - status [ref=e140]:
      - generic [ref=e144]: 存档已导出
      - button "关闭" [ref=e145] [cursor=pointer]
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
  12 |   state.todos.push({ id: 'review', title: '凌晨交稿', description: '', categoryId: 'work',
  13 |     createdAt: start, updatedAt: start, startAt: start, deadline: end,
  14 |     priorityRank: 1, urgent: false, important: false, estimatedMinutes: 0, status: 'pending', recordIds: [], tags: [],
  15 |     readReminder: { deadline: end, stage: 'upcoming' } })
  16 |   await page.goto('/#/more/settings')
  17 |   await page.getByLabel('导入存档').setInputFiles({ name: 'precision.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  18 |   const dialog = page.getByRole('dialog')
  19 |   await dialog.getByRole('button', { name: '确认替换并导入' }).click()
  20 |   await expect(dialog).not.toBeVisible()
  21 | }
  22 | async function exported(page: Page): Promise<Workspace> {
  23 |   await page.goto('/#/more/settings')
  24 |   const download = page.waitForEvent('download')
  25 |   await page.getByRole('button', { name: '导出存档' }).click()
  26 |   const path = await (await download).path()
  27 |   const zip = await JSZip.loadAsync(await readFile(path!))
  28 |   return JSON.parse(await zip.file('payload/workspace.json')!.async('string'))
  29 | }
  30 |
  31 | test('editing just the note on a repeated wall time preserves both exact archive instants', async ({ page }, info) => {
  32 |   await restore(page)
  33 |   await page.goto('/#/time/records/fold')
  34 |   await page.getByRole('button', { name: '编辑', exact: true }).click()
  35 |   const dialog = page.getByRole('dialog')
  36 |   await expect(dialog).toContainText('30 分钟 29.225 秒')
  37 |   await expect(dialog).toContainText('01:15:18.400')
  38 |   await expect(dialog).toContainText('GMT-5')
  39 |   await dialog.screenshot({ path: info.outputPath('exact-edit.png') })
  40 |   await dialog.getByLabel('这次做了什么？').fill('仅修改备注')
  41 |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  42 |   await expect(dialog).not.toBeVisible()
  43 |   expect((await exported(page)).records.find(item => item.id === 'fold')).toMatchObject({ startAt: start, endAt: end, note: '仅修改备注' })
  44 | })
  45 |
  46 | test('an unchanged sub-minute interval remains editable from the day list', async ({ page }) => {
  47 |   await restore(page)
  48 |   await page.goto('/#/time?date=2026-11-02')
  49 |   await page.locator('.compact-record').getByRole('button', { name: '更多操作' }).click()
  50 |   await page.getByRole('menuitem', { name: '编辑', exact: true }).click()
  51 |   const dialog = page.getByRole('dialog')
  52 |   await expect(dialog).toContainText('30.333 秒')
  53 |   await dialog.getByLabel('名称', { exact: true }).fill('更正标题')
  54 |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  55 |   await expect(dialog).not.toBeVisible()
  56 |   expect((await exported(page)).records.find(item => item.id === 'short')).toMatchObject({ title: '更正标题', startAt: '2026-11-02T14:00:05.123Z', endAt: '2026-11-02T14:00:35.456Z' })
  57 | })
  58 |
  59 | test('adjusting one endpoint in the second 01:00 keeps its occurrence and the other endpoint', async ({ page }) => {
  60 |   await restore(page)
  61 |   await page.goto('/#/time/records/fold')
  62 |   await page.getByRole('button', { name: '编辑', exact: true }).click()
  63 |   const dialog = page.getByRole('dialog')
  64 |   await dialog.getByLabel('结束时间').fill('2026-11-01T01:50')
  65 |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  66 |   await expect(dialog).not.toBeVisible()
  67 |   expect((await exported(page)).records.find(item => item.id === 'fold')).toMatchObject({ startAt: start, endAt: '2026-11-01T06:50:00.000Z' })
  68 | })
  69 |
  70 | test('renaming a to-do preserves its precise deadline and its read receipt', async ({ page }) => {
  71 |   await page.clock.setFixedTime(new Date('2026-11-01T06:20:00Z'))
  72 |   await restore(page)
  73 |   async function edit() {
  74 |     await page.goto('/#/todos?todo=review')
  75 |     await page.locator('.list-row[data-selected=true]').getByRole('button', { name: '更多操作' }).click()
  76 |     await page.getByRole('menuitem', { name: '编辑', exact: true }).click()
  77 |     return page.getByRole('dialog')
  78 |   }
  79 |   const dialog = await edit()
  80 |   await dialog.getByLabel('名称', { exact: true }).fill('凌晨提交定稿')
  81 |   await dialog.getByRole('button', { name: '保存' }).click()
  82 |   await expect(dialog).not.toBeVisible()
> 83 |   expect((await exported(page)).todos[0]).toMatchObject({ title: '凌晨提交定稿', deadline: end, readReminder: { deadline: end, stage: 'upcoming' } })
     |                                           ^ Error: expect(received).toMatchObject(expected)
  84 |   await expect(page.locator('.inbox-link')).toHaveAccessibleName('收件箱，0 条未读')
  85 |   await edit()
  86 |   await dialog.getByLabel(/截止时间/).fill('2026-11-01T01:50')
  87 |   await dialog.getByRole('button', { name: '保存' }).click()
  88 |   await expect(dialog).not.toBeVisible()
  89 |   const rescheduled = (await exported(page)).todos[0]!
  90 |   expect(rescheduled.deadline).toBe('2026-11-01T06:50:00.000Z')
  91 |   expect(rescheduled.readReminder).toBeUndefined()
  92 |   await expect(page.locator('.inbox-link')).toHaveAccessibleName('收件箱，1 条未读')
  93 | })
  94 |
```