import { expect, test, type Page } from '@playwright/test'
import { emptyWorkspace } from '../../src/domain/initial'
import type { Todo } from '../../src/domain/models'
import { exportForTest, restoreForTest } from '../helpers/workspace-archive'

const now = '2026-12-02T03:00:00Z', deadline = '2026-12-02T02:12:48.375Z'
function fixture(at = now, due = deadline, zone = 'Asia/Shanghai') {
  const ws = emptyWorkspace('3.2.6', at, zone)
  const todo: Todo = { id: 'book /#%', title: '交还借书', description: '带借书证', categoryId: 'study', status: 'in-progress',
    deadline: due, startAt: at, createdAt: at, updatedAt: at, priorityRank: 3, urgent: false, important: true,
    estimatedMinutes: 10, tags: ['图书馆'], recordIds: ['walk'], pinned: true, subtasks: [{ id: 'card', title: '带借书证', completed: true, completedAt: at }] }
  ws.todos.push(todo)
  ws.records.push({ id: 'walk', title: '去图书馆', categoryId: 'study', todoId: todo.id, note: '', source: 'manual', timing: 'actual', startAt: '2026-01-02T10:00:00Z', endAt: '2026-01-02T10:05:00Z' })
  return { ws, todo }
}
async function fixed(page: Page, at = now) { await page.clock.setFixedTime(new Date(at)) }

