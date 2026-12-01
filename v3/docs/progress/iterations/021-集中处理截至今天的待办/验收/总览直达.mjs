import { preview } from 'vite'
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'

const web = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 3451, strictPort: true } })
const browser = await chromium.launch({ args: ['--no-sandbox'] })
try {
  const page = await browser.newPage({ baseURL: 'http://127.0.0.1:3451' })
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/#/')
    const link = page.getByRole('link', { name: '截至今天', exact: true })
    await link.waitFor()
    const rects = await link.evaluate(link => {
      const r = link.getBoundingClientRect(), card = link.closest('.stat').getBoundingClientRect()
      return { contained: r.left >= card.left && r.right <= card.right && r.bottom <= card.bottom, horizontalScroll: document.documentElement.scrollWidth > innerWidth }
    })
    if (!rects.contained || rects.horizontalScroll) throw new Error(JSON.stringify({ width, ...rects }))
    if (width === 390) await page.locator('.stats-grid').screenshot({ path: fileURLToPath(new URL('总览入口.png', import.meta.url)) })
    await link.click()
    await page.getByRole('heading', { name: '截至今天的待办都处理好了' }).waitFor()
    await page.locator('.back-link').click()
    await page.waitForURL('**/#/')
    console.log(JSON.stringify({ width, ...rects, emptyFromHome: true, returned: true }))
  }
} finally {
  await browser.close()
  await new Promise(resolve => web.httpServer.close(resolve))
}
