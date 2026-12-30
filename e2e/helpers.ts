/**
 * Shared helpers for Playwright E2E tests.
 */

import { type Page } from '@playwright/test'

/**
 * Wait for any loading indicator to settle.
 */
export async function waitForLoadingToFinish (page: Page): Promise<void> {
  const loading = page.locator('.loading')
  try {
    await loading.waitFor({ state: 'detached', timeout: 15000 })
  } catch {
    // Already gone – that's fine
  }
}

/**
 * On mobile (<=640px) the primary nav is collapsed behind a hamburger toggle
 * and is `display:none` until revealed. On tablet/desktop the nav is already
 * visible and the toggle is hidden, so this is a no-op there.
 */
export async function revealPrimaryNav (page: Page): Promise<void> {
  const toggle = page.locator('.nav-toggle')
  if (await toggle.isVisible()) {
    await toggle.click()
    await page.locator('#primary-nav').waitFor({ state: 'visible' })
  }
}
