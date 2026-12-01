import { createServer, preview } from 'vite'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const modules = await createServer({ configFile: false, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null } })
const web = await preview({ configFile: false, build: { outDir: process.argv[2] || 'dist' }, preview: { host: '127.0.0.1', port: 3453, strictPort: true } })
const browser = await chromium.launch({ args: ['--no-sandbox'] })
try {
  const { emptyWorkspace } = await modules.ssrLoadModule('/src/domain/initial.ts')
  const now='2026-12-02T03:00:00Z', ws=emptyWorkspace('3.2.6',now,'Asia/Shanghai')
  ws.todos.push({ id:'book', title:'交还借书', description:'记得带借书证', categoryId:'study', createdAt:now, updatedAt:now, startAt:now,
    deadline:'2026-12-02T02:12:48.375Z', status:'pending', priorityRank:5, urgent:false, important:false, estimatedMinutes:0, tags:[], recordIds:[] })
  const page=await browser.newPage({ baseURL:'http://127.0.0.1:3453', viewport:{width:390,height:844} })
  await page.clock.setFixedTime(new Date(now))
  await page.goto('/#/more/settings')
  await page.getByLabel('导入存档').setInputFiles({name:'book.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(ws))})
  await page.getByRole('button',{name:'确认替换并导入'}).click()
  await page.getByRole('dialog').waitFor({state:'hidden'})
  await page.goto('/#/todos/due')
  await page.locator('.due-row').waitFor()
  const inQueue=await page.getByRole('button',{name:'调整截止时间 · 交还借书',exact:true}).count()
  await page.goto('/#/inbox')
  const row=page.locator('.inbox-row')
  await row.waitFor()
  const direct=page.getByRole('button',{name:'调整截止时间 · 交还借书',exact:true})
  const inInbox=await direct.count()
  let steps
  if (inInbox) {
    await direct.click()
    steps=['调整截止时间']
    await page.getByRole('button',{name:'明天同一时间'}).click()
    await page.getByRole('dialog').getByRole('button',{name:'保存',exact:true}).click()
    await page.getByRole('dialog').waitFor({state:'hidden'})
    await page.waitForFunction(()=>document.querySelector('.inbox-row time')?.dateTime==='2026-12-03T02:12:48.375Z')
  } else {
    await row.click()
    await page.locator('[data-todo-id="book"]').getByRole('button',{name:'更多操作'}).click()
    await page.getByRole('menuitem',{name:'编辑',exact:true}).click()
    await page.getByRole('dialog').getByLabel(/截止/).first().waitFor()
    steps=['打开原待办','更多操作','编辑']
    await page.getByRole('button',{name:'取消',exact:true}).click()
  }
  await page.goto('/#/inbox')
  await row.waitFor()
  const deadline=await row.locator('time').first().getAttribute('datetime')
  await page.goto('/#/todos/due')
  await page.getByRole('region',{name:'截至今天'}).waitFor()
  console.log(JSON.stringify({inQueue,inInbox,stepsToDeadline:steps,deadline,remainingDue:await page.locator('.due-row').count()}))
  assert.equal(deadline,inInbox?'2026-12-03T02:12:48.375Z':ws.todos[0].deadline)
} finally { await browser.close(); await new Promise(done=>web.httpServer.close(done)); await modules.close() }
