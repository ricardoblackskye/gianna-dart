import { test, expect, type Page } from '@playwright/test'
import { waitForLoadingToFinish, revealPrimaryNav } from './helpers'

async function waitForArticlesReady (page: Page): Promise<void> {
  await page.waitForFunction(
    () => !document.querySelector('[aria-label="Loading articles"]'),
    { timeout: 15000 }
  )
}

test.describe('Articles (/articles)', () => {
  test('header "Articles" link navigates to /articles and has no UI link to /architecture', async ({ page }) => {
    await page.goto('/')
    await waitForLoadingToFinish(page)
    await revealPrimaryNav(page)

    await expect(page.locator('header a[href="/architecture"]')).toHaveCount(0)

    const articlesLink = page.locator('.app-nav-right a[href="/articles"]')
    await expect(articlesLink).toBeVisible()
    await expect(articlesLink).toContainText('Articles')

    await articlesLink.click()
    await expect(page).toHaveURL(/\/articles$/)
    await waitForArticlesReady(page)

    await expect(page).toHaveTitle(/Articles/)
    await expect(page.locator('.journal-heading')).toContainText('Articles')

    // Preserves single-h1 accessibility (header brand wordmark)
    await expect(page.locator('h1')).toHaveCount(1)

    // Shows featured article, empty state, or error — never a blank page
    const hasFeatured = await page.locator('.journal-featured').isVisible().catch(() => false)
    const hasEmpty = await page.locator('.journal-empty').isVisible().catch(() => false)
    const hasError = await page.locator('.journal-error').isVisible().catch(() => false)
    expect(hasFeatured || hasEmpty || hasError).toBe(true)
  })

  test('direct /architecture route remains accessible for developers', async ({ page }) => {
    await page.goto('/architecture')
    await expect(page).toHaveURL(/\/architecture$/)
    await expect(page.locator('.architecture-page')).toBeVisible()
  })
})
