# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: history-dates.spec.ts >> shared dates, open bounds and invalid ranges operate on the action day
- Location: tests/browser/history-dates.spec.ts:61:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.activity-row')
Expected: 4
Received: 30
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" locator('.activity-row') with timeout 10000ms
  - waiting for locator('.activity-row')
    24 × locator resolved to 30 elements
       - unexpected value "30"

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
      - paragraph [ref=e41]: 浪兮效率生活 v3.7.1
    - generic [ref=e42]:
      - banner [ref=e43]:
        - generic [ref=e44]: 浪兮效率生活 / 行动历史
        - time [ref=e45]: 11月11日星期三
        - generic [ref=e46]:
          - link "收件箱，0 条未读" [ref=e47] [cursor=pointer]:
            - /url: "#/inbox"
          - button "记录行动" [ref=e51] [cursor=pointer]
      - main [ref=e53]:
        - generic [ref=e55]:
          - link "返回" [ref=e56] [cursor=pointer]:
            - /url: "#/"
          - heading "行动历史" [level=1] [ref=e59]
        - generic [ref=e60]:
          - generic [ref=e61]:
            - generic [ref=e62]:
              - generic [ref=e63]: 搜索行动、备注或关联目标
              - searchbox "搜索行动、备注或关联目标" [ref=e64]
            - generic [ref=e65]:
              - generic [ref=e66]: 记录来源
              - combobox "记录来源" [ref=e67]:
                - option "全部" [selected]
                - option "时间记录"
                - option "计划日志"
                - option "完成待办"
            - status [ref=e68]: 共 37 条
          - generic [ref=e69]:
            - heading "2026年11月8日周日" [level=2] [ref=e71]
            - link "学习 界限后 00:00 不足 1 分钟 阅读" [ref=e72] [cursor=pointer]:
              - /url: "#/time/records/%E7%95%8C%E9%99%90%E5%90%8E?from=history"
              - generic [ref=e77]:
                - paragraph [ref=e78]:
                  - generic [ref=e79]: 学习
                  - text: 界限后
                - generic [ref=e80]:
                  - strong [ref=e81]: 00:00
                  - generic [ref=e82]: 不足 1 分钟
                - paragraph [ref=e83]: 阅读
          - generic [ref=e86]:
            - heading "2026年11月7日周六" [level=2] [ref=e88]
            - link "学习 界限内 23:59 不足 1 分钟 阅读" [ref=e89] [cursor=pointer]:
              - /url: "#/time/records/%E7%95%8C%E9%99%90%E5%86%85?from=history"
              - generic [ref=e94]:
                - paragraph [ref=e95]:
                  - generic [ref=e96]: 学习
                  - text: 界限内
                - generic [ref=e97]:
                  - strong [ref=e98]: 23:59
                  - generic [ref=e99]: 不足 1 分钟
                - paragraph [ref=e100]: 阅读
          - generic [ref=e103]:
            - heading "2026年11月3日周二" [level=2] [ref=e105]
            - link "学习 同周阅读 0 12:00 不足 1 分钟 阅读" [ref=e106] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%200?from=history"
              - generic [ref=e111]:
                - paragraph [ref=e112]:
                  - generic [ref=e113]: 学习
                  - text: 同周阅读 0
                - generic [ref=e114]:
                  - strong [ref=e115]: 12:00
                  - generic [ref=e116]: 不足 1 分钟
                - paragraph [ref=e117]: 阅读
            - link "学习 同周阅读 1 12:00 不足 1 分钟 阅读" [ref=e120] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%201?from=history"
              - generic [ref=e125]:
                - paragraph [ref=e126]:
                  - generic [ref=e127]: 学习
                  - text: 同周阅读 1
                - generic [ref=e128]:
                  - strong [ref=e129]: 12:00
                  - generic [ref=e130]: 不足 1 分钟
                - paragraph [ref=e131]: 阅读
            - link "学习 同周阅读 10 12:00 不足 1 分钟 阅读" [ref=e134] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2010?from=history"
              - generic [ref=e139]:
                - paragraph [ref=e140]:
                  - generic [ref=e141]: 学习
                  - text: 同周阅读 10
                - generic [ref=e142]:
                  - strong [ref=e143]: 12:00
                  - generic [ref=e144]: 不足 1 分钟
                - paragraph [ref=e145]: 阅读
            - link "学习 同周阅读 11 12:00 不足 1 分钟 阅读" [ref=e148] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2011?from=history"
              - generic [ref=e153]:
                - paragraph [ref=e154]:
                  - generic [ref=e155]: 学习
                  - text: 同周阅读 11
                - generic [ref=e156]:
                  - strong [ref=e157]: 12:00
                  - generic [ref=e158]: 不足 1 分钟
                - paragraph [ref=e159]: 阅读
            - link "学习 同周阅读 12 12:00 不足 1 分钟 阅读" [ref=e162] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2012?from=history"
              - generic [ref=e167]:
                - paragraph [ref=e168]:
                  - generic [ref=e169]: 学习
                  - text: 同周阅读 12
                - generic [ref=e170]:
                  - strong [ref=e171]: 12:00
                  - generic [ref=e172]: 不足 1 分钟
                - paragraph [ref=e173]: 阅读
            - link "学习 同周阅读 13 12:00 不足 1 分钟 阅读" [ref=e176] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2013?from=history"
              - generic [ref=e181]:
                - paragraph [ref=e182]:
                  - generic [ref=e183]: 学习
                  - text: 同周阅读 13
                - generic [ref=e184]:
                  - strong [ref=e185]: 12:00
                  - generic [ref=e186]: 不足 1 分钟
                - paragraph [ref=e187]: 阅读
            - link "学习 同周阅读 14 12:00 不足 1 分钟 阅读" [ref=e190] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2014?from=history"
              - generic [ref=e195]:
                - paragraph [ref=e196]:
                  - generic [ref=e197]: 学习
                  - text: 同周阅读 14
                - generic [ref=e198]:
                  - strong [ref=e199]: 12:00
                  - generic [ref=e200]: 不足 1 分钟
                - paragraph [ref=e201]: 阅读
            - link "学习 同周阅读 15 12:00 不足 1 分钟 阅读" [ref=e204] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2015?from=history"
              - generic [ref=e209]:
                - paragraph [ref=e210]:
                  - generic [ref=e211]: 学习
                  - text: 同周阅读 15
                - generic [ref=e212]:
                  - strong [ref=e213]: 12:00
                  - generic [ref=e214]: 不足 1 分钟
                - paragraph [ref=e215]: 阅读
            - link "学习 同周阅读 16 12:00 不足 1 分钟 阅读" [ref=e218] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2016?from=history"
              - generic [ref=e223]:
                - paragraph [ref=e224]:
                  - generic [ref=e225]: 学习
                  - text: 同周阅读 16
                - generic [ref=e226]:
                  - strong [ref=e227]: 12:00
                  - generic [ref=e228]: 不足 1 分钟
                - paragraph [ref=e229]: 阅读
            - link "学习 同周阅读 17 12:00 不足 1 分钟 阅读" [ref=e232] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2017?from=history"
              - generic [ref=e237]:
                - paragraph [ref=e238]:
                  - generic [ref=e239]: 学习
                  - text: 同周阅读 17
                - generic [ref=e240]:
                  - strong [ref=e241]: 12:00
                  - generic [ref=e242]: 不足 1 分钟
                - paragraph [ref=e243]: 阅读
            - link "学习 同周阅读 18 12:00 不足 1 分钟 阅读" [ref=e246] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2018?from=history"
              - generic [ref=e251]:
                - paragraph [ref=e252]:
                  - generic [ref=e253]: 学习
                  - text: 同周阅读 18
                - generic [ref=e254]:
                  - strong [ref=e255]: 12:00
                  - generic [ref=e256]: 不足 1 分钟
                - paragraph [ref=e257]: 阅读
            - link "学习 同周阅读 19 12:00 不足 1 分钟 阅读" [ref=e260] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2019?from=history"
              - generic [ref=e265]:
                - paragraph [ref=e266]:
                  - generic [ref=e267]: 学习
                  - text: 同周阅读 19
                - generic [ref=e268]:
                  - strong [ref=e269]: 12:00
                  - generic [ref=e270]: 不足 1 分钟
                - paragraph [ref=e271]: 阅读
            - link "学习 同周阅读 2 12:00 不足 1 分钟 阅读" [ref=e274] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%202?from=history"
              - generic [ref=e279]:
                - paragraph [ref=e280]:
                  - generic [ref=e281]: 学习
                  - text: 同周阅读 2
                - generic [ref=e282]:
                  - strong [ref=e283]: 12:00
                  - generic [ref=e284]: 不足 1 分钟
                - paragraph [ref=e285]: 阅读
            - link "学习 同周阅读 20 12:00 不足 1 分钟 阅读" [ref=e288] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2020?from=history"
              - generic [ref=e293]:
                - paragraph [ref=e294]:
                  - generic [ref=e295]: 学习
                  - text: 同周阅读 20
                - generic [ref=e296]:
                  - strong [ref=e297]: 12:00
                  - generic [ref=e298]: 不足 1 分钟
                - paragraph [ref=e299]: 阅读
            - link "学习 同周阅读 21 12:00 不足 1 分钟 阅读" [ref=e302] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2021?from=history"
              - generic [ref=e307]:
                - paragraph [ref=e308]:
                  - generic [ref=e309]: 学习
                  - text: 同周阅读 21
                - generic [ref=e310]:
                  - strong [ref=e311]: 12:00
                  - generic [ref=e312]: 不足 1 分钟
                - paragraph [ref=e313]: 阅读
            - link "学习 同周阅读 22 12:00 不足 1 分钟 阅读" [ref=e316] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2022?from=history"
              - generic [ref=e321]:
                - paragraph [ref=e322]:
                  - generic [ref=e323]: 学习
                  - text: 同周阅读 22
                - generic [ref=e324]:
                  - strong [ref=e325]: 12:00
                  - generic [ref=e326]: 不足 1 分钟
                - paragraph [ref=e327]: 阅读
            - link "学习 同周阅读 23 12:00 不足 1 分钟 阅读" [ref=e330] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2023?from=history"
              - generic [ref=e335]:
                - paragraph [ref=e336]:
                  - generic [ref=e337]: 学习
                  - text: 同周阅读 23
                - generic [ref=e338]:
                  - strong [ref=e339]: 12:00
                  - generic [ref=e340]: 不足 1 分钟
                - paragraph [ref=e341]: 阅读
            - link "学习 同周阅读 24 12:00 不足 1 分钟 阅读" [ref=e344] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2024?from=history"
              - generic [ref=e349]:
                - paragraph [ref=e350]:
                  - generic [ref=e351]: 学习
                  - text: 同周阅读 24
                - generic [ref=e352]:
                  - strong [ref=e353]: 12:00
                  - generic [ref=e354]: 不足 1 分钟
                - paragraph [ref=e355]: 阅读
            - link "学习 同周阅读 25 12:00 不足 1 分钟 阅读" [ref=e358] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2025?from=history"
              - generic [ref=e363]:
                - paragraph [ref=e364]:
                  - generic [ref=e365]: 学习
                  - text: 同周阅读 25
                - generic [ref=e366]:
                  - strong [ref=e367]: 12:00
                  - generic [ref=e368]: 不足 1 分钟
                - paragraph [ref=e369]: 阅读
            - link "学习 同周阅读 26 12:00 不足 1 分钟 阅读" [ref=e372] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2026?from=history"
              - generic [ref=e377]:
                - paragraph [ref=e378]:
                  - generic [ref=e379]: 学习
                  - text: 同周阅读 26
                - generic [ref=e380]:
                  - strong [ref=e381]: 12:00
                  - generic [ref=e382]: 不足 1 分钟
                - paragraph [ref=e383]: 阅读
            - link "学习 同周阅读 27 12:00 不足 1 分钟 阅读" [ref=e386] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2027?from=history"
              - generic [ref=e391]:
                - paragraph [ref=e392]:
                  - generic [ref=e393]: 学习
                  - text: 同周阅读 27
                - generic [ref=e394]:
                  - strong [ref=e395]: 12:00
                  - generic [ref=e396]: 不足 1 分钟
                - paragraph [ref=e397]: 阅读
            - link "学习 同周阅读 28 12:00 不足 1 分钟 阅读" [ref=e400] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2028?from=history"
              - generic [ref=e405]:
                - paragraph [ref=e406]:
                  - generic [ref=e407]: 学习
                  - text: 同周阅读 28
                - generic [ref=e408]:
                  - strong [ref=e409]: 12:00
                  - generic [ref=e410]: 不足 1 分钟
                - paragraph [ref=e411]: 阅读
            - link "学习 同周阅读 29 12:00 不足 1 分钟 阅读" [ref=e414] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%2029?from=history"
              - generic [ref=e419]:
                - paragraph [ref=e420]:
                  - generic [ref=e421]: 学习
                  - text: 同周阅读 29
                - generic [ref=e422]:
                  - strong [ref=e423]: 12:00
                  - generic [ref=e424]: 不足 1 分钟
                - paragraph [ref=e425]: 阅读
            - link "学习 同周阅读 3 12:00 不足 1 分钟 阅读" [ref=e428] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%203?from=history"
              - generic [ref=e433]:
                - paragraph [ref=e434]:
                  - generic [ref=e435]: 学习
                  - text: 同周阅读 3
                - generic [ref=e436]:
                  - strong [ref=e437]: 12:00
                  - generic [ref=e438]: 不足 1 分钟
                - paragraph [ref=e439]: 阅读
            - link "学习 同周阅读 4 12:00 不足 1 分钟 阅读" [ref=e442] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%204?from=history"
              - generic [ref=e447]:
                - paragraph [ref=e448]:
                  - generic [ref=e449]: 学习
                  - text: 同周阅读 4
                - generic [ref=e450]:
                  - strong [ref=e451]: 12:00
                  - generic [ref=e452]: 不足 1 分钟
                - paragraph [ref=e453]: 阅读
            - link "学习 同周阅读 5 12:00 不足 1 分钟 阅读" [ref=e456] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%205?from=history"
              - generic [ref=e461]:
                - paragraph [ref=e462]:
                  - generic [ref=e463]: 学习
                  - text: 同周阅读 5
                - generic [ref=e464]:
                  - strong [ref=e465]: 12:00
                  - generic [ref=e466]: 不足 1 分钟
                - paragraph [ref=e467]: 阅读
            - link "学习 同周阅读 6 12:00 不足 1 分钟 阅读" [ref=e470] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%206?from=history"
              - generic [ref=e475]:
                - paragraph [ref=e476]:
                  - generic [ref=e477]: 学习
                  - text: 同周阅读 6
                - generic [ref=e478]:
                  - strong [ref=e479]: 12:00
                  - generic [ref=e480]: 不足 1 分钟
                - paragraph [ref=e481]: 阅读
            - link "学习 同周阅读 7 12:00 不足 1 分钟 阅读" [ref=e484] [cursor=pointer]:
              - /url: "#/time/records/%E5%90%8C%E5%91%A8%E9%98%85%E8%AF%BB%207?from=history"
              - generic [ref=e489]:
                - paragraph [ref=e490]:
                  - generic [ref=e491]: 学习
                  - text: 同周阅读 7
                - generic [ref=e492]:
                  - strong [ref=e493]: 12:00
                  - generic [ref=e494]: 不足 1 分钟
                - paragraph [ref=e495]: 阅读
          - button "显示更早的行动" [ref=e498] [cursor=pointer]
  - iframe [ref=e499]
