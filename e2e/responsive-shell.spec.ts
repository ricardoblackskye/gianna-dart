import { test, expect, type Page } from '@playwright/test'

/** Assert no horizontal overflow on the current page. */
async function expectNoHorizontalScroll (page: Page): Promise<void> {
  const overflow = await page.evaluate(
    () => (document.scrollingElement?.scrollWidth ?? 0) > (document.scrollingElement?.clientWidth ?? 0)
  )
  expect(overflow, 'page should not have a horizontal scrollbar').toBe(false)
}

test.describe('Mobile shell (320px)', () => {
  test.use({ viewport: { width: 320, height: 568 } })

  test('no horizontal overflow', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await expectNoHorizontalScroll(page)
  })

  test('header font <= 2rem and nav collapsed into hamburger', async ({ page }) => {
    await page.goto('/')
    const fs = await page.locator('.app-header h1').evaluate(
      (el) => parseFloat(getComputedStyle(el).fontSize)
    )
    expect(fs, 'h1 should be <= 2rem (32px) at 320px').toBeLessThanOrEqual(32)

    const toggle = page.locator('.nav-toggle')
    await expect(toggle, 'hamburger toggle should be visible on mobile').toBeVisible()
    await expect(page.locator('#primary-nav'), 'nav hidden until toggled').toBeHidden()

    await toggle.click()
    await expect(page.locator('#primary-nav'), 'nav shown after toggle').toBeVisible()
  })
})

test.describe('Tablet shell (768px)', () => {
  test.use({ viewport: { width: 768, height: 1024 } })

  test('nav shown inline and no overflow', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')

    await expect(page.locator('.nav-toggle'), 'no hamburger at tablet width').toBeHidden()
    await expect(page.locator('#primary-nav'), 'inline nav shown at tablet width').toBeVisible()

    await expectNoHorizontalScroll(page)
  })
})

test.describe('Breakpoint boundaries', () => {
  test('hamburger is inclusive at 640px; inline nav resumes at 641px', async ({ page }) => {
    await page.setViewportSize({ width: 640, height: 800 })
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await expect(page.locator('.nav-toggle')).toBeVisible()
    await expect(page.locator('#primary-nav')).toBeHidden()

    await page.setViewportSize({ width: 641, height: 800 })
    await page.waitForLoadState('networkidle')
    await expect(page.locator('#primary-nav')).toBeVisible()
    await expect(page.locator('.nav-toggle')).toBeHidden()
  })
})

test.describe('Desktop shell (1280px)', () => {
  test.use({ viewport: { width: 1280, height: 720 } })

  test('header lockup scales to desktop size and inline nav is visible', async ({ page }) => {
    await page.goto('/')

    const fs = await page.locator('.app-header h1').evaluate(
      (el) => parseFloat(getComputedStyle(el).fontSize)
    )
    expect(fs, 'h1 should be >= 24px and <= 36px on desktop').toBeGreaterThanOrEqual(24)
    expect(fs, 'h1 should be >= 24px and <= 36px on desktop').toBeLessThanOrEqual(36)

    await expect(page.locator('.nav-toggle'), 'no hamburger on desktop').toBeHidden()
    await expect(page.locator('#primary-nav'), 'inline nav shown on desktop').toBeVisible()
  })
})

test.describe('Homepage responsive regressions', () => {
  test('header brand never overlaps navigation links across intermediate widths (1280px down to 320px)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')
    await page.waitForLoadState('networkidle')

    for (const width of [1280, 1220, 1181, 1180, 1100, 1024, 900, 768, 641]) {
      await page.setViewportSize({ width, height: 800 })
      await expectNoHorizontalScroll(page)

      const brandBox = await page.locator('.app-header-brand').boundingBox()
      expect(brandBox, `brand lockup visible at ${width}px`).not.toBeNull()

      const overlaps = await page.evaluate(() => {
        const brand = document.querySelector('.app-header-brand')?.getBoundingClientRect()
        if (!brand) return ['missing-brand']
        const items = [...document.querySelectorAll('.app-nav a')]
        if (items.length === 0) return ['missing-nav-items']
        const visibleItems = items.filter((el) => {
          const r = el.getBoundingClientRect()
          return r.width > 0 && r.height > 0
        })
        if (visibleItems.length === 0) return ['no-visible-nav-items']
        return visibleItems
          .filter((el) => {
            const r = el.getBoundingClientRect()
            const horizOverlap = r.left < brand.right - 0.5 && r.right > brand.left + 0.5
            const vertOverlap = r.top < brand.bottom - 0.5 && r.bottom > brand.top + 0.5
            return horizOverlap && vertOverlap
          })
          .map((el) => el.textContent?.trim() || el.className)
      })
      expect(overlaps, `no nav overlap with brand at ${width}px`).toEqual([])
    }

    for (const width of [640, 320]) {
      await page.setViewportSize({ width, height: 800 })
      await expectNoHorizontalScroll(page)

      const toggleBox = await page.locator('.nav-toggle').boundingBox()
      const brandBox = await page.locator('.app-header-brand').boundingBox()

      expect(toggleBox, `nav toggle visible at ${width}px`).not.toBeNull()
      expect(brandBox, `brand lockup visible at ${width}px`).not.toBeNull()
    }
  })

  test('stacked hero copy is centered at <= 900px', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 900 })
    await page.goto('/')
    await page.waitForLoadState('networkidle')

    const copyAlign = await page.locator('.home-hero-copy').evaluate(
      (el) => getComputedStyle(el).textAlign
    )
    expect(copyAlign).toBe('center')
  })
})
