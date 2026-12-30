import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import App from './App'
import HomePage from './pages/HomePage'
import * as wixHeaderHook from './hooks/useWixHeaderContent'
import { DEFAULT_HEADER_JEWEL_BOX } from './data/headerJewelBox'

vi.mock('./hooks/useWixHeaderContent', () => ({
  useWixHeaderContent: vi.fn(() => ({
    headerContent: DEFAULT_HEADER_JEWEL_BOX,
    headerLoading: false,
    headerError: null,
  })),
}))

function renderApp(initialEntries = ['/']) {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route path="/" element={<App />}>
            <Route index element={<HomePage />} />
            <Route path="about" element={<div>About Route</div>} />
            <Route path="articles" element={<div>Articles Route</div>} />
            <Route path="contact" element={<div>Contact Route</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </HelmetProvider>
  )
}

describe('App brochure shell', () => {
  beforeEach(() => {
    vi.mocked(wixHeaderHook.useWixHeaderContent).mockImplementation(() => ({
      headerContent: DEFAULT_HEADER_JEWEL_BOX,
      headerLoading: false,
      headerError: null,
    }))
  })

  it('renders header navigation with gold wordmark, Our Story, Articles, Contact, and no e-commerce controls', () => {
    renderApp()

    const left = document.querySelector('.app-nav-left')
    expect(left.querySelector('a[href="/#textile-archive"]').textContent).toBe('The Archive')
    expect(left.querySelector('a[href="/contact"]').textContent).toBe('Contact')

    expect(document.querySelector('.app-header-brand img[src="/images/brand-wordmark-gold.png"]')).not.toBeNull()

    const right = document.querySelector('.app-nav-right')
    expect(right.querySelector('a[href="/about"]').textContent).toBe('Our Story')
    expect(right.querySelector('a[href="/articles"]').textContent).toBe('Articles')
    expect(document.querySelector('header a[href="/architecture"]')).toBeNull()
    expect(document.querySelector('.cart-btn')).toBeNull()
    expect(document.getElementById('cart-drawer')).toBeNull()
  })

  it('toggles mobile navigation open state via hamburger button', () => {
    renderApp()

    const toggle = screen.getByRole('button', { name: 'Toggle navigation menu' })
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(toggle)
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(document.querySelector('.app-nav-left').getAttribute('data-open')).toBe('true')
  })

  it('renders HomeLanding on / and hides it on inner routes', () => {
    const { unmount } = renderApp(['/'])
    expect(screen.getByRole('heading', { level: 2, name: /L'Écrin Maison/i })).toBeDefined()
    expect(screen.getByRole('link', { name: /Read our articles/i }).getAttribute('href')).toBe('/articles')
    unmount()

    renderApp(['/articles'])
    expect(document.querySelector('.home-frame')).toBeNull()
    expect(screen.getByText('Articles Route')).toBeDefined()
  })

  it('wires Wix HeaderJewelBox content from useWixHeaderContent into HomeLanding on /', () => {
    vi.mocked(wixHeaderHook.useWixHeaderContent).mockReturnValue({
      headerContent: {
        ...DEFAULT_HEADER_JEWEL_BOX,
        description: '“Wix CMS Sanctuary Quote”',
        tile1Text: '01 - The Textile Archive',
        tile1Caption: null,
        tile2Text: '02 - Earthenware & Clay',
        isFromWix: true,
      },
      headerLoading: false,
      headerError: null,
    })

    renderApp()

    expect(screen.getByText('“Wix CMS Sanctuary Quote”')).toBeDefined()
    expect(screen.getByText('01 - The Textile Archive')).toBeDefined()
    expect(screen.getByText('02 - Earthenware & Clay')).toBeDefined()
    expect(document.querySelector('.archive-tile-caption')).toBeNull()
  })

  it('renders footer links and copyright notice', () => {
    renderApp()

    const footer = document.querySelector('.app-footer')
    expect(footer).not.toBeNull()
    expect(footer.querySelector('a[href="/terms-and-conditions"]')).not.toBeNull()
    expect(footer.querySelector('a[href="/privacy"]')).not.toBeNull()
    expect(footer.querySelector('a[href="/returns-policy"]')).not.toBeNull()
    expect(footer.querySelector('a[href="/contact"]')).not.toBeNull()
  })
})
