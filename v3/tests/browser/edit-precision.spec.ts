import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import JSZip from 'jszip'
import { emptyWorkspace } from '../../src/domain/initial'
import type { Workspace } from '../../src/domain/models'

const start = '2026-11-01T06:15:18.400Z', end = '2026-11-01T06:45:47.625Z'
async function restore(page: Page) {
  const state = emptyWorkspace('3.2.6', end, 'America/New_York')
  state.records.push({ id: 'fold', title: '复查夜间工作', note: '', categoryId: 'work', startAt: start, endAt: end, source: 'archive', timing: 'actual' },
    { id: 'short', title: '半分钟', note: '', categoryId: 'work', startAt: '2026-11-02T14:00:05.123Z', endAt: '2026-11-02T14:00:35.456Z', source: 'archive', timing: 'actual' })
  state.todos.push({ id: 'review', title: '凌晨交稿', description: '', categoryId: 'work',
    createdAt: start, updatedAt: start, startAt: start, deadline: end,
    priorityRank: 1, urgent: false, important: false, estimatedMinutes: 0, status: 'pending', recordIds: [], tags: [],
    readReminder: { deadline: end, stage: 'upcoming' } })
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'precision.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: '确认替换并导入' }).click()
  await expect(dialog).not.toBeVisible()
}
async function exported(page: Page): Promise<Workspace> {
  await page.goto('/#/more/settings')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: '导出存档' }).click()
  const path = await (await download).path()
  const zip = await JSZip.loadAsync(await readFile(path!))
  return JSON.parse(await zip.file('payload/workspace.json')!.async('string'))
}

test('editing just the note on a repeated wall time preserves both exact archive instants', async ({ page }, info) => {
  await restore(page)
  await page.goto('/#/time/records/fold')
  await page.getByRole('button', { name: '编辑', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('30 分钟 29.225 秒')
  await expect(dialog).toContainText('01:15:18.400')
  await expect(dialog).toContainText('GMT-5')
  await dialog.screenshot({ path: info.outputPath('exact-edit.png') })
  await dialog.getByLabel('这次做了什么？').fill('仅修改备注')
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  await expect(dialog).not.toBeVisible()
  expect((await exported(page)).records.find(item => item.id === 'fold')).toMatchObject({ startAt: start, endAt: end, note: '仅修改备注' })
})

test('an unchanged sub-minute interval remains editable from the day list', async ({ page }) => {
  await restore(page)
  await page.goto('/#/time?date=2026-11-02')
  await page.locator('.compact-record').getByRole('button', { name: '更多操作' }).click()
  await page.getByRole('menuitem', { name: '编辑', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('30.333 秒')
  await dialog.getByLabel('名称', { exact: true }).fill('更正标题')
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  await expect(dialog).not.toBeVisible()
  expect((await exported(page)).records.find(item => item.id === 'short')).toMatchObject({ title: '更正标题', startAt: '2026-11-02T14:00:05.123Z', endAt: '2026-11-02T14:00:35.456Z' })
})

test('adjusting one endpoint in the second 01:00 keeps its occurrence and the other endpoint', async ({ page }) => {
  await restore(page)
  await page.goto('/#/time/records/fold')
  await page.getByRole('button', { name: '编辑', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('结束时间').fill('2026-11-01T01:50')
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  await expect(dialog).not.toBeVisible()
  expect((await exported(page)).records.find(item => item.id === 'fold')).toMatchObject({ startAt: start, endAt: '2026-11-01T06:50:00.000Z' })
})

test('renaming a to-do preserves its precise deadline and its read receipt', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-01T06:20:00Z'))
  await restore(page)
  async function edit() {
    await page.goto('/#/todos?todo=review')
    await page.locator('.list-row[data-selected=true]').getByRole('button', { name: '更多操作' }).click()
    await page.getByRole('menuitem', { name: '编辑', exact: true }).click()
    return page.getByRole('dialog')
  }
  const dialog = await edit()
  await dialog.getByLabel('名称', { exact: true }).fill('凌晨提交定稿')
  await dialog.getByRole('button', { name: '保存' }).click()
  await expect(dialog).not.toBeVisible()
  expect((await exported(page)).todos[0]).toMatchObject({ title: '凌晨提交定稿', deadline: end, readReminder: { deadline: end, stage: 'upcoming' } })
  await expect(page.locator('.inbox-link')).toHaveAccessibleName('收件箱，0 条未读')
  await edit()
  await dialog.getByLabel(/截止时间/).fill('2026-11-01T01:50')
  await dialog.getByRole('button', { name: '保存' }).click()
  await expect(dialog).not.toBeVisible()
  const rescheduled = (await exported(page)).todos[0]!
  expect(rescheduled.deadline).toBe('2026-11-01T06:50:00.000Z')
  expect(rescheduled.readReminder).toBeUndefined()
  await expect(page.locator('.inbox-link')).toHaveAccessibleName('收件箱，1 条未读')
})
