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

  test('renders the editorial hero without provenance card and 3-card discipline row without removed intro copy', async ({ page }) => {
    await expect(page.locator('.home-hero')).toBeVisible()
    await expect(page.locator('.home-hero-cta')).toHaveAttribute('href', '/#selected-commissions')
    await expect(page.locator('.home-hero-cta-secondary')).toHaveAttribute('href', '/contact')
    await expect(page.locator('.provenance-card')).toHaveCount(0)

    await expect(page.locator('#our-discipline')).toBeVisible()
    await expect(page.locator('#our-discipline')).not.toContainText('From listed Georgian townhouses')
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

  test('opens commission monograph modal, closes on Escape, and pre-fills contact subject on enquire CTA', async ({ page }) => {
    const firstCard = page.locator('#selected-commissions .commission-card').first()
    const viewMonographBtn = firstCard.getByRole('button', { name: /View Monograph/i })
    await viewMonographBtn.click()

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('heading', { level: 2 })).toBeVisible()
    await expect(dialog.locator('.commission-modal-specs')).toContainText('Location')
    await expect(dialog.locator('.commission-modal-specs')).toContainText('Year')
    await expect(dialog.locator('.commission-modal-specs')).toContainText('Area')
    await expect(dialog.locator('.commission-modal-specs')).toContainText('Scope')
    await expect(dialog.getByRole('heading', { name: 'Material Palette' })).toBeVisible()
    await expect(dialog.locator('.commission-modal-swatch').first()).toBeVisible()

    const ctaLink = dialog.getByRole('link', { name: 'Enquire About a Similar Commission' })
    await expect(ctaLink).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()

    await viewMonographBtn.click()
    await expect(dialog).toBeVisible()
    await ctaLink.click()

    await expect(page).toHaveURL(/\/contact\?subject=/)
    const subjectInput = page.locator('#contact-subject')
    await expect(subjectInput).toBeVisible()
    await expect(subjectInput).toHaveValue(/^Enquiry:\s+\S+/)
  })
})
