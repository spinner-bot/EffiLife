import { expect, test } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'
import type { Plan, PlanNode } from '../../src/domain/models'
import { exportForTest, restoreForTest } from '../helpers/workspace-archive'

const at = '2026-12-02T04:00:00Z'
function fixture() {
  const ws = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  const plan: Plan = { id: 'issue', title: '年刊校样', description: '', categoryId: 'work', createdAt: at, updatedAt: at, logs: [], nodes: [] }
  function add(id: string, title: string, parentId: string | null, extra: Partial<PlanNode> = {}) {
    plan.nodes.push({ id, title, parentId, kind: 'task', description: '', order: plan.nodes.length, estimatedMinutes: 0, ...extra })
  }
  for (const [id, title] of [['main','正文'],['appendix','附录']] as const) {
    add(id,title,null,{ kind: 'section' }); add(id+'-notes','注释',id,{ kind: 'group' })
    add(id+' /#%','核对引文',id+'-notes',{ description: '确认作者译名', categoryId: 'study' })
  }
  add('finished','核对合同','appendix-notes',{ completedAt: at })
  ws.plans.push(plan)
  return { ws, add }
}

test('finds a folded same-name item, records untimed progress and reveals only its original branch', async ({ page }, info) => {
  const { ws } = fixture()
  await restoreForTest(page, ws)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/plans/issue')
  const tree = page.locator('.plan-tree')
  for (const title of ['正文','注释','附录']) await tree.getByRole('button', { name: title, exact: true }).last().click()
  await expect(tree.getByRole('link', { name: '核对引文' })).toHaveCount(0)
  const search = page.getByRole('searchbox', { name: '查找计划子项', exact: true })
  await search.fill('引文')
  const rows = page.locator('.task-search-result')
  await expect(rows).toHaveCount(2)
  await expect(rows.first()).toContainText('正文 › 注释')
  await search.fill('附录 作者译名')
  await expect(rows).toHaveCount(1)
  await expect(rows).toContainText('附录 › 注释')
  await expect(rows).toContainText('学习')
  await rows.screenshot({ path: info.outputPath('appendix-result.png') })
  const record = rows.getByRole('button', { name: '记录进展: 核对引文' })
  await record.focus()
  await record.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByLabel('计划子项')).toHaveValue('appendix /#%')
  await dialog.getByLabel('同时记录实际用时').uncheck()
  await dialog.getByLabel('这次做了什么？').fill('已向作者确认两处译名')
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  await expect(dialog).toBeHidden()
  await expect(record).toBeFocused()
  await page.getByRole('button', { name: '清除筛选' }).click()
  await expect(search).toBeFocused()
  await expect(tree.getByRole('link', { name: '核对引文' })).toHaveCount(0)
  await search.fill('附录 引文')
  await rows.getByRole('button', { name: '在计划树中定位: 核对引文' }).click()
  const target = tree.getByRole('link', { name: '核对引文', exact: true })
  await expect(target).toHaveCount(1)
  await expect(target).toBeFocused()
  await expect(tree.getByRole('button', { name: '正文', exact: true })).toHaveAttribute('aria-expanded', 'false')
  const saved = await exportForTest(page)
  expect(saved.plans[0]?.logs).toMatchObject([{ taskId: 'appendix /#%', content: '已向作者确认两处译名', kind: 'progress', recordIds: [] }])
  expect(saved.plans[0]?.nodes).toEqual(ws.plans[0]?.nodes)
  expect(saved.records).toEqual([])
})

test('keeps paged unfinished search on reload and returns to the chosen result in an archived plan', async ({ page }) => {
  const { ws, add } = fixture()
  ws.preferences.locale = 'en-US'
  ws.plans[0]!.archivedAt = at
  for (let i=1; i<=35; i++) add('proof-'+i, 'Proof '+i, 'appendix')
  add('past','Proof 99','appendix',{ completedAt: at })
  await restoreForTest(page, ws)
  await page.goto('/#/plans/issue')
  const search = page.getByRole('searchbox', { name: 'Find plan items' })
  await search.fill('Ｐｒｏｏｆ')
  await expect(page.getByRole('status')).toContainText('36')
  await page.getByRole('checkbox', { name: 'Unfinished only' }).check()
  await expect(page.getByRole('status')).toContainText('35')
  await expect(page.locator('.task-search-result')).toHaveCount(30)
  await page.getByRole('button', { name: 'Show more items' }).click()
  const chosen = page.getByRole('link', { name: 'Proof 31', exact: true })
  await expect(chosen).toBeFocused()
  await expect(page.getByRole('button', { name: /Record progress:/ })).toHaveCount(0)
  await chosen.press('Enter')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Proof 31')
  await page.reload()
  await page.locator('.back-link').click()
  await expect(chosen).toBeFocused()
  await expect(search).toHaveValue('Ｐｒｏｏｆ')
  await expect(page.getByRole('checkbox', { name: 'Unfinished only' })).toBeChecked()
  await expect(page.locator('.task-search-result')).toHaveCount(35)
  await search.fill('missing title')
  await expect(page.getByRole('status')).toHaveText('No matching items')
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(search).toBeFocused()
  await expect(page.locator('.plan-tree a.task-title-link')).toHaveCount(39)
})