test('moves an overdue reminder to tomorrow without losing its seconds, history, or the open agenda in another window', async ({ page, context }, info) => {
  const { ws, todo } = fixture()
  todo.readReminder = { stage: 'overdue', deadline, snoozedUntil: '2026-12-02T05:00:00Z' }
  await fixed(page)
  await restoreForTest(page, ws)
  await page.setViewportSize({ width: 320, height: 760 })
  const agenda = await context.newPage()
  await fixed(agenda)
  await agenda.goto('/#/todos/due?entry=home')
  await expect(agenda.locator('.due-link')).toHaveText(/交还借书/)
  await page.goto('/#/inbox')
  const action = page.getByRole('button', { name: '调整截止时间 · 交还借书' })
  const form = page.getByRole('dialog', { name: '调整截止时间' })
  await action.press('Enter')
  const field = form.getByLabel('新截止时间', { exact: true })
  await expect(field).toBeFocused()
  await expect(field).toHaveValue('2026-12-02T10:12:48.375')
  await expect(form.getByRole('button', { name: '保存' })).toBeDisabled()
  await form.getByRole('button', { name: '明天同一时间' }).click()
  await expect(field).toHaveValue('2026-12-03T10:12:48.375')
  await form.getByRole('button', { name: '取消' }).click()
  await expect(action).toBeFocused()
  await expect(page.locator('.wake-time time')).toHaveAttribute('datetime', todo.readReminder.snoozedUntil!)
  await action.click()
  await form.getByRole('button', { name: '明天同一时间' }).click()
  await page.locator('.toast').waitFor({ state: 'hidden' })
  await form.screenshot({ path: info.outputPath('mobile-deadline.png') })
  expect(await form.evaluate(el => el.scrollWidth <= el.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
  await form.getByRole('button', { name: '保存' }).click()
  await expect(action).toBeFocused()
  await expect(page.locator('.inbox-row time')).toHaveAttribute('datetime','2026-12-03T02:12:48.375Z')
  await expect(page.locator('.inbox-link')).toHaveAccessibleName('收件箱，1 条未读')
  await expect(agenda.locator('.due-row')).toHaveCount(0)
  await agenda.goto('/#/')
  const dueLink = agenda.getByRole('link', { name: '截至今天', exact: true })
  await expect(agenda.locator('.stat').filter({ has: dueLink }).locator('.stat-value')).toHaveText('1')
  await dueLink.click()
  await expect(agenda.getByRole('heading', { name: '截至今天的待办都处理好了' })).toBeVisible()
  await page.reload()
  await expect(page.locator('.wake-time')).toHaveCount(0)
  await page.locator('.filter-tab').last().click()
  await action.click()
  await field.fill('2026-12-20T09:15')
  await form.getByRole('button', { name: '保存' }).click()
  await expect(page.locator('.filter-tab').last()).toBeFocused()
  await expect(page.locator('.inbox-row')).toHaveCount(0)
  const stored = await exportForTest(page)
  expect(stored.todos[0]).toMatchObject({ id: todo.id, title: todo.title, description: todo.description, pinned: true, status: 'in-progress', deadline: '2026-12-20T01:15:00.000Z', subtasks: todo.subtasks, recordIds: ['walk'] })
  expect(stored.todos[0]?.readReminder).toBeUndefined()
  expect(stored.records).toEqual(ws.records)
  await agenda.close()
})

for (const series of [false,true]) test('monthly rescheduling survives an archive transfer with future scope ' + series, async ({ page, browser }) => {
  const at = '2026-01-31T12:00:00Z', old = '2026-01-31T09:15:32.375Z'
  const { ws, todo } = fixture(at, old, 'UTC')
  todo.recurrence = { frequency: 'month', interval: 1, anchorDay: 31 }
  await fixed(page, at)
  await restoreForTest(page, ws)
  await page.goto('/#/todos/due')
  await page.getByRole('button', { name: /调整截止时间/ }).click()
  const form = page.getByRole('dialog')
  await form.getByLabel('新截止时间', { exact:true }).fill('2026-02-02T10:20:49.501')
  const future = form.getByRole('checkbox', { name: '后续也按新截止时间重复' })
  await expect(future).not.toBeChecked()
  if (series) await future.check()
  await form.getByRole('button', { name: '保存' }).click()
  await expect(page.locator('.due-agenda')).toBeFocused()
  const saved = await exportForTest(page)
  const receiving = await browser.newContext({ timezoneId: 'Asia/Tokyo' })
  try {
    const other = await receiving.newPage()
    await fixed(other, '2026-02-02T11:00:00Z')
    await restoreForTest(other, saved)
    await other.goto('/#/todos/due')
    await other.getByRole('button', { name: '标记完成: 交还借书' }).click()
    await expect(other.locator('.due-row')).toHaveCount(0)
    const after = await exportForTest(other)
    expect(after.todos).toHaveLength(2)
    expect(after.todos[0]).toMatchObject({ deadline: '2026-02-02T10:20:49.501Z', status:'completed', recordIds:['walk'] })
    expect(after.todos[1]).toMatchObject({ previousOccurrenceId:todo.id, recordIds:[], deadline: series ? '2026-03-02T10:20:49.501Z' : '2026-02-28T09:15:32.375Z' })
  } finally { await receiving.close() }
})

test('selects an exact occurrence in English and rejects a skipped hour or an older schedule after another window saves', async ({ page, context }, info) => {
  const at = '2026-11-01T03:00:00Z'
  const { ws } = fixture(at,'2026-10-31T22:15:00Z','America/New_York')
  ws.preferences.locale = 'en-US'
  await fixed(page, at)
  await restoreForTest(page, ws)
  const other = await context.newPage()
  await fixed(other, at)
  for (const tab of [page,other]) {
    await tab.goto('/#/inbox')
    await tab.getByRole('button', { name: /Change deadline/ }).click()
    await expect(tab.getByRole('dialog')).toBeVisible()
  }
  const form = page.getByRole('dialog'), field = form.getByLabel('New deadline')
  await field.fill('2026-03-08T02:15:32.375')
  await form.getByRole('button', { name: 'Save', exact:true }).click()
  await expect(form.getByRole('alert')).toContainText(/time zone|local time/i)
  await field.fill('2026-11-01T01:15:32.375')
  const pick = form.getByRole('combobox')
  await expect(pick).toHaveValue('')
  await expect(pick.locator('option')).toHaveText([/UTC offset/, /GMT-4/, /GMT-5/])
  await pick.selectOption('2026-11-01T06:15:32.375Z')
  await form.screenshot({ path: info.outputPath('repeat-hour.png') })
  await form.getByRole('button', { name: 'Save', exact:true }).click()
  await expect(page.locator('.inbox-row time')).toHaveAttribute('datetime','2026-11-01T06:15:32.375Z')
  await other.getByLabel('New deadline').fill('2026-11-02T09:00')
  await other.getByRole('dialog').getByRole('button', { name:'Save',exact:true }).click()
  await expect(other.getByRole('alert')).toContainText('changed')
  await other.close()
  const saved = await exportForTest(page)
  expect(saved.todos[0]?.deadline).toBe('2026-11-01T06:15:32.375Z')
})
