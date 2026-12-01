# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: record-task-path.spec.ts >> identifies the intended same-name task by group inside unified recording and saves progress there
- Location: tests/browser/record-task-path.spec.ts:5:1

# Error details

```
Error: expect(received).toHaveLength(expected)

Expected length: 1
Received length: 0
Received array:  []
```

# Page snapshot

```yaml
- generic:
  - generic:
    - link [aria-hidden]:
      - /url: "#main-content"
      - text: 跳到主要内容
    - generic [aria-hidden]:
      - complementary:
        - generic:
          - link:
            - /url: "#/"
            - text: 浪兮效率生活
          - paragraph: 时间与生活，彼此关联
        - navigation:
          - link:
            - /url: "#/"
            - generic: 总览
          - link:
            - /url: "#/plans"
            - generic: 计划
          - link:
            - /url: "#/time"
            - generic: 时间
          - link:
            - /url: "#/todos"
            - generic: 待办
          - link:
            - /url: "#/more"
            - generic: 更多
        - generic:
          - paragraph: 浪兮效率生活 v3.13.0
      - generic:
        - banner:
          - generic: 浪兮效率生活 / 总览
          - time: 12月2日星期三
          - generic:
            - link:
              - /url: "#/inbox"
            - button: 记录行动
        - main:
          - generic:
            - generic:
              - paragraph: 属于你的生活节奏
              - heading [level=1]: 让每一份投入，都有迹可循。
              - paragraph: 看看时间去了哪里，也看看重要的事情推进到了哪里。
          - generic:
            - generic:
              - generic:
                - paragraph: 已记录时间
                - strong: 0 分钟
            - generic:
              - generic:
                - paragraph: 并行计划
                - strong: "1"
            - generic:
              - generic:
                - paragraph: 待处理事项
                - strong: "0"
          - generic:
            - generic:
              - generic:
                - generic:
                  - generic:
                    - heading [level=2]: 今天的时间
                    - paragraph: 12月2日星期三
                  - generic:
                    - link:
                      - /url: "#/weekly"
                      - text: 每周回顾
                    - link:
                      - /url: "#/time"
                      - text: 查看时间
                - generic:
                  - img:
                    - generic:
                      - generic: 0 分钟
                      - generic: 已记录时间
                  - generic:
                    - generic:
                      - heading [level=3]: 从一次真实行动开始
                      - paragraph: 记录工作、学习、吃饭或休息；有关联的计划，也会一并留下进展。
                    - generic:
                      - generic: 尚未记录
                      - generic: 24 小时
              - generic:
                - generic:
                  - generic:
                    - heading [level=2]: 本周打卡
                  - link:
                    - /url: "#/check-ins"
                    - text: 习惯打卡
                - generic:
                  - paragraph: 选一项想坚持的事。记录行动后，当天会自动点亮。
              - generic:
                - generic:
                  - generic:
                    - heading [level=2]: 正在推进
                  - link:
                    - /url: "#/plans"
                    - text: 查看计划
                - link:
                  - /url: "#/plans/proof"
                  - generic:
                    - paragraph: 校样
                    - generic:
                      - generic: 已完成 0 / 2 项
                      - generic: 0 次推进
            - generic:
              - generic:
                - generic:
                  - generic:
                    - heading [level=2]: 别忘了这些小事
                  - link:
                    - /url: "#/todos"
                    - generic: 待办
                - generic: 暂时没有待处理的小事
              - generic:
                - generic:
                  - generic:
                    - heading [level=2]: 最近的行动
                  - link:
                    - /url: "#/history"
                    - text: 行动历史
                - generic:
                  - heading [level=3]: 从一次真实行动开始
                  - button: 记录行动
    - iframe [ref=e1]
    - status [ref=e2]:
      - generic [ref=e6]: 存档已导入
      - button "关闭" [ref=e7] [cursor=pointer]
  - dialog "记录一次行动" [active] [ref=e12]:
    - heading "记录一次行动" [level=2] [ref=e13]
    - paragraph [ref=e14]: 时间与进展，一次留下。
    - button "关闭" [ref=e15] [cursor=pointer]
    - generic [ref=e19]:
      - generic [ref=e20]:
        - generic [ref=e21]:
          - generic [ref=e22]: 关联事项
          - combobox "关联事项" [ref=e23]:
            - option "独立生活记录"
            - option "校样" [selected]
        - generic [ref=e24]:
          - generic [ref=e25]: 计划子项
          - combobox "计划子项" [ref=e26]:
            - option "记录整份计划的进展" [selected]
            - option "核对引用"
            - option "核对引用"
      - generic [ref=e27]:
        - generic [ref=e28]: 这次做了什么？
        - textbox "这次做了什么？" [ref=e29]:
          - /placeholder: 留下这次行动或进展…
      - generic [ref=e30]:
        - generic [ref=e31]: 时间类别
        - combobox "时间类别" [ref=e32]:
          - option "工作"
          - option "学习"
          - option "生活" [selected]
          - option "休息"
          - option "运动"
          - option "＋新建时间类别"
      - generic [ref=e33] [cursor=pointer]:
        - checkbox "同时记录实际用时" [checked] [ref=e34]
        - generic [ref=e35]: 同时记录实际用时
      - generic [ref=e37]:
        - generic [ref=e38]:
          - generic [ref=e39]: 开始时间
          - textbox "开始时间" [ref=e40]
        - generic [ref=e41]:
          - generic [ref=e42]: 结束时间
          - textbox "结束时间" [ref=e43]: 2026-12-02T03:34
        - generic [ref=e44]:
          - generic [ref=e45]: 本次实际用时 · 分钟
          - spinbutton "本次实际用时 · 分钟" [ref=e46]
      - generic [ref=e47]:
        - button "取消" [ref=e48] [cursor=pointer]
        - button "保存" [ref=e49] [cursor=pointer]
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test'
  2  | import { emptyWorkspace } from '../../src/domain/initial'
  3  | import { exportForTest, restoreForTest } from '../helpers/workspace-archive'
  4  |
  5  | test('identifies the intended same-name task by group inside unified recording and saves progress there', async ({ page }) => {
  6  |   const at = '2026-04-08T01:00:00Z', state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  7  |   const base = { estimatedMinutes: 0, description: '' }
  8  |   state.plans.push({ id: 'proof', title: '校样', description: '', createdAt: at, updatedAt: at, logs: [], nodes: [
  9  |     { ...base, id: 'text', title: '正文', kind: 'group', order: 0, parentId: null, categoryId: 'work' },
  10 |     { ...base, id: 'text-check', title: '核对引用', kind: 'task', order: 0, parentId: 'text' },
  11 |     { ...base, id: 'appendix', title: '附录', kind: 'group', order: 1, parentId: null, categoryId: 'study' },
  12 |     { ...base, id: 'appendix-check', title: '核对引用', kind: 'task', order: 0, parentId: 'appendix' },
  13 |   ] })
  14 |   await restoreForTest(page, state)
  15 |   await page.goto('/#/')
  16 |   await page.locator('.app-topbar').getByRole('button', { name: '记录行动' }).click()
  17 |   const dialog = page.getByRole('dialog')
  18 |   await dialog.getByLabel('关联事项').selectOption('plan:proof')
  19 |   const selector = dialog.getByLabel('计划子项')
  20 |   const options = selector.locator('option')
  21 |   await expect(options).toHaveCount(3)
  22 |   const visible = await options.evaluateAll(nodes => nodes.map(option => {
  23 |     const item = option as HTMLOptionElement
  24 |     return { text: (item.closest('optgroup')?.label || '') + ' ' + item.label, value: item.value }
  25 |   }))
  26 |   const chosen = visible.filter(row => row.text.includes('附录') && row.text.includes('核对引用'))
> 27 |   expect(chosen).toHaveLength(1)
     |                  ^ Error: expect(received).toHaveLength(expected)
  28 |   await selector.selectOption(chosen[0]!.value)
  29 |   await expect(dialog.getByLabel('时间类别').locator('option:checked')).toHaveText('学习')
  30 |   await dialog.getByLabel('同时记录实际用时').uncheck()
  31 |   await dialog.getByLabel('这次做了什么？').fill('附录已补齐两处书名')
  32 |   await dialog.getByRole('button', { name: '保存' }).click()
  33 |   await expect(dialog).toBeHidden()
  34 |   const saved = await exportForTest(page)
  35 |   expect(saved.plans[0]!.logs).toMatchObject([{ taskId: 'appendix-check', content: '附录已补齐两处书名', kind: 'progress' }])
  36 |   expect(saved.records).toHaveLength(0)
  37 | })
  38 |
```
