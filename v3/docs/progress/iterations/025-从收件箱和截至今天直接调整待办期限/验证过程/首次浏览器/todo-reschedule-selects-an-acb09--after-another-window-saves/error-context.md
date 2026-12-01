# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: todo-reschedule.spec.ts >> selects an exact occurrence in English and rejects a skipped hour or an older schedule after another window saves
- Location: tests/browser/todo-reschedule.spec.ts:99:1

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: page.waitForEvent: Test timeout of 60000ms exceeded.
=========================== logs ===========================
waiting for event "download"
============================================================
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "Skip to main content" [ref=e3] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=e4]:
    - complementary "Main navigation" [ref=e5]:
      - generic [ref=e6]:
        - link "EffiLife" [ref=e7] [cursor=pointer]:
          - /url: "#/"
        - paragraph [ref=e11]: Time and life, connected
      - navigation "Main navigation" [ref=e12]:
        - link "Overview" [ref=e13] [cursor=pointer]:
          - /url: "#/"
        - link "Plans" [ref=e20] [cursor=pointer]:
          - /url: "#/plans"
        - link "Time" [ref=e24] [cursor=pointer]:
          - /url: "#/time"
        - link "Inbox" [ref=e29] [cursor=pointer]:
          - /url: "#/todos"
        - link "More" [ref=e34] [cursor=pointer]:
          - /url: "#/more"
      - paragraph [ref=e41]: EffiLife v3.22.0
    - generic [ref=e42]:
      - banner [ref=e43]:
        - generic [ref=e44]: EffiLife / Make it feel like yours.
        - time [ref=e45]: Saturday, Oct 31
        - generic [ref=e46]:
          - link "Inbox, 1 unread" [ref=e47] [cursor=pointer]:
            - /url: "#/inbox"
            - generic [aria-hidden] [ref=e51]: "1"
          - button "Record activity" [ref=e52] [cursor=pointer]
      - main [ref=e54]:
        - generic [ref=e56]:
          - link "Back" [ref=e57] [cursor=pointer]:
            - /url: "#/more"
          - heading "Make it feel like yours." [level=1] [ref=e60]
          - paragraph [ref=e61]: Your appearance, language and data in one place.
        - generic [ref=e62]:
          - generic [ref=e63]:
            - heading "Language" [level=2] [ref=e66]
            - generic [ref=e67]:
              - generic [ref=e68]:
                - generic [ref=e69]: Language
                - combobox "Language" [ref=e70]:
                  - option "简体中文"
                  - option "English" [selected]
              - generic [ref=e71]:
                - generic [ref=e72]: First day of the week
                - combobox "First day of the week" [ref=e73]:
                  - option "Monday" [selected]
                  - option "Tuesday"
                  - option "Wednesday"
                  - option "Thursday"
                  - option "Friday"
                  - option "Saturday"
                  - option "Sunday"
              - generic [ref=e74]:
                - generic [ref=e75]: Time zone
                - combobox "Time zone" [ref=e76]: America/New_York
          - generic [ref=e77]:
            - generic [ref=e78]:
              - heading "Data and recovery" [level=2] [ref=e81]
              - generic [ref=e83]:
                - generic [ref=e84]:
                  - button "Export archive" [ref=e85] [cursor=pointer]
                  - button "Import archive" [ref=e89] [cursor=pointer]
                  - button "Restore last valid backup" [ref=e93] [cursor=pointer]
                  - button "Workspace before import" [ref=e97] [cursor=pointer]
                - button "Import archive" [ref=e101]
            - generic [ref=e102]:
              - heading "About EffiLife" [level=2] [ref=e105]
              - generic [ref=e106]:
                - strong [ref=e107]: EffiLife
                - paragraph [ref=e108]: Version 3.22.0 · Time and life, connected
          - generic [ref=e109]:
            - heading "Header time & date" [level=2] [ref=e112]
            - generic [ref=e113]:
              - generic [ref=e114]:
                - generic [ref=e115]: Display
                - combobox "Display" [ref=e116]:
                  - option "Date only" [selected]
                  - option "Time only"
                  - option "Time and date"
              - generic [ref=e117]:
                - generic [ref=e118]: Hour cycle
                - combobox "Hour cycle" [disabled] [ref=e119]:
                  - option "24-hour" [selected]
                  - option "12-hour"
              - generic [ref=e120] [cursor=pointer]:
                - checkbox "Show AM / PM (localized day period)" [checked] [disabled] [ref=e121]
                - text: Show AM / PM (localized day period)
              - generic [ref=e122]:
                - generic [ref=e123]: Position
                - combobox "Position" [ref=e124]:
                  - option "Right" [selected]
                  - option "Center"
          - generic [ref=e125]:
            - generic [ref=e126]:
              - heading "Extensions & resources" [level=2] [ref=e128]
              - button "Install extension" [ref=e129] [cursor=pointer]
            - button "Install extension" [ref=e131]
            - paragraph [ref=e133]: Add themes, languages or fonts that suit your everyday life.
  - iframe [ref=e134]
```

# Test source

```ts
  1  | import { expect, type Page } from '@playwright/test'
  2  | import { readFile } from 'node:fs/promises'
  3  | import JSZip from 'jszip'
  4  | import type { Workspace } from '../../src/domain/models'
  5  |
  6  | export async function restoreForTest(page: Page, state: Workspace) {
  7  |   await page.goto('/#/more/settings')
  8  |   await page.getByLabel('导入存档').setInputFiles({ name: 'workspace.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) })
  9  |   const dialog = page.getByRole('dialog')
  10 |   await dialog.getByRole('button', { name: '确认替换并导入' }).click()
  11 |   await expect(dialog).not.toBeVisible()
  12 | }
  13 |
  14 | export async function exportForTest(page: Page): Promise<Workspace> {
  15 |   await page.goto('/#/more/settings')
> 16 |   const download = page.waitForEvent('download')
     |                         ^ Error: page.waitForEvent: Test timeout of 60000ms exceeded.
  17 |   await page.getByRole('button', { name: '导出存档', exact: true }).click()
  18 |   const file = await (await download).path()
  19 |   const zip = await JSZip.loadAsync(await readFile(file!))
  20 |   return JSON.parse(await zip.file('payload/workspace.json')!.async('string'))
  21 | }
  22 |
```
