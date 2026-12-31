import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import HomeLanding from './HomeLanding'
import SectionLink from './SectionLink'
import { RouterWrapper } from '../test-utils'
import { DEFAULT_HEADER_JEWEL_BOX } from '../data/headerJewelBox'
import { DEFAULT_SELECTED_COMMISSIONS } from '../data/selectedCommissions'
import {
  COMMISSION_CATEGORIES,
  ATELIER_MATERIALS,
  JOURNAL_STUDIES,
} from '../data/homeShowcase'

describe('HomeLanding', () => {
  it('renders Section 1 full-bleed hero with default image, studio copy, CTAs, and no floating provenance card (Issue #6)', () => {
    render(
      <RouterWrapper>
        <HomeLanding />
      </RouterWrapper>
    )

    const heroSection = document.querySelector('.home-hero')
    expect(heroSection).not.toBeNull()

    const heroBgImg = heroSection.querySelector('.home-hero-bg')
    expect(heroBgImg).not.toBeNull()
    expect(heroBgImg.getAttribute('src')).toBe(DEFAULT_HEADER_JEWEL_BOX.heroImage)
    expect(heroBgImg.getAttribute('alt')).toBe(DEFAULT_HEADER_JEWEL_BOX.heroImageAlt)

    expect(screen.getByText(/01 \/ The Atelier/i)).toBeDefined()
    expect(screen.getByRole('heading', { level: 2, name: /L'Écrin Studio/i })).toBeDefined()
    expect(
      screen.getByText(
        /Bespoke Interior Architecture · Spatial Planning · Historic Restorations & Tailored Residential Design/i
      )
    ).toBeDefined()
    expect(
      screen.getByText(/Sculpting light, volume, and provenance into enduring spatial sanctuary\./i)
    ).toBeDefined()

    const exploreLink = screen.getByRole('link', { name: /Explore the Portfolio/i })
    expect(exploreLink.classList.contains('home-hero-cta')).toBe(true)
    expect(exploreLink.getAttribute('href')).toBe('/#selected-commissions')

    const consultLink = screen.getByRole('link', { name: /Book a Consultation/i })
    expect(consultLink.getAttribute('href')).toBe('/contact')

    expect(document.querySelector('.provenance-card')).toBeNull()
    expect(screen.queryByText(/Provenance & Elevation/i)).toBeNull()
    expect(screen.queryByText(/Commission No\. 042/i)).toBeNull()
  })

  it('renders loading skeletons and aria-busy when headerLoading is true while preserving section anchor IDs', () => {
    render(
      <RouterWrapper>
        <HomeLanding headerContent={null} headerLoading={true} />
      </RouterWrapper>
    )

    const frame = document.querySelector('.home-frame')
    expect(frame).not.toBeNull()
    expect(frame.getAttribute('aria-busy')).toBe('true')

    expect(document.querySelector('.header-hero-skeleton')).not.toBeNull()
    expect(document.querySelectorAll('.discipline-card-skeleton')).toHaveLength(3)

    expect(document.querySelector('.home-hero-bg')).toBeNull()
    expect(document.querySelectorAll('#our-discipline img')).toHaveLength(0)

    expect(document.getElementById('our-discipline')).not.toBeNull()
    expect(document.getElementById('selected-commissions')).not.toBeNull()
    expect(document.getElementById('materiality')).not.toBeNull()
    expect(document.getElementById('journal-preview')).not.toBeNull()
  })

  it('renders Section 2 (#our-discipline) without the removed intro paragraph (Issue #6) and with 3 dynamic Wix discipline cards', () => {
    const wixHeader = {
      description: '“Custom Wix Sanctuary Quote”',
      heroImage: 'https://www.lecrinmaison.co.uk/media/hero-custom.webp',
      heroImageAlt: 'Custom sunlit studio salon',
      disciplines: [
        {
          number: '01',
          image: 'https://www.lecrinmaison.co.uk/media/disc-1.webp',
          imageAlt: 'Vaulted chalk stone staircase',
          title: 'Spatial Architecture',
          description: 'Measured structural plans and carved stone proportions.',
          clientProject: 'Mayfair Residence',
        },
        {
          number: '02',
          image: 'https://www.lecrinmaison.co.uk/media/disc-2.webp',
          imageAlt: 'Limewashed timber beams in historic manor',
          title: 'Heritage Conservation',
          description: 'Respectful renewal of listed plasterwork and joinery.',
          clientProject: 'Loire Manoir',
        },
        {
          number: '03',
          image: 'https://www.lecrinmaison.co.uk/media/disc-3.webp',
          imageAlt: 'Curated stoneware vessels on oak plinth',
          title: 'Archival Curation',
          description: 'Rare antique textiles and stoneware sourced for quiet rooms.',
          clientProject: 'Cotswolds Barn',
        },
      ],
      isFromWix: true,
    }

    render(
      <RouterWrapper>
        <HomeLanding headerContent={wixHeader} headerLoading={false} />
      </RouterWrapper>
    )

    const heroBgImg = document.querySelector('.home-hero-bg')
    expect(heroBgImg.getAttribute('src')).toBe('https://www.lecrinmaison.co.uk/media/hero-custom.webp')
    expect(heroBgImg.getAttribute('alt')).toBe('Custom sunlit studio salon')

    const section = document.getElementById('our-discipline')
    expect(section).not.toBeNull()
    expect(within(section).getByText(/02 \/ The Practice/i)).toBeDefined()
    expect(within(section).getByRole('heading', { level: 2, name: /Our Discipline/i })).toBeDefined()
    expect(within(section).queryByText(/From listed Georgian townhouses/i)).toBeNull()

    const cards = section.querySelectorAll('.discipline-card')
    expect(cards).toHaveLength(3)

    wixHeader.disciplines.forEach((disc, idx) => {
      const card = cards[idx]
      const img = card.querySelector('img')
      expect(img).not.toBeNull()
      expect(img.getAttribute('src')).toBe(disc.image)
      expect(img.getAttribute('alt')).toBe(disc.imageAlt)
      expect(within(card).getByText(disc.number)).toBeDefined()
      expect(within(card).getByRole('heading', { level: 3, name: disc.title })).toBeDefined()
      expect(within(card).getByText(disc.description)).toBeDefined()
      expect(card.textContent).toContain(`CLIENT PROJECT: ${disc.clientProject}`)
    })
  })

  it('renders Section 3 (#selected-commissions) with interactive case-insensitive category filters and View Monograph buttons', () => {
    const mixedCaseCommissions = [
      {
        ...DEFAULT_SELECTED_COMMISSIONS[0],
        id: 'wix-1',
        category: 'historic restoration',
        title: 'Château de Normandie',
        meta: 'NORMANDY · HISTORIC RESTORATION · 2026',
        isFromWix: true,
      },
      {
        ...DEFAULT_SELECTED_COMMISSIONS[1],
        id: 'wix-2',
        category: 'Residential',
        title: 'Mayfair Residence',
        meta: 'LONDON W1 · RESIDENTIAL · 2025',
        isFromWix: true,
      },
      {
        ...DEFAULT_SELECTED_COMMISSIONS[2],
        id: 'wix-3',
        category: 'ARCHITECTURE',
        title: 'Bath Limestone Pavilion',
        meta: 'SOMERSET · ARCHITECTURE · 2025',
        isFromWix: true,
      },
      {
        ...DEFAULT_SELECTED_COMMISSIONS[3],
        id: 'wix-4',
        category: 'curation',
        title: 'Aix-en-Provence Salon',
        meta: 'PROVENCE · CURATION · 2024',
        isFromWix: true,
      },
    ]

    render(
      <RouterWrapper>
        <HomeLanding commissions={mixedCaseCommissions} />
      </RouterWrapper>
    )

    const section = document.getElementById('selected-commissions')
    expect(section).not.toBeNull()
    expect(within(section).getByText(/03 \/ Selected Commissions/i)).toBeDefined()
    expect(within(section).getByRole('heading', { level: 2, name: /Spaces of Quiet Permanence/i })).toBeDefined()

    for (const category of COMMISSION_CATEGORIES) {
      expect(within(section).getByRole('button', { name: category })).toBeDefined()
    }

    const allButton = within(section).getByRole('button', { name: 'ALL' })
    const residentialButton = within(section).getByRole('button', { name: 'RESIDENTIAL' })
    const restorationButton = within(section).getByRole('button', { name: 'HISTORIC RESTORATION' })
    const architectureButton = within(section).getByRole('button', { name: 'ARCHITECTURE' })
    const curationButton = within(section).getByRole('button', { name: 'CURATION' })

    expect(allButton.getAttribute('aria-pressed')).toBe('true')
    expect(residentialButton.getAttribute('aria-pressed')).toBe('false')

    expect(section.querySelectorAll('.commission-card')).toHaveLength(mixedCaseCommissions.length)

    const monographButtons = within(section).getAllByRole('button', { name: /View Monograph/i })
    expect(monographButtons).toHaveLength(mixedCaseCommissions.length)

    fireEvent.click(residentialButton)
    expect(residentialButton.getAttribute('aria-pressed')).toBe('true')
    expect(allButton.getAttribute('aria-pressed')).toBe('false')
    expect(section.querySelectorAll('.commission-card')).toHaveLength(1)
    expect(within(section).getByRole('heading', { level: 3, name: 'Mayfair Residence' })).toBeDefined()

    fireEvent.click(restorationButton)
    expect(restorationButton.getAttribute('aria-pressed')).toBe('true')
    expect(residentialButton.getAttribute('aria-pressed')).toBe('false')
    expect(section.querySelectorAll('.commission-card')).toHaveLength(1)
    expect(within(section).getByRole('heading', { level: 3, name: 'Château de Normandie' })).toBeDefined()

    fireEvent.click(architectureButton)
    expect(section.querySelectorAll('.commission-card')).toHaveLength(1)
    expect(within(section).getByRole('heading', { level: 3, name: 'Bath Limestone Pavilion' })).toBeDefined()

    fireEvent.click(curationButton)
    expect(section.querySelectorAll('.commission-card')).toHaveLength(1)
    expect(within(section).getByRole('heading', { level: 3, name: 'Aix-en-Provence Salon' })).toBeDefined()

    fireEvent.click(allButton)
    expect(allButton.getAttribute('aria-pressed')).toBe('true')
    expect(curationButton.getAttribute('aria-pressed')).toBe('false')
    expect(section.querySelectorAll('.commission-card')).toHaveLength(mixedCaseCommissions.length)
  })

  it('renders 4 commission loading skeletons and sets aria-busy when commissionsLoading is true', () => {
    render(
      <RouterWrapper>
        <HomeLanding commissions={null} commissionsLoading={true} />
      </RouterWrapper>
    )

    const frame = document.querySelector('.home-frame')
    expect(frame.getAttribute('aria-busy')).toBe('true')

    const section = document.getElementById('selected-commissions')
    expect(section).not.toBeNull()
    expect(section.querySelectorAll('.commission-card-skeleton')).toHaveLength(4)
    expect(section.querySelectorAll('.commission-card img')).toHaveLength(0)
  })

  it('opens CommissionModal when clicking View Monograph and restores focus on Escape or close button', () => {
    render(
      <RouterWrapper>
        <HomeLanding commissions={DEFAULT_SELECTED_COMMISSIONS} />
      </RouterWrapper>
    )

    const section = document.getElementById('selected-commissions')
    const monographButtons = within(section).getAllByRole('button', { name: /View Monograph/i })
    const firstCommission = DEFAULT_SELECTED_COMMISSIONS[0]

    expect(screen.queryByRole('dialog')).toBeNull()

    fireEvent.click(monographButtons[0])

    const dialog = screen.getByRole('dialog')
    expect(dialog).toBeDefined()
    expect(within(dialog).getByRole('heading', { level: 2, name: firstCommission.title })).toBeDefined()
    expect(within(dialog).getByText('Location')).toBeDefined()
    expect(within(dialog).getByText(firstCommission.location)).toBeDefined()
    expect(within(dialog).getByText('Year')).toBeDefined()
    expect(within(dialog).getByText(firstCommission.year)).toBeDefined()
    expect(within(dialog).getByText('Area')).toBeDefined()
    expect(within(dialog).getByText(firstCommission.area)).toBeDefined()
    expect(within(dialog).getByText('Scope')).toBeDefined()
    expect(within(dialog).getByText(firstCommission.scope)).toBeDefined()
    expect(within(dialog).getByText(firstCommission.fullDescription)).toBeDefined()
    expect(within(dialog).getByRole('heading', { level: 3, name: 'Material Palette' })).toBeDefined()
    for (const swatch of firstCommission.palette) {
      expect(within(dialog).getByText(swatch.label)).toBeDefined()
    }

    const ctaLink = within(dialog).getByRole('link', { name: /Enquire About a Similar Commission/i })
    expect(ctaLink.getAttribute('href')).toBe(
      `/contact?subject=${encodeURIComponent(`Enquiry: ${firstCommission.title}`)}`
    )

    // Close via Escape and verify focus restoration
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(monographButtons[0])

    // Re-open second commission and close via close button
    const secondCommission = DEFAULT_SELECTED_COMMISSIONS[1]
    fireEvent.click(monographButtons[1])
    const dialog2 = screen.getByRole('dialog')
    expect(within(dialog2).getByRole('heading', { level: 2, name: secondCommission.title })).toBeDefined()

    const closeBtn = within(dialog2).getByRole('button', { name: /Close monograph/i })
    fireEvent.click(closeBtn)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(monographButtons[1])
  })

  it('renders Section 4 (#materiality) with 4 portrait surface cards', () => {
    render(
      <RouterWrapper>
        <HomeLanding />
      </RouterWrapper>
    )

    const section = document.getElementById('materiality')
    expect(section).not.toBeNull()
    expect(within(section).getByText(/04 \/ Materiality/i)).toBeDefined()
    expect(within(section).getByRole('heading', { level: 2, name: /The Atelier Palette/i })).toBeDefined()

    const cards = section.querySelectorAll('.material-card')
    expect(cards).toHaveLength(ATELIER_MATERIALS.length)

    for (const surface of ATELIER_MATERIALS) {
      expect(within(section).getByText(surface.number)).toBeDefined()
      expect(within(section).getByRole('heading', { level: 3, name: surface.title })).toBeDefined()
      expect(within(section).getByText(surface.description)).toBeDefined()
    }
  })

  it('renders Section 5 (#journal-preview) with 1 featured and 2 secondary studies linking to /articles', () => {
    render(
      <RouterWrapper>
        <HomeLanding />
      </RouterWrapper>
    )

    const section = document.getElementById('journal-preview')
    expect(section).not.toBeNull()
    expect(within(section).getByText(/05 \/ The Journal/i)).toBeDefined()
    expect(within(section).getByRole('heading', { level: 2, name: /Essays & Studies/i })).toBeDefined()

    const studyCards = section.querySelectorAll('.journal-study-card')
    expect(studyCards).toHaveLength(3)

    expect(
      within(section).getByRole('heading', { level: 3, name: JOURNAL_STUDIES.featured.title })
    ).toBeDefined()
    for (const study of JOURNAL_STUDIES.secondary) {
      expect(within(section).getByRole('heading', { level: 3, name: study.title })).toBeDefined()
    }

    const articleLinks = within(section)
      .getAllByRole('link')
      .filter((link) => link.getAttribute('href') === '/articles')
    expect(articleLinks.length).toBeGreaterThanOrEqual(3)
  })

  it('renders Section 6 Private Commissions CTA with internal enquire button and external Maison Archive link', () => {
    render(
      <RouterWrapper>
        <HomeLanding />
      </RouterWrapper>
    )

    const ctaSection = document.querySelector('.commissions-cta-section')
    expect(ctaSection).not.toBeNull()
    expect(within(ctaSection).getByText(/Private Commissions/i)).toBeDefined()
    expect(
      within(ctaSection).getByRole('heading', { level: 2, name: /Initiate a Private Commission/i })
    ).toBeDefined()

    const enquireLink = within(ctaSection).getByRole('link', { name: /Enquire with the Atelier/i })
    expect(enquireLink.getAttribute('href')).toBe('/contact')

    const maisonArchiveLink = within(ctaSection).getByRole('link', {
      name: /Visit L'Écrin Maison Archive/i,
    })
    expect(maisonArchiveLink.getAttribute('href')).toBe('https://www.lecrinmaison.co.uk/')
    expect(maisonArchiveLink.getAttribute('target')).toBe('_blank')
    expect(maisonArchiveLink.getAttribute('rel')).toBe('noopener noreferrer')
  })
})

describe('SectionLink', () => {
  it('links to /#<id> and scrolls to the section in place on the home route', () => {
    const section = document.createElement('section')
    section.id = 'selected-commissions'
    section.scrollIntoView = vi.fn()
    document.body.appendChild(section)

    render(
      <RouterWrapper initialEntries={['/']}>
        <SectionLink id="selected-commissions">Projects</SectionLink>
      </RouterWrapper>
    )

    const link = screen.getByRole('link', { name: 'Projects' })
    expect(link.getAttribute('href')).toBe('/#selected-commissions')

    fireEvent.click(link)
    expect(section.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })

    document.body.removeChild(section)
  })
})