```

# Test source

```ts
  1  | import { expect, test, type Page } from '@playwright/test'
  2  | import { emptyWorkspace } from '../../src/domain/initial'
  3  | import { restoreForTest } from '../helpers/workspace-archive'
  4  |
  5  | async function loadHistory(page: Page) {
  6  |   const now = '2026-11-11T15:20:00.000Z'
  7  |   await page.clock.setFixedTime(new Date(now))
  8  |   const workspace = emptyWorkspace('3.2.6', now, 'America/New_York')
  9  |   workspace.preferences.weekStartsOn = 0
  10 |   function record(id: string, endAt: string) {
  11 |     workspace.records.push({ id, title: id, note: '阅读', categoryId: 'study', source: 'archive', timing: 'actual',
  12 |       startAt: new Date(Date.parse(endAt) - 1000).toISOString(), endAt })
  13 |   }
  14 |   record('界限前', '2026-11-01T03:59:59.999Z')
  15 |   record('旧页起点', '2026-11-01T04:00:00.000Z')
  16 |   record('第一次一点', '2026-11-01T05:30:00.000Z')
  17 |   record('第二次一点', '2026-11-01T06:30:00.000Z')
  18 |   record('界限内', '2026-11-08T04:59:59.999Z')
  19 |   record('界限后', '2026-11-08T05:00:00.000Z')
  20 |   for (let i = 0; i < 30; i++) record('同周阅读 ' + i, '2026-11-03T17:00:00.000Z')
  21 |   workspace.plans.push({ id: 'plan', title: '阅读计划', description: '', createdAt: now, updatedAt: now, nodes: [],
  22 |     logs: [{ id: 'note', occurredAt: '2026-11-01T04:00:00.000Z', timePrecision: 'date', content: '阅读原书', kind: 'progress', recordIds: [] }] })
  23 |   await restoreForTest(page, workspace)
  24 | }
  25 |
  26 | test('last week follows the workspace calendar and returns focus to the original expanded result', async ({ page }, info) => {
  27 |   await loadHistory(page)
  28 |   await page.goto('/#/history')
  29 |   await page.getByRole('searchbox').fill('阅读')
  30 |   const previous = page.getByRole('button', { name: '上周', exact: true })
  31 |   await expect(previous).toBeVisible()
  32 |   await previous.click()
  33 |   await expect(page.getByLabel('起始日期')).toHaveValue('2026-11-01')
  34 |   await expect(page.getByLabel('截止日期')).toHaveValue('2026-11-07')
  35 |   await page.getByLabel('记录来源').selectOption('record')
  36 |   const rows = page.locator('.activity-row')
  37 |   await expect(rows).toHaveCount(30)
  38 |   await page.getByRole('button', { name: '显示更早的行动' }).click()
  39 |   await expect(rows).toHaveCount(34)
  40 |   const oldest = rows.filter({ hasText: '旧页起点' })
  41 |   await oldest.click()
  42 |   await page.reload()
  43 |   await page.getByRole('link', { name: '返回', exact: true }).click()
  44 |   await expect(rows).toHaveCount(34)
  45 |   await expect(oldest).toBeFocused()
  46 |   await expect(oldest).toBeInViewport()
  47 |   await expect(page.getByLabel('起始日期')).toHaveValue('2026-11-01')
  48 |   await expect(page.getByLabel('记录来源')).toHaveValue('record')
  49 |   await expect(page.getByRole('searchbox')).toHaveValue('阅读')
  50 |   await page.setViewportSize({ width: 390, height: 844 })
  51 |   await page.getByLabel('起始日期').scrollIntoViewIfNeeded()
  52 |   await page.screenshot({ path: info.outputPath('date-range-mobile.png') })
  53 |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  54 |   await page.getByRole('button', { name: '全部日期', exact: true }).click()
  55 |   await expect(page.getByLabel('记录来源')).toHaveValue('record')
  56 |   await expect(page.getByRole('searchbox')).toHaveValue('阅读')
  57 |   await expect(page.getByLabel('截止日期')).toHaveValue('')
  58 |   await expect(rows).toHaveCount(30)
  59 | })
  60 |
  61 | test('shared dates, open bounds and invalid ranges operate on the action day', async ({ page }) => {
  62 |   await loadHistory(page)
  63 |   await page.goto('/#/history?since=2026-11-01&until=2026-11-01')
  64 |   const rows = page.locator('.activity-row')
> 65 |   await expect(rows).toHaveCount(4)
     |                      ^ Error: expect(locator).toHaveCount(expected) failed
  66 |   await expect(rows.filter({ hasText: '第一次一点' })).toBeVisible()
  67 |   await expect(rows.filter({ hasText: '第二次一点' })).toBeVisible()
  68 |   await rows.filter({ hasText: '阅读原书' }).click()
  69 |   await page.getByRole('link', { name: /返回 · 行动历史/ }).click()
  70 |   await expect(rows.filter({ hasText: '阅读原书' })).toBeFocused()
  71 |   await page.getByLabel('起始日期').fill('')
  72 |   await expect(rows).toHaveCount(5)
  73 |   await page.getByLabel('起始日期').fill('2026-11-03')
  74 |   await expect(page.getByRole('alert')).toContainText('检查日期范围')
  75 |   await expect(rows).toHaveCount(0)
  76 |   await page.getByLabel('截止日期').fill('')
  77 |   await expect(rows).toHaveCount(30)
  78 |   await page.getByRole('button', { name: '本周', exact: true }).click()
  79 |   await expect(page.getByLabel('起始日期')).toHaveValue('2026-11-08')
  80 |   await expect(rows).toHaveCount(1)
  81 |   await expect(rows).toContainText('界限后')
  82 | })
  83 |
```