# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: capture-precision.spec.ts >> a progress-only log uses the present occurrence of a repeated hour and adds no time record
- Location: tests/browser/capture-precision.spec.ts:26:1

# Error details

```
Error: expect(received).toMatchObject(expected)

- Expected  - 1
+ Received  + 1

  Object {
    "kind": "progress",
-   "occurredAt": "2026-11-01T06:18:00.000Z",
+   "occurredAt": "2026-11-01T05:18:00.000Z",
    "recordIds": Array [],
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
      - paragraph [ref=e41]: 浪兮效率生活 v3.7.0
    - generic [ref=e42]:
      - banner [ref=e43]:
        - generic [ref=e44]: 浪兮效率生活 / 让工具适合你的生活。
        - time [ref=e45]: 11月1日星期日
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
                - paragraph [ref=e103]: 版本 3.7.0 · 时间与生活，彼此关联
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
      - generic [ref=e143]: 行动已记录
      - button "关闭" [ref=e144] [cursor=pointer]
    - status [ref=e148]:
      - generic [ref=e152]: 存档已导出
      - button "关闭" [ref=e153] [cursor=pointer]
```

# Test source

```ts
  1  | import { expect, test, type Page } from '@playwright/test'
  2  | import { emptyWorkspace } from '../../src/domain/initial'
  3  | import { restoreForTest, exportForTest } from '../helpers/workspace-archive'
  4  |
  5  | async function recorder(page: Page) {
  6  |   await page.goto('/#/')
  7  |   await page.locator('.app-topbar').getByRole('button', { name: '记录行动' }).click()
  8  |   return page.getByRole('dialog')
  9  | }
  10 |
  11 | test('a typed 45-minute duration across the fallback stays 45 minutes in the saved record', async ({ page }) => {
  12 |   const now = '2026-11-01T07:15:00.000Z'
  13 |   await page.clock.setFixedTime(new Date(now))
  14 |   await restoreForTest(page, emptyWorkspace('3.2.6', now, 'America/New_York'))
  15 |   const form = await recorder(page)
  16 |   await form.getByLabel('名称', { exact: true }).fill('夜间读书')
  17 |   const minutes = form.getByRole('spinbutton', { name: /用时/ })
  18 |   await minutes.fill('45')
  19 |   await expect(form.getByLabel('开始时间', { exact: true })).toHaveValue('2026-11-01T01:30')
  20 |   await expect(minutes).toHaveValue('45')
  21 |   await form.getByRole('button', { name: '保存', exact: true }).click()
  22 |   await expect(form).not.toBeVisible()
  23 |   expect((await exportForTest(page)).records).toMatchObject([{ startAt: '2026-11-01T06:30:00.000Z', endAt: now, timing: 'actual' }])
  24 | })
  25 |
  26 | test('a progress-only log uses the present occurrence of a repeated hour and adds no time record', async ({ page }) => {
  27 |   const now = '2026-11-01T06:18:00.000Z'
  28 |   await page.clock.setFixedTime(new Date(now))
  29 |   const workspace = emptyWorkspace('3.2.6', now, 'America/New_York')
  30 |   workspace.plans.push({ id: 'read', title: '计划', description: '', categoryId: 'study', createdAt: now, updatedAt: now, nodes: [], logs: [] })
  31 |   await restoreForTest(page, workspace)
  32 |   const form = await recorder(page)
  33 |   await form.getByRole('combobox', { name: '关联事项' }).selectOption('plan:read')
  34 |   await form.getByLabel('这次做了什么？').fill('初步核对资料')
  35 |   await form.getByLabel('同时记录实际用时').uncheck()
  36 |   await form.getByRole('button', { name: '保存', exact: true }).click()
  37 |   await expect(form).not.toBeVisible()
  38 |   const saved = await exportForTest(page)
> 39 |   expect(saved.plans[0]?.logs[0]).toMatchObject({ occurredAt: now, kind: 'progress', recordIds: [] })
     |                                   ^ Error: expect(received).toMatchObject(expected)
  40 |   expect(saved.records).toHaveLength(0)
  41 | })
  42 |
  43 | test('confirming an exact observation preserves the 22.375 seconds and records it once', async ({ page }, info) => {
  44 |   const now = '2026-12-02T08:01:00.000Z', observed = '2026-12-02T08:00:37.625Z'
  45 |   await page.clock.setFixedTime(new Date(now))
  46 |   const workspace = emptyWorkspace('3.2.6', now, 'UTC')
  47 |   workspace.records.push({ id: 'past', categoryId: 'life', title: '上一件事', note: '', source: 'archive', timing: 'actual',
  48 |     startAt: '2026-12-02T07:45:00.000Z', endAt: observed })
  49 |   await restoreForTest(page, workspace)
  50 |   const form = await recorder(page)
  51 |   await form.getByLabel('名称', { exact: true }).fill('接续事项')
  52 |   await form.getByRole('button', { name: '将参考区间填入表单' }).click()
  53 |   await form.getByRole('button', { name: '保存', exact: true }).click()
  54 |   await expect(form).not.toBeVisible()
  55 |   const saved = await exportForTest(page)
  56 |   expect(saved.records).toHaveLength(2)
  57 |   expect(saved.records[1]).toMatchObject({ startAt: observed, endAt: now, timing: 'confirmed-reference' })
  58 |   await page.goto('/#/time/records/' + saved.records[1]!.id)
  59 |   await expect(page.locator('.detail-grid')).toContainText('22.375 秒')
  60 |   await page.screenshot({ path: info.outputPath('confirmed-exact-reference.png') })
  61 | })
  62 |
```