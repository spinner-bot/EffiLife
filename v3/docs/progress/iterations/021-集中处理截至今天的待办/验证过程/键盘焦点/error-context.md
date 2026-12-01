# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: todo-agenda.spec.ts >> triages overdue and later work from home, restores the same row, and completes a recurring occurrence once
- Location: tests/browser/todo-agenda.spec.ts:13:1

# Error details

```
Error: expect(locator).toBeFocused() failed

Locator:  getByRole('region', { name: '已到期', exact: true }).getByRole('button', { name: '标记完成: 还图书', exact: true })
Expected: focused
Received: inactive
Timeout:  10000ms

Call log:
  - Expect "toBeFocused" getByRole('region', { name: '已到期', exact: true }).getByRole('button', { name: '标记完成: 还图书', exact: true }) with timeout 10000ms
  - waiting for getByRole('region', { name: '已到期', exact: true }).getByRole('button', { name: '标记完成: 还图书', exact: true })
    24 × locator resolved to <button type="button" data-v-7c099938="" class="todo-check" aria-disabled="false" id="due-check-library" aria-label="标记完成: 还图书"></button>
       - unexpected value "inactive"

```

```yaml
- 'button "标记完成: 还图书"'
```

# Test source

```ts
  1   | import { expect, test } from '@playwright/test'
  2   | import { emptyWorkspace } from '../../src/domain/initial'
  3   | import type { Todo } from '../../src/domain/models'
  4   | import { exportForTest, restoreForTest } from '../helpers/workspace-archive'
  5   | 
  6   | const createdAt = '2026-10-01T00:00:00Z'
  7   | function todo(id: string, title: string, deadline?: string, fields: Partial<Todo> = {}): Todo {
  8   |   return { id, title, deadline, description: '', categoryId: 'work', createdAt, updatedAt: createdAt,
  9   |     startAt: createdAt, status: 'pending', priorityRank: 5, urgent: false, important: false,
  10  |     estimatedMinutes: 0, tags: [], recordIds: [], ...fields }
  11  | }
  12  | 
  13  | test('triages overdue and later work from home, restores the same row, and completes a recurring occurrence once', async ({ page }, info) => {
  14  |   const at = '2026-12-02T01:00:00Z', expired = '2026-12-01T10:00:00Z'
  15  |   await page.clock.setFixedTime(new Date(at))
  16  |   const state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  17  |   state.todos = [todo('keys', '交钥匙', '2026-12-02T16:00:00Z', { pinned: true }), todo('books', '整理书单'),
  18  |     todo('library', '还图书', expired, { readReminder: { stage: 'overdue', deadline: expired, snoozedUntil: '2026-12-03T01:00:00Z' } }),
  19  |     todo('proof /#%', '发校样', '2026-12-02T09:30:00Z', { status: 'in-progress', deadlineWarningDays: 0, recurrence: { frequency: 'day', interval: 1 } }),
  20  |     todo('archive', '归档旧件', expired, { status: 'archived' })]
  21  |   await restoreForTest(page, state)
  22  |   await page.setViewportSize({ width: 390, height: 844 })
  23  |   await page.goto('/#/')
  24  |   await page.getByRole('link', { name: '截至今天', exact: true }).click()
  25  |   const overdue = page.getByRole('region', { name: '已到期', exact: true })
  26  |   const later = page.getByRole('region', { name: '今天稍后到期', exact: true })
  27  |   await expect(overdue.getByRole('link')).toHaveText(/还图书/)
  28  |   await expect(later.getByRole('link')).toHaveText(/17:30/)
  29  |   await expect(page.locator('.due-row')).toHaveCount(2)
  30  |   await page.locator('.due-agenda').screenshot({ path: info.outputPath('due-today.png') })
  31  |   const proof = later.getByRole('link', { name: '发校样', exact: true })
  32  |   await proof.focus()
  33  |   await proof.press('Enter')
  34  |   const original = page.locator('.list-row[data-selected=true]')
  35  |   await expect(original.getByRole('button', { name: '标记完成: 发校样', exact: true })).toBeFocused()
  36  |   await expect(original.locator('time')).toContainText('17:30')
  37  |   await page.reload()
  38  |   await page.locator('.back-link').click()
  39  |   await expect(proof).toBeFocused()
  40  |   const finish = later.getByRole('button', { name: '标记完成: 发校样', exact: true })
  41  |   await finish.focus()
  42  |   await finish.press('Space')
  43  |   const library = overdue.getByRole('button', { name: '标记完成: 还图书', exact: true })
> 44  |   await expect(library).toBeFocused()
      |                         ^ Error: expect(locator).toBeFocused() failed
  45  |   await expect(later).toHaveCount(0)
  46  |   await library.press('Space')
  47  |   await expect(page.getByRole('heading', { name: '截至今天的待办都处理好了' })).toBeVisible()
  48  |   await expect(page.locator('.due-agenda')).toBeFocused()
  49  |   await page.reload()
  50  |   await expect(page.locator('.due-row')).toHaveCount(0)
  51  |   await page.locator('.back-link').click()
  52  |   await expect(page).toHaveURL(/#\/$/)
  53  |   const saved = await exportForTest(page)
  54  |   expect(saved.todos.find(row => row.id === 'proof /#%')?.status).toBe('completed')
  55  |   const next = saved.todos.filter(row => row.previousOccurrenceId === 'proof /#%')
  56  |   expect(next).toHaveLength(1)
  57  |   expect(next[0]).toMatchObject({ status: 'pending', deadline: '2026-12-03T09:30:00.000Z' })
  58  |   expect(saved.records).toHaveLength(0)
  59  | })
  60  | 
  61  | test('keeps the two local 01:30 deadlines distinct and removes externally archived work in an open queue', async ({ page, context }) => {
  62  |   const at = '2026-11-01T05:45:00Z'
  63  |   await page.clock.setFixedTime(new Date(at))
  64  |   const state = emptyWorkspace('3.2.6', at, 'America/New_York')
  65  |   state.preferences.locale = 'en-US'
  66  |   state.todos = [todo('early', 'First handover', '2026-11-01T05:30:00Z'), todo('late', 'Second handover', '2026-11-01T06:30:00Z')]
  67  |   await restoreForTest(page, state)
  68  |   await page.goto('/#/todos/due')
  69  |   const early = page.getByRole('region', { name: 'Already due' })
  70  |   const late = page.getByRole('region', { name: 'Due later today' })
  71  |   await expect(early.locator('time')).toContainText(/01:30.*GMT-4/)
  72  |   await expect(late.locator('time')).toContainText(/01:30.*GMT-5/)
  73  |   await late.getByRole('link', { name: 'Second handover' }).focus()
  74  |   const other = await context.newPage()
  75  |   await other.clock.setFixedTime(new Date(at))
  76  |   await other.goto('/#/todos?todo=late')
  77  |   await other.locator('[data-selected=true]').getByRole('button', { name: 'More actions' }).click()
  78  |   await other.getByRole('menuitem', { name: 'Archive', exact: true }).click()
  79  |   await expect(late).toHaveCount(0)
  80  |   await expect(page.locator('.due-agenda')).toBeFocused()
  81  |   await page.reload()
  82  |   await expect(early.getByRole('link')).toHaveText(/First handover/)
  83  |   await expect(late).toHaveCount(0)
  84  |   await other.close()
  85  | })
  86  | 
  87  | test('reclassifies at the exact deadline and includes tomorrow at local midnight while the page stays open', async ({ page }) => {
  88  |   const at = '2026-03-09T03:59:40Z'
  89  |   await page.clock.install({ time: new Date(at) })
  90  |   await page.clock.pauseAt(new Date('2026-03-09T03:59:45Z'))
  91  |   const state = emptyWorkspace('3.2.6', at, 'America/New_York')
  92  |   state.preferences.locale = 'en-US'
  93  |   state.todos = [todo('close', 'Close shop', '2026-03-09T03:59:55Z'), todo('key', 'Return key', '2026-03-09T04:00:00Z'),
  94  |     todo('open', 'Open shop', '2026-03-09T13:00:00Z')]
  95  |   await restoreForTest(page, state)
  96  |   await page.goto('/#/todos')
  97  |   await page.getByRole('link', { name: 'Due by today' }).click()
  98  |   const later = page.getByRole('region', { name: 'Due later today' })
  99  |   const expired = page.getByRole('region', { name: 'Already due' })
  100 |   const close = later.getByRole('link', { name: 'Close shop' })
  101 |   await close.focus()
  102 |   await expect(later.locator('time')).toContainText('23:59')
  103 |   await page.clock.fastForward(10_000)
  104 |   await expect(expired.getByRole('link', { name: 'Close shop' })).toBeFocused()
  105 |   await expect(page.locator('.due-row')).toHaveCount(1)
  106 |   await page.clock.fastForward(5_000)
  107 |   await expect(expired.getByRole('link', { name: 'Return key' })).toBeVisible()
  108 |   await expect(later.getByRole('link', { name: 'Open shop' })).toBeVisible()
  109 |   await page.locator('.back-link').click()
  110 |   await expect(page).toHaveURL(/#\/todos$/)
  111 | })
  112 | 
```