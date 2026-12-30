import { test, expect } from './fixtures.js'

const PAGES = [
  { path: '/', name: 'homepage' },
  { path: '/about', name: 'about page' },
  { path: '/articles', name: 'articles page' },
  { path: '/contact', name: 'contact page' }
]

test.describe('No horizontal scrollbar at any breakpoint', () => {
  for (const { path, name } of PAGES) {
    test(`${name} (${path}) has no horizontal scroll`, async ({ page }) => {
      await page.goto(path)
      await page.waitForLoadState('networkidle')

      const hasHorizontalScroll = await page.evaluate(() => {
        return document.scrollingElement.scrollWidth > document.scrollingElement.clientWidth
      })

      expect(hasHorizontalScroll).toBe(false)
    })
  }
})
