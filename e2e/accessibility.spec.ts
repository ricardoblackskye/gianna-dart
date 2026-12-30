import { test, expect } from '@playwright/test'

test.describe('Accessibility basics', () => {
  test('homepage has a single h1 element', async ({ page }) => {
    await page.goto('/')
    const h1Count = await page.locator('h1').count()
    expect(h1Count).toBe(1)
  })

  test('hero and archive images have alt attributes', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')

    const images = page.locator('.home-frame img')
    const count = await images.count()
    expect(count).toBeGreaterThan(0)
    for (let i = 0; i < count; i++) {
      const alt = await images.nth(i).getAttribute('alt')
      expect(alt).toBeTruthy()
    }
  })

  test('hero CTA link is keyboard-focusable', async ({ page }) => {
    await page.goto('/')
    const cta = page.locator('.home-hero-cta')
    await cta.focus()
    await expect(cta).toBeFocused()
  })

  test('primary nav has an accessible label', async ({ page }) => {
    await page.goto('/')
    const nav = page.locator('nav[aria-label]').first()
    await expect(nav).toHaveCount(1)
    await expect(nav).toHaveAttribute('aria-label')
  })

  test('page title is set', async ({ page }) => {
    await page.goto('/')
    const title = await page.title()
    expect(title.length).toBeGreaterThan(0)
  })
})
