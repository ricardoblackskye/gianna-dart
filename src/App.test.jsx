import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import App from './App'
import HomePage from './pages/HomePage'
import * as wixHeaderHook from './hooks/useWixHeaderContent'
import * as wixCommissionsHook from './hooks/useWixCommissions'
import { DEFAULT_HEADER_JEWEL_BOX } from './data/headerJewelBox'
import { DEFAULT_SELECTED_COMMISSIONS } from './data/selectedCommissions'

vi.mock('./components/HomeLanding', () => ({
  default: ({ headerContent, headerLoading, commissions, commissionsLoading }) => (
    <div
      className="home-frame"
      data-testid="home-landing"
      data-quote={headerContent?.description ?? ''}
      data-loading={String(Boolean(headerLoading))}
      data-commissions-count={commissions?.length ?? 0}
      data-commissions-loading={String(Boolean(commissionsLoading))}
    />
  ),
}))

vi.mock('./hooks/useWixHeaderContent', () => ({
  useWixHeaderContent: vi.fn(() => ({
    headerContent: DEFAULT_HEADER_JEWEL_BOX,
    headerLoading: false,
    headerError: null,
  })),
}))

vi.mock('./hooks/useWixCommissions', () => ({
  useWixCommissions: vi.fn(() => ({
    commissions: DEFAULT_SELECTED_COMMISSIONS,
    commissionsLoading: false,
    commissionsError: null,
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

describe('App studio brochure shell', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(wixHeaderHook.useWixHeaderContent).mockImplementation(() => ({
      headerContent: DEFAULT_HEADER_JEWEL_BOX,
      headerLoading: false,
      headerError: null,
    }))
    vi.mocked(wixCommissionsHook.useWixCommissions).mockImplementation(() => ({
      commissions: DEFAULT_SELECTED_COMMISSIONS,
      commissionsLoading: false,
      commissionsError: null,
    }))
  })

  it('renders the two-tier L\'Écrin Studio header with utility strip, monogram lockup, nav links, and no e-commerce controls', () => {
    renderApp()

    const announcementBar = document.querySelector('.app-announcement-bar')
    expect(announcementBar).not.toBeNull()
    expect(announcementBar.textContent).toBe(
      'BESPOKE INTERIOR ARCHITECTURE · HISTORIC RESTORATIONS · LONDON & COTSWOLDS'
    )

    const leftNav = screen.getByRole('navigation', { name: 'Primary navigation' })
    expect(leftNav.classList.contains('app-nav-left')).toBe(true)
    expect(within(leftNav).getByRole('link', { name: 'Projects' }).getAttribute('href')).toBe('/#selected-commissions')
    expect(within(leftNav).getByRole('link', { name: 'Services' }).getAttribute('href')).toBe('/#our-discipline')
    expect(within(leftNav).getByRole('link', { name: 'The Practice' }).getAttribute('href')).toBe('/about')

    const brandLink = document.querySelector('.app-header-brand')
    expect(brandLink).not.toBeNull()
    expect(brandLink.getAttribute('href')).toBe('/')
    expect(brandLink.querySelector('.brand-monogram')?.textContent).toBe("L'É")

    const headings = screen.getAllByRole('heading', { level: 1 })
    expect(headings).toHaveLength(1)
    expect(headings[0].textContent).toBe("L'Écrin Studio")
    expect(brandLink.querySelector('.brand-subtitle')?.textContent).toBe('Interior Design & Architecture')

    const rightNav = screen.getByRole('navigation', { name: 'Site navigation' })
    expect(rightNav.classList.contains('app-nav-right')).toBe(true)
    expect(within(rightNav).getByRole('link', { name: 'Journal' }).getAttribute('href')).toBe('/articles')
    expect(within(rightNav).getByRole('link', { name: 'Enquire' }).getAttribute('href')).toBe('/contact')

    const maisonLink = within(rightNav).getByRole('link', { name: 'Visit Maison' })
    expect(maisonLink.getAttribute('href')).toBe('https://www.lecrinmaison.co.uk/')
    expect(maisonLink.getAttribute('target')).toBe('_blank')
    expect(maisonLink.getAttribute('rel')).toBe('noopener noreferrer')

    expect(document.querySelector('header a[href="/architecture"]')).toBeNull()
    expect(document.querySelector('.cart-btn')).toBeNull()
    expect(document.getElementById('cart-drawer')).toBeNull()
  })

  it('toggles mobile navigation open state on both nav menus via hamburger button', () => {
    renderApp()

    const toggle = screen.getByRole('button', { name: 'Toggle navigation menu' })
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(toggle.getAttribute('aria-controls')).toBe('primary-nav')
    expect(document.querySelector('.app-nav-left').getAttribute('data-open')).toBe('false')
    expect(document.querySelector('.app-nav-right').getAttribute('data-open')).toBe('false')

    fireEvent.click(toggle)

    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(document.querySelector('.app-nav-left').getAttribute('data-open')).toBe('true')
    expect(document.querySelector('.app-nav-right').getAttribute('data-open')).toBe('true')
  })

  it('renders HomeLanding inside <main> on / and hides it on inner routes', () => {
    const { unmount } = renderApp(['/'])
    const main = screen.getByRole('main')
    const homeLanding = within(main).getByTestId('home-landing')
    expect(homeLanding).toBeDefined()
    expect(homeLanding.getAttribute('data-quote')).toBe(DEFAULT_HEADER_JEWEL_BOX.description)
    unmount()

    renderApp(['/articles'])
    expect(screen.queryByTestId('home-landing')).toBeNull()
    expect(within(screen.getByRole('main')).getByText('Articles Route')).toBeDefined()
  })

  it('wires Wix HeaderJewelBox content from useWixHeaderContent into HomeLanding on /', () => {
    vi.mocked(wixHeaderHook.useWixHeaderContent).mockReturnValue({
      headerContent: {
        ...DEFAULT_HEADER_JEWEL_BOX,
        description: '“Wix CMS Sanctuary Quote”',
        isFromWix: true,
      },
      headerLoading: true,
      headerError: null,
    })

    renderApp()

    const homeLanding = screen.getByTestId('home-landing')
    expect(homeLanding.getAttribute('data-quote')).toBe('“Wix CMS Sanctuary Quote”')
    expect(homeLanding.getAttribute('data-loading')).toBe('true')
  })

  it('calls useWixCommissions with { enabled: isHome } and passes commissions and commissionsLoading to HomeLanding on /', () => {
    const customCommissions = DEFAULT_SELECTED_COMMISSIONS.slice(0, 2)
    vi.mocked(wixCommissionsHook.useWixCommissions).mockReturnValue({
      commissions: customCommissions,
      commissionsLoading: true,
      commissionsError: null,
    })

    const { unmount } = renderApp(['/'])

    expect(wixCommissionsHook.useWixCommissions).toHaveBeenCalledWith({ enabled: true })
    const homeLanding = screen.getByTestId('home-landing')
    expect(homeLanding.getAttribute('data-commissions-count')).toBe('2')
    expect(homeLanding.getAttribute('data-commissions-loading')).toBe('true')
    unmount()

    vi.mocked(wixCommissionsHook.useWixCommissions).mockClear()
    renderApp(['/articles'])
    expect(wixCommissionsHook.useWixCommissions).toHaveBeenCalledWith({ enabled: false })
  })

  it('renders the 3-column studio footer, preserved Footer navigation links, and bottom bar', () => {
    renderApp()

    const footer = document.querySelector('.app-footer')
    expect(footer).not.toBeNull()

    const grid = footer.querySelector('.footer-studio-grid')
    expect(grid).not.toBeNull()
    expect(grid.textContent).toContain("L'ÉCRIN STUDIO")
    expect(grid.textContent).toContain("A DIVISION OF L'ÉCRIN HOUSE · LONDON & COTSWOLDS")

    expect(within(grid).getByRole('link', { name: 'Selected Commissions' }).getAttribute('href')).toBe('/#selected-commissions')
    expect(within(grid).getByRole('link', { name: 'Our Discipline' }).getAttribute('href')).toBe('/#our-discipline')
    expect(within(grid).getByRole('link', { name: 'The Atelier Palette' }).getAttribute('href')).toBe('/#materiality')
    expect(within(grid).getByRole('link', { name: 'The Journal' }).getAttribute('href')).toBe('/articles')
    expect(within(grid).getByRole('link', { name: 'Book a Consultation' }).getAttribute('href')).toBe('/contact')

    const footerNav = screen.getByRole('navigation', { name: 'Footer navigation' })
    expect(footerNav.querySelector('a[href="/terms-and-conditions"]')).not.toBeNull()
    expect(footerNav.querySelector('a[href="/privacy"]')).not.toBeNull()
    expect(footerNav.querySelector('a[href="/returns-policy"]')).not.toBeNull()
    expect(footerNav.querySelector('a[href="/contact"]')).not.toBeNull()

    const bottom = footer.querySelector('.footer-bottom')
    expect(bottom).not.toBeNull()
    expect(bottom.textContent).toContain("L'Écrin Studio. All rights reserved.")
    expect(bottom.textContent).toContain('London · Cotswolds · Normandy · Provence')
  })
})
