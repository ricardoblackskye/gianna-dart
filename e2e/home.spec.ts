import { test, expect } from '@playwright/test'
import { waitForLoadingToFinish } from './helpers'

test.describe('Home page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await waitForLoadingToFinish(page)
  })

  test('renders the site header and footer without e-commerce cart controls', async ({ page }) => {
    await expect(page.locator('header h1')).toContainText("L'Écrin Maison")
    await expect(page.locator('header img.brand-wordmark')).toBeVisible()
    await expect(page.locator('.cart-btn')).toHaveCount(0)
    await expect(page.locator('#cart-drawer')).toHaveCount(0)
    await expect(page.locator('footer')).toBeVisible()
    await expect(page.locator('footer')).toContainText('All rights reserved')
  })

  test('renders the hero section and archive tiles', async ({ page }) => {
    await expect(page.locator('.home-hero')).toBeVisible()
    await expect(page.locator('.home-hero-cta')).toHaveAttribute('href', '/articles')
    await expect(page.locator('.archive-band')).toBeVisible()
    await expect(page.locator('.archive-tile')).toHaveCount(2)
  })
})
