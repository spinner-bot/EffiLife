import { expect, test, type Page } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'

async function restoreExample(page: Page) {
  const at = '2024-03-01T08:00:00Z'
  const data = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  for (let i = 0; i < 32; i++) data.records.push({
    id: 'record-' + i, title: '阅读笔记 ' + i, categoryId: 'study', note: i === 4 ? '图书馆借阅目录' : '',
    startAt: '2024-03-01T07:45:00Z', endAt: at, source: 'manual', timing: 'actual',
  })
  data.plans.push({ id: 'plan', title: '自学课程', description: '', createdAt: at, updatedAt: at, nodes: [],
    logs: [{ id: 'log', kind: 'progress', content: '复习了自然选择', recordIds: [], occurredAt: '2024-02-25T00:00:00Z', timePrecision: 'date' }] })
  data.todos.push({ id: 'todo', title: '归还书籍', description: '', completedAt: at, status: 'completed', categoryId: 'study',
    createdAt: at, updatedAt: at, startAt: at, priorityRank: 0, urgent: false, important: false, estimatedMinutes: 0, tags: [], recordIds: [] })
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'history.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)) })
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: '确认替换并导入' }).click()
  await expect(dialog).not.toBeVisible()
  await page.goto('/#/')
  await expect(page.locator('.activity-row')).toHaveCount(5)
  await page.getByRole('link', { name: '行动历史' }).click()
}

test('older actions remain searchable and paginated after opening their original records', async ({ page }, info) => {
  await restoreExample(page)
  const rows = page.locator('.activity-row')
  await expect(rows).toHaveCount(30)
  await page.getByRole('button', { name: '显示更早的行动' }).click()
  await expect(rows).toHaveCount(34)
  await expect(page.getByRole('heading', { name: /2月25日/ })).toBeVisible()
  const search = page.getByRole('searchbox')
  await search.fill('借阅目录')
  await expect(rows).toHaveCount(1)
  await rows.first().focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('阅读笔记 4')
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await page.reload()
  await expect(search).toHaveValue('借阅目录')
  await expect(rows).toHaveCount(1)
  await search.fill('缺少的关键词')
  await expect(page.getByText('没有匹配的行动')).toBeVisible()
  await page.getByRole('button', { name: '清除筛选' }).click()
  await page.getByLabel('记录来源').selectOption('log')
  await expect(rows).toHaveCount(1)
  await expect(rows).toContainText('复习了自然选择')
  await expect(rows).not.toContainText('08:00')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.screenshot({ path: info.outputPath('mobile-log-history.png') })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await rows.click()
  await expect(page.locator('.log-entry[data-selected=true]')).toContainText('复习了自然选择')
  await page.getByRole('link', { name: /返回 · 行动历史/ }).click()
  await expect(page.getByLabel('记录来源')).toHaveValue('log')
  await page.getByLabel('记录来源').selectOption('todo')
  await rows.click()
  await expect(page.locator('.list-row[data-selected=true]')).toContainText('归还书籍')
  await page.getByRole('link', { name: '返回', exact: true }).click()
  await expect(page.getByLabel('记录来源')).toHaveValue('todo')
})

test('empty history is reachable in English from a fresh workspace', async ({ page }) => {
  await page.goto('/#/more/settings')
  await page.getByRole('combobox', { name: '语言', exact: true }).selectOption('en-US')
  await page.goto('/#/')
  await page.getByRole('link', { name: 'Activity history' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Activity history')
  await expect(page.getByRole('searchbox')).toHaveAccessibleName('Search actions, notes or linked goals')
  await expect(page.getByLabel('Start date', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Last week' })).toBeVisible()
  await expect(page.locator('.activity-row')).toHaveCount(0)
  await expect(page.locator('.empty h3')).toBeVisible()
})
