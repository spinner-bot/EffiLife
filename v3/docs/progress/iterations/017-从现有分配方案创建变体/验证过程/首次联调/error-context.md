# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: allocation-copy.spec.ts >> derives a working-at-home allocation without reassigning the office schedule
- Location: tests/browser/allocation-copy.spec.ts:16:1

# Error details

```
Error: expect(locator).toHaveValue(expected) failed

Locator: getByRole('dialog').getByLabel('背景类别')
Expected: "rest"
Error: strict mode violation: getByRole('dialog').getByLabel('背景类别') resolved to 2 elements:
    1) <select class="select">…</select> aka getByLabel('分配方式分配制 · 只统计明确记录切分制 · 剩余时间归入背景类别')
    2) <select required="" value="rest" class="select" data-value="rest">…</select> aka getByLabel('背景类别工作生活休息＋新建时间类别')

Call log:
  - Expect "toHaveValue" getByRole('dialog').getByLabel('背景类别') with timeout 10000ms
  - waiting for getByRole('dialog').getByLabel('背景类别')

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
        - banner:
          - link:
            - /url: "#/"
            - text: 浪兮效率生活
          - time: 12月2日星期三
          - generic:
            - link:
              - /url: "#/inbox"
            - button: 记录行动
        - main:
          - generic:
            - generic:
              - link:
                - /url: "#/more"
                - text: 返回
              - heading [level=1]: 分配方案管理
              - paragraph: 管理分配方案、背景时间与默认方案。
            - generic:
              - button: 新建分配方案
          - generic:
            - generic:
              - generic:
                - paragraph:
                  - text: 办公室日
                  - generic: 背景方案（兜底）
                - paragraph: 切分制 · 剩余时间归入背景类别 · 9 小时 1 分钟
              - button
              - button
              - button
    - iframe [ref=e1]
    - status [ref=e2]:
      - generic [ref=e6]: 存档已导入
      - button "关闭" [ref=e7] [cursor=pointer]
  - dialog "复制分配方案" [ref=e12]:
    - heading "复制分配方案" [level=2] [ref=e13]
    - paragraph [ref=e14]: 沿用“办公室日”的类别与目标。可以改名和调整用时，保存后生成新方案。
    - button "关闭" [ref=e15] [cursor=pointer]
    - generic [ref=e19]:
      - generic [ref=e20]:
        - generic [ref=e21]: 名称
        - textbox "名称" [active] [ref=e22]: 办公室日（副本）
      - generic [ref=e23]:
        - generic [ref=e24]: 分配方式
        - combobox "分配方式" [ref=e25]:
          - option "分配制 · 只统计明确记录"
          - option "切分制 · 剩余时间归入背景类别" [selected]
      - generic [ref=e26]:
        - generic [ref=e27]:
          - generic [ref=e28]: 时间类别 1
          - combobox "时间类别 1" [ref=e29]:
            - option "工作" [selected]
            - option "学习"
            - option "生活"
            - option "休息"
            - option "运动"
            - option "＋新建时间类别"
        - generic [ref=e30]:
          - generic [ref=e31]: 工作 目标小时数
          - spinbutton "工作 目标小时数" [ref=e32]: "8.016666666666667"
        - button "移除类别行 1" [ref=e33] [cursor=pointer]
      - generic [ref=e37]:
        - generic [ref=e38]:
          - generic [ref=e39]: 时间类别 2
          - combobox "时间类别 2" [ref=e40]:
            - option "工作"
            - option "学习"
            - option "生活" [selected]
            - option "休息"
            - option "运动"
            - option "＋新建时间类别"
        - generic [ref=e41]:
          - generic [ref=e42]: 生活 目标小时数
          - spinbutton "生活 目标小时数" [ref=e43]: "0.9916666666666667"
        - button "移除类别行 2" [ref=e44] [cursor=pointer]
      - generic [ref=e48]:
        - generic [ref=e49]:
          - generic [ref=e50]: 时间类别 3
          - combobox "时间类别 3" [ref=e51]:
            - option "工作"
            - option "学习"
            - option "生活"
            - option "休息" [selected]
            - option "运动"
            - option "＋新建时间类别"
        - generic [ref=e52]:
          - generic [ref=e53]: 休息 目标小时数
          - spinbutton "休息 目标小时数" [ref=e54]: "0"
        - button "移除类别行 3" [ref=e55] [cursor=pointer]
      - generic [ref=e59]:
        - button "添加类别" [ref=e60] [cursor=pointer]
        - generic [ref=e62]: 合计 9.008333333333335 小时
      - generic [ref=e63]:
        - generic [ref=e64]: 背景类别
        - combobox "背景类别" [ref=e65]:
          - option "工作"
          - option "生活"
          - option "休息" [selected]
          - option "＋新建时间类别"
      - paragraph [ref=e66]: 切分制将已过去但未明确记录的时间归入背景类别。这是分配推算，不会创建实际时间记录。
      - generic [ref=e67]:
        - generic [ref=e68] [cursor=pointer]:
          - checkbox "设为其他日期的默认方案" [ref=e69]
          - text: 设为其他日期的默认方案
        - button "什么是其他日期的默认方案？" [ref=e70] [cursor=pointer]
      - generic [ref=e74]:
        - generic [ref=e75] [cursor=pointer]:
          - checkbox "同时将此方案指定给当前日期" [ref=e76]
          - text: 同时将此方案指定给当前日期
        - button "什么是指定给当前日期？" [ref=e77] [cursor=pointer]
      - generic [ref=e81]:
        - button "取消" [ref=e82] [cursor=pointer]
        - button "保存" [ref=e83] [cursor=pointer]
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test'
  2  | import { emptyWorkspace } from '../../src/domain/initial'
  3  | import { exportForTest, restoreForTest } from '../helpers/workspace-archive'
  4  | 
  5  | function officeWeek() {
  6  |   const state = emptyWorkspace('3.2.6', '2026-04-08T01:00:00Z', 'Asia/Shanghai')
  7  |   state.timePlanning = {
  8  |     plans: [{ id: 'office', name: '办公室日', mode: 'partition', backgroundCategoryId: 'rest',
  9  |       items: [{ categoryId: 'work', minutes: 481 }, { categoryId: 'life', minutes: 59.5 }, { categoryId: 'rest', minutes: 0 }] }],
  10 |     rules: [{ id: 'weekdays', kind: 'week', value: '1-5', planId: 'office' }, { id: 'fallback', kind: 'default', value: '', planId: 'office' }],
  11 |     overrides: { '2026-04-09': 'office' },
  12 |   }
  13 |   return state
  14 | }
  15 | 
  16 | test('derives a working-at-home allocation without reassigning the office schedule', async ({ page }, info) => {
  17 |   const state = officeWeek(), planning = state.timePlanning!
  18 |   await restoreForTest(page, state)
  19 |   await page.setViewportSize({ width: 390, height: 844 })
  20 |   await page.goto('/#/more')
  21 |   await page.getByRole('link', { name: /分配方案管理/ }).click()
  22 |   const copy = page.getByRole('button', { name: '复制分配方案: 办公室日', exact: true })
  23 |   await expect(copy).toBeVisible()
  24 |   await copy.focus()
  25 |   await copy.press('Enter')
  26 |   const dialog = page.getByRole('dialog')
  27 |   await expect(dialog.getByLabel('名称', { exact: true })).toHaveValue('办公室日（副本）')
> 28 |   await expect(dialog.getByLabel('背景类别')).toHaveValue('rest')
     |                                           ^ Error: expect(locator).toHaveValue(expected) failed
  29 |   await expect(dialog.getByRole('spinbutton')).toHaveCount(3)
  30 |   await expect(dialog.getByLabel('设为其他日期的默认方案')).not.toBeChecked()
  31 |   await expect(dialog.getByLabel('同时将此方案指定给当前日期')).not.toBeChecked()
  32 |   await dialog.getByLabel('名称', { exact: true }).fill('居家日')
  33 |   await dialog.getByLabel('生活 目标小时数').fill('1.2')
  34 |   await dialog.screenshot({ path: info.outputPath('copy-working-day.png') })
  35 |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  36 |   await expect(dialog).toBeHidden()
  37 |   await page.reload()
  38 |   await expect(page.locator('.row-title').filter({ hasText: '居家日' })).toHaveCount(1)
  39 |   const saved = await exportForTest(page)
  40 |   expect(saved.timePlanning!.plans).toHaveLength(2)
  41 |   expect(saved.timePlanning!.plans[0]).toEqual(planning.plans[0])
  42 |   const variant = saved.timePlanning!.plans[1]!
  43 |   expect(variant.id).not.toBe('office')
  44 |   expect(variant).toEqual({ ...planning.plans[0], id: variant.id, name: '居家日',
  45 |     items: [{ categoryId: 'work', minutes: 481 }, { categoryId: 'life', minutes: 72 }, { categoryId: 'rest', minutes: 0 }] })
  46 |   expect(saved.timePlanning!.rules).toEqual(planning.rules)
  47 |   expect(saved.timePlanning!.overrides).toEqual(planning.overrides)
  48 |   expect(saved.records).toEqual([])
  49 | })
  50 | 
  51 | test('renames an archived plan with precise minute targets without changing its stored amounts', async ({ page }) => {
  52 |   const state = officeWeek()
  53 |   await restoreForTest(page, state)
  54 |   await page.goto('/#/more/time-plans')
  55 |   await page.getByRole('button', { name: '编辑: 办公室日' }).click()
  56 |   const dialog = page.getByRole('dialog')
  57 |   await dialog.getByLabel('名称', { exact: true }).fill('办公室常规日')
  58 |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  59 |   await expect(dialog).toBeHidden()
  60 |   const saved = await exportForTest(page)
  61 |   expect(saved.timePlanning).toEqual({ ...state.timePlanning, plans: [{ ...state.timePlanning!.plans[0], name: '办公室常规日' }] })
  62 | })
  63 | 
```