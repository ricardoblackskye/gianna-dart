import { test, expect } from '@playwright/test'
import { waitForLoadingToFinish } from './helpers'

test.describe('Home page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await waitForLoadingToFinish(page)
  })

  test('renders the two-tier studio header and footer without e-commerce cart controls', async ({ page }) => {
    await expect(page.locator('.app-announcement-bar')).toBeVisible()
    await expect(page.locator('header h1')).toContainText("L'Écrin Studio")
    await expect(page.locator('.cart-btn')).toHaveCount(0)
    await expect(page.locator('#cart-drawer')).toHaveCount(0)
    await expect(page.locator('footer')).toBeVisible()
    await expect(page.locator('footer')).toContainText('All rights reserved')
  })

  test('renders the editorial hero, provenance card, and 3-card discipline row', async ({ page }) => {
    await expect(page.locator('.home-hero')).toBeVisible()
    await expect(page.locator('.home-hero-cta')).toHaveAttribute('href', '/#selected-commissions')
    await expect(page.locator('.home-hero-cta-secondary')).toHaveAttribute('href', '/contact')
    await expect(page.locator('.provenance-card')).toBeVisible()

    await expect(page.locator('#our-discipline')).toBeVisible()
    await expect(page.locator('#our-discipline .discipline-card')).toHaveCount(3)
  })

  test('renders filterable selected commissions and Sections 4–6', async ({ page }) => {
    const commissions = page.locator('#selected-commissions')
    await expect(commissions).toBeVisible()
    await expect(commissions.locator('.commission-card')).toHaveCount(4)

    const residentialBtn = commissions.getByRole('button', { name: 'RESIDENTIAL' })
    await residentialBtn.click()
    await expect(residentialBtn).toHaveAttribute('aria-pressed', 'true')
    await expect(commissions.locator('.commission-card')).toHaveCount(1)

    const allBtn = commissions.getByRole('button', { name: 'ALL' })
    await allBtn.click()
    await expect(allBtn).toHaveAttribute('aria-pressed', 'true')
    await expect(commissions.locator('.commission-card')).toHaveCount(4)

    await expect(page.locator('#materiality')).toBeVisible()
    await expect(page.locator('#materiality .material-card')).toHaveCount(4)

    await expect(page.locator('#journal-preview')).toBeVisible()
    await expect(page.locator('#journal-preview .journal-study-card')).toHaveCount(3)

    await expect(page.locator('.commissions-cta-section')).toBeVisible()
  })
})
