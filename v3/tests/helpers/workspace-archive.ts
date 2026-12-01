import { expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import JSZip from 'jszip'
import type { Workspace } from '../../src/domain/models'

export async function restoreForTest(page: Page, state: Workspace) {
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({ name: 'workspace.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: '确认替换并导入' }).click()
  await expect(dialog).not.toBeVisible()
}

export async function exportForTest(page: Page): Promise<Workspace> {
  await page.goto('/#/more/settings')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: /^(导出存档|Export archive)$/ }).click()
  const file = await (await download).path()
  const zip = await JSZip.loadAsync(await readFile(file!))
  return JSON.parse(await zip.file('payload/workspace.json')!.async('string'))
}
