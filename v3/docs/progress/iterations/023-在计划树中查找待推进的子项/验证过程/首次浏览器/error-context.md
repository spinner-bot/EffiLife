# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: plan-task-search.spec.ts >> keeps paged unfinished search on reload and returns to the chosen result in an archived plan
- Location: tests/browser/plan-task-search.spec.ts:65:1

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: getByRole('status')
Expected substring: "36"
Error: strict mode violation: getByRole('status') resolved to 2 elements:
    1) <p role="status" data-v-79db52a5="" class="small muted">Matching items: 36</p> aka getByText('Matching items:')
    2) <div role="status" class="toast success">…</div> aka getByRole('status').filter({ hasText: 'Archive imported' })

Call log:
  - Expect "toContainText" getByRole('status') with timeout 10000ms
  - waiting for getByRole('status')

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
      - paragraph [ref=e41]: EffiLife v3.20.0
    - generic [ref=e42]:
      - banner [ref=e43]:
        - generic [ref=e44]: EffiLife / Plans
        - time [ref=e45]: Wednesday, Dec 2
        - generic [ref=e46]:
          - link "Inbox, 0 unread" [ref=e47] [cursor=pointer]:
            - /url: "#/inbox"
          - button "Record activity" [ref=e51] [cursor=pointer]
      - main [ref=e53]:
        - link "Back · Plans" [ref=e54] [cursor=pointer]:
          - /url: "#/plans"
        - generic [ref=e55]:
          - heading "年刊校样" [level=1] [ref=e57]
          - generic [ref=e58]:
            - button "Set the time category for this plan" [ref=e59] [cursor=pointer]
            - button "Edit plan" [ref=e63] [cursor=pointer]
            - button "Restore" [ref=e67] [cursor=pointer]
        - generic [ref=e71]:
          - generic [ref=e73]:
            - paragraph [ref=e74]: Plan structure
            - strong [ref=e75]: 2 / 39
          - generic [ref=e81]:
            - paragraph [ref=e82]: Progress log
            - strong [ref=e83]: "0"
          - generic [ref=e89]:
            - paragraph [ref=e90]: Recorded investment
            - strong [ref=e91]: 0 min
        - generic [ref=e96]:
          - generic [ref=e97]:
            - heading "Plan structure" [level=2] [ref=e100]
            - generic [ref=e101]:
              - generic [ref=e102]:
                - generic [ref=e103]: Find plan items
                - searchbox "Find plan items" [active] [ref=e104]: Ｐｒｏｏｆ
              - generic [ref=e105] [cursor=pointer]:
                - checkbox "Unfinished only" [ref=e106]
                - text: Unfinished only
            - generic [ref=e107]:
              - status [ref=e108]: "Matching items: 36"
              - button "Clear filters" [ref=e109] [cursor=pointer]
            - list [ref=e110]:
              - listitem [ref=e111]:
                - generic [ref=e112]:
                  - paragraph [ref=e113]:
                    - generic [ref=e114]: Work
                    - link "Proof 1" [ref=e115] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-1?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-1"
                  - paragraph [ref=e117]: 附录
                  - 'button "Locate in plan tree: Proof 1" [ref=e118] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e119]:
                - generic [ref=e120]:
                  - paragraph [ref=e121]:
                    - generic [ref=e122]: Work
                    - link "Proof 2" [ref=e123] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-2?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-2"
                  - paragraph [ref=e125]: 附录
                  - 'button "Locate in plan tree: Proof 2" [ref=e126] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e127]:
                - generic [ref=e128]:
                  - paragraph [ref=e129]:
                    - generic [ref=e130]: Work
                    - link "Proof 3" [ref=e131] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-3?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-3"
                  - paragraph [ref=e133]: 附录
                  - 'button "Locate in plan tree: Proof 3" [ref=e134] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e135]:
                - generic [ref=e136]:
                  - paragraph [ref=e137]:
                    - generic [ref=e138]: Work
                    - link "Proof 4" [ref=e139] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-4?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-4"
                  - paragraph [ref=e141]: 附录
                  - 'button "Locate in plan tree: Proof 4" [ref=e142] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e143]:
                - generic [ref=e144]:
                  - paragraph [ref=e145]:
                    - generic [ref=e146]: Work
                    - link "Proof 5" [ref=e147] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-5?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-5"
                  - paragraph [ref=e149]: 附录
                  - 'button "Locate in plan tree: Proof 5" [ref=e150] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e151]:
                - generic [ref=e152]:
                  - paragraph [ref=e153]:
                    - generic [ref=e154]: Work
                    - link "Proof 6" [ref=e155] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-6?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-6"
                  - paragraph [ref=e157]: 附录
                  - 'button "Locate in plan tree: Proof 6" [ref=e158] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e159]:
                - generic [ref=e160]:
                  - paragraph [ref=e161]:
                    - generic [ref=e162]: Work
                    - link "Proof 7" [ref=e163] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-7?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-7"
                  - paragraph [ref=e165]: 附录
                  - 'button "Locate in plan tree: Proof 7" [ref=e166] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e167]:
                - generic [ref=e168]:
                  - paragraph [ref=e169]:
                    - generic [ref=e170]: Work
                    - link "Proof 8" [ref=e171] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-8?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-8"
                  - paragraph [ref=e173]: 附录
                  - 'button "Locate in plan tree: Proof 8" [ref=e174] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e175]:
                - generic [ref=e176]:
                  - paragraph [ref=e177]:
                    - generic [ref=e178]: Work
                    - link "Proof 9" [ref=e179] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-9?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-9"
                  - paragraph [ref=e181]: 附录
                  - 'button "Locate in plan tree: Proof 9" [ref=e182] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e183]:
                - generic [ref=e184]:
                  - paragraph [ref=e185]:
                    - generic [ref=e186]: Work
                    - link "Proof 10" [ref=e187] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-10?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-10"
                  - paragraph [ref=e189]: 附录
                  - 'button "Locate in plan tree: Proof 10" [ref=e190] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e191]:
                - generic [ref=e192]:
                  - paragraph [ref=e193]:
                    - generic [ref=e194]: Work
                    - link "Proof 11" [ref=e195] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-11?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-11"
                  - paragraph [ref=e197]: 附录
                  - 'button "Locate in plan tree: Proof 11" [ref=e198] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e199]:
                - generic [ref=e200]:
                  - paragraph [ref=e201]:
                    - generic [ref=e202]: Work
                    - link "Proof 12" [ref=e203] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-12?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-12"
                  - paragraph [ref=e205]: 附录
                  - 'button "Locate in plan tree: Proof 12" [ref=e206] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e207]:
                - generic [ref=e208]:
                  - paragraph [ref=e209]:
                    - generic [ref=e210]: Work
                    - link "Proof 13" [ref=e211] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-13?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-13"
                  - paragraph [ref=e213]: 附录
                  - 'button "Locate in plan tree: Proof 13" [ref=e214] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e215]:
                - generic [ref=e216]:
                  - paragraph [ref=e217]:
                    - generic [ref=e218]: Work
                    - link "Proof 14" [ref=e219] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-14?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-14"
                  - paragraph [ref=e221]: 附录
                  - 'button "Locate in plan tree: Proof 14" [ref=e222] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e223]:
                - generic [ref=e224]:
                  - paragraph [ref=e225]:
                    - generic [ref=e226]: Work
                    - link "Proof 15" [ref=e227] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-15?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-15"
                  - paragraph [ref=e229]: 附录
                  - 'button "Locate in plan tree: Proof 15" [ref=e230] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e231]:
                - generic [ref=e232]:
                  - paragraph [ref=e233]:
                    - generic [ref=e234]: Work
                    - link "Proof 16" [ref=e235] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-16?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-16"
                  - paragraph [ref=e237]: 附录
                  - 'button "Locate in plan tree: Proof 16" [ref=e238] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e239]:
                - generic [ref=e240]:
                  - paragraph [ref=e241]:
                    - generic [ref=e242]: Work
                    - link "Proof 17" [ref=e243] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-17?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-17"
                  - paragraph [ref=e245]: 附录
                  - 'button "Locate in plan tree: Proof 17" [ref=e246] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e247]:
                - generic [ref=e248]:
                  - paragraph [ref=e249]:
                    - generic [ref=e250]: Work
                    - link "Proof 18" [ref=e251] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-18?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-18"
                  - paragraph [ref=e253]: 附录
                  - 'button "Locate in plan tree: Proof 18" [ref=e254] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e255]:
                - generic [ref=e256]:
                  - paragraph [ref=e257]:
                    - generic [ref=e258]: Work
                    - link "Proof 19" [ref=e259] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-19?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-19"
                  - paragraph [ref=e261]: 附录
                  - 'button "Locate in plan tree: Proof 19" [ref=e262] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e263]:
                - generic [ref=e264]:
                  - paragraph [ref=e265]:
                    - generic [ref=e266]: Work
                    - link "Proof 20" [ref=e267] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-20?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-20"
                  - paragraph [ref=e269]: 附录
                  - 'button "Locate in plan tree: Proof 20" [ref=e270] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e271]:
                - generic [ref=e272]:
                  - paragraph [ref=e273]:
                    - generic [ref=e274]: Work
                    - link "Proof 21" [ref=e275] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-21?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-21"
                  - paragraph [ref=e277]: 附录
                  - 'button "Locate in plan tree: Proof 21" [ref=e278] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e279]:
                - generic [ref=e280]:
                  - paragraph [ref=e281]:
                    - generic [ref=e282]: Work
                    - link "Proof 22" [ref=e283] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-22?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-22"
                  - paragraph [ref=e285]: 附录
                  - 'button "Locate in plan tree: Proof 22" [ref=e286] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e287]:
                - generic [ref=e288]:
                  - paragraph [ref=e289]:
                    - generic [ref=e290]: Work
                    - link "Proof 23" [ref=e291] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-23?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-23"
                  - paragraph [ref=e293]: 附录
                  - 'button "Locate in plan tree: Proof 23" [ref=e294] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e295]:
                - generic [ref=e296]:
                  - paragraph [ref=e297]:
                    - generic [ref=e298]: Work
                    - link "Proof 24" [ref=e299] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-24?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-24"
                  - paragraph [ref=e301]: 附录
                  - 'button "Locate in plan tree: Proof 24" [ref=e302] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e303]:
                - generic [ref=e304]:
                  - paragraph [ref=e305]:
                    - generic [ref=e306]: Work
                    - link "Proof 25" [ref=e307] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-25?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-25"
                  - paragraph [ref=e309]: 附录
                  - 'button "Locate in plan tree: Proof 25" [ref=e310] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e311]:
                - generic [ref=e312]:
                  - paragraph [ref=e313]:
                    - generic [ref=e314]: Work
                    - link "Proof 26" [ref=e315] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-26?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-26"
                  - paragraph [ref=e317]: 附录
                  - 'button "Locate in plan tree: Proof 26" [ref=e318] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e319]:
                - generic [ref=e320]:
                  - paragraph [ref=e321]:
                    - generic [ref=e322]: Work
                    - link "Proof 27" [ref=e323] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-27?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-27"
                  - paragraph [ref=e325]: 附录
                  - 'button "Locate in plan tree: Proof 27" [ref=e326] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e327]:
                - generic [ref=e328]:
                  - paragraph [ref=e329]:
                    - generic [ref=e330]: Work
                    - link "Proof 28" [ref=e331] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-28?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-28"
                  - paragraph [ref=e333]: 附录
                  - 'button "Locate in plan tree: Proof 28" [ref=e334] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e335]:
                - generic [ref=e336]:
                  - paragraph [ref=e337]:
                    - generic [ref=e338]: Work
                    - link "Proof 29" [ref=e339] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-29?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-29"
                  - paragraph [ref=e341]: 附录
                  - 'button "Locate in plan tree: Proof 29" [ref=e342] [cursor=pointer]': Locate in plan tree
              - listitem [ref=e343]:
                - generic [ref=e344]:
                  - paragraph [ref=e345]:
                    - generic [ref=e346]: Work
                    - link "Proof 30" [ref=e347] [cursor=pointer]:
                      - /url: "#/plans/issue/tasks/proof-30?origin=/plans/issue?find=%25EF%25BC%25B0%25EF%25BD%2592%25EF%25BD%258F%25EF%25BD%258F%25EF%25BD%2586%23plan-row-task-proof-30"
                  - paragraph [ref=e349]: 附录
                  - 'button "Locate in plan tree: Proof 30" [ref=e350] [cursor=pointer]': Locate in plan tree
            - button "Show more items" [ref=e352] [cursor=pointer]
          - generic [ref=e353]:
            - heading "Progress log" [level=2] [ref=e356]
            - heading "Your progress will build a history here" [level=3] [ref=e362]
  - iframe [ref=e363]
  - status [ref=e364]:
    - generic [ref=e368]: Archive imported
    - button "Close" [ref=e369] [cursor=pointer]
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test'
  2  | import { emptyWorkspace } from '../../src/domain/initial'
  3  | import type { Plan, PlanNode } from '../../src/domain/models'
  4  | import { exportForTest, restoreForTest } from '../helpers/workspace-archive'
  5  |
  6  | const at = '2026-12-02T04:00:00Z'
  7  | function fixture() {
  8  |   const ws = emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
  9  |   const plan: Plan = { id: 'issue', title: '年刊校样', description: '', categoryId: 'work', createdAt: at, updatedAt: at, logs: [], nodes: [] }
  10 |   function add(id: string, title: string, parentId: string | null, extra: Partial<PlanNode> = {}) {
  11 |     plan.nodes.push({ id, title, parentId, kind: 'task', description: '', order: plan.nodes.length, estimatedMinutes: 0, ...extra })
  12 |   }
  13 |   for (const [id, title] of [['main','正文'],['appendix','附录']] as const) {
  14 |     add(id,title,null,{ kind: 'section' }); add(id+'-notes','注释',id,{ kind: 'group' })
  15 |     add(id+' /#%','核对引文',id+'-notes',{ description: '确认作者译名', categoryId: 'study' })
  16 |   }
  17 |   add('finished','核对合同','appendix-notes',{ completedAt: at })
  18 |   ws.plans.push(plan)
  19 |   return { ws, add }
  20 | }
  21 |
  22 | test('finds a folded same-name item, records untimed progress and reveals only its original branch', async ({ page }, info) => {
  23 |   const { ws } = fixture()
  24 |   await restoreForTest(page, ws)
  25 |   await page.setViewportSize({ width: 390, height: 844 })
  26 |   await page.goto('/#/plans/issue')
  27 |   const tree = page.locator('.plan-tree')
  28 |   for (const title of ['正文','注释','附录']) await tree.getByRole('button', { name: title, exact: true }).last().click()
  29 |   await expect(tree.getByRole('link', { name: '核对引文' })).toHaveCount(0)
  30 |   const search = page.getByRole('searchbox', { name: '查找计划子项', exact: true })
  31 |   await search.fill('引文')
  32 |   const rows = page.locator('.task-search-result')
  33 |   await expect(rows).toHaveCount(2)
  34 |   await expect(rows.first()).toContainText('正文 › 注释')
  35 |   await search.fill('附录 作者译名')
  36 |   await expect(rows).toHaveCount(1)
  37 |   await expect(rows).toContainText('附录 › 注释')
  38 |   await expect(rows).toContainText('学习')
  39 |   await rows.screenshot({ path: info.outputPath('appendix-result.png') })
  40 |   const record = rows.getByRole('button', { name: '记录进展: 核对引文' })
  41 |   await record.focus()
  42 |   await record.press('Enter')
  43 |   const dialog = page.getByRole('dialog')
  44 |   await expect(dialog.getByLabel('计划子项')).toHaveValue('appendix /#%')
  45 |   await dialog.getByLabel('同时记录实际用时').uncheck()
  46 |   await dialog.getByLabel('这次做了什么？').fill('已向作者确认两处译名')
  47 |   await dialog.getByRole('button', { name: '保存', exact: true }).click()
  48 |   await expect(dialog).toBeHidden()
  49 |   await expect(record).toBeFocused()
  50 |   await page.getByRole('button', { name: '清除筛选' }).click()
  51 |   await expect(search).toBeFocused()
  52 |   await expect(tree.getByRole('link', { name: '核对引文' })).toHaveCount(0)
  53 |   await search.fill('附录 引文')
  54 |   await rows.getByRole('button', { name: '在计划树中定位: 核对引文' }).click()
  55 |   const target = tree.getByRole('link', { name: '核对引文', exact: true })
  56 |   await expect(target).toHaveCount(1)
  57 |   await expect(target).toBeFocused()
  58 |   await expect(tree.getByRole('button', { name: '正文', exact: true })).toHaveAttribute('aria-expanded', 'false')
  59 |   const saved = await exportForTest(page)
  60 |   expect(saved.plans[0]?.logs).toMatchObject([{ taskId: 'appendix /#%', content: '已向作者确认两处译名', kind: 'progress', recordIds: [] }])
  61 |   expect(saved.plans[0]?.nodes).toEqual(ws.plans[0]?.nodes)
  62 |   expect(saved.records).toEqual([])
  63 | })
  64 |
  65 | test('keeps paged unfinished search on reload and returns to the chosen result in an archived plan', async ({ page }) => {
  66 |   const { ws, add } = fixture()
  67 |   ws.preferences.locale = 'en-US'
  68 |   ws.plans[0]!.archivedAt = at
  69 |   for (let i=1; i<=35; i++) add('proof-'+i, 'Proof '+i, 'appendix')
  70 |   add('past','Proof 99','appendix',{ completedAt: at })
  71 |   await restoreForTest(page, ws)
  72 |   await page.goto('/#/plans/issue')
  73 |   const search = page.getByRole('searchbox', { name: 'Find plan items' })
  74 |   await search.fill('Ｐｒｏｏｆ')
> 75 |   await expect(page.getByRole('status')).toContainText('36')
     |                                          ^ Error: expect(locator).toContainText(expected) failed
  76 |   await page.getByRole('checkbox', { name: 'Unfinished only' }).check()
  77 |   await expect(page.getByRole('status')).toContainText('35')
  78 |   await expect(page.locator('.task-search-result')).toHaveCount(30)
  79 |   await page.getByRole('button', { name: 'Show more items' }).click()
  80 |   const chosen = page.getByRole('link', { name: 'Proof 31', exact: true })
  81 |   await expect(chosen).toBeFocused()
  82 |   await expect(page.getByRole('button', { name: /Record progress:/ })).toHaveCount(0)
  83 |   await chosen.press('Enter')
  84 |   await expect(page.getByRole('heading', { level: 1 })).toHaveText('Proof 31')
  85 |   await page.reload()
  86 |   await page.locator('.back-link').click()
  87 |   await expect(chosen).toBeFocused()
  88 |   await expect(search).toHaveValue('Ｐｒｏｏｆ')
  89 |   await expect(page.getByRole('checkbox', { name: 'Unfinished only' })).toBeChecked()
  90 |   await expect(page.locator('.task-search-result')).toHaveCount(35)
  91 |   await search.fill('missing title')
  92 |   await expect(page.getByRole('status')).toHaveText('No matching items')
  93 |   await page.getByRole('button', { name: 'Clear filters' }).click()
  94 |   await expect(search).toBeFocused()
  95 |   await expect(page.locator('.plan-tree a.task-title-link')).toHaveCount(39)
  96 | })
  97 |
```
