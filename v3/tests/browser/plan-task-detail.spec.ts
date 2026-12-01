import { expect, test } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'
import { restoreForTest } from '../helpers/workspace-archive'

test('opens an untimed task from its tree title without including a sibling’s time or progress', async ({ page }) => {
  const at = '2026-04-08T01:00:00Z', state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  const node = { kind: 'task' as const, description: '', parentId: null, categoryId: 'work', estimatedMinutes: 0 }
  state.plans.push({ id: 'publication', title: '春季校样', description: '', createdAt: at, updatedAt: at,
    nodes: [{ ...node, id: 'citations', title: '核对引文', order: 0 }, { ...node, id: 'tables', title: '核对表格', order: 1 }],
    logs: [{ id: 'log-a', kind: 'progress', occurredAt: at, taskId: 'citations', content: '已核对三条出处', recordIds: [] },
      { id: 'log-b', kind: 'progress', occurredAt: '2026-04-08T01:20:00Z', taskId: 'tables', content: '复核表格数据', recordIds: ['timed'] }] })
  state.records.push({ id: 'timed', title: '复核表格数据', note: '', categoryId: 'work', source: 'manual', timing: 'actual', planId: 'publication', taskId: 'tables', logId: 'log-b',
    startAt: at, endAt: '2026-04-08T01:20:00Z' })
  await restoreForTest(page, state)
  await page.goto('/#/plans/publication')
  const source = page.locator('[data-node-id="citations"]').getByRole('link', { name: '核对引文', exact: true })
  await expect(source).toBeVisible()
  await source.click()
  await expect(page.getByRole('heading', { name: '核对引文', exact: true })).toBeVisible()
  await expect(page.getByText('已核对三条出处', { exact: true })).toBeVisible()
  await expect(page.getByText('复核表格数据', { exact: true })).toHaveCount(0)
  await expect(page.getByText('0 分钟', { exact: true })).toBeVisible()
  await expect(page.getByText('20 分钟', { exact: true })).toHaveCount(0)
  await page.reload()
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(source).toBeFocused()
})
