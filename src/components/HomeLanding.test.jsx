import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import HomeLanding from './HomeLanding'
import SectionLink from './SectionLink'
import { RouterWrapper } from '../test-utils'
import { DEFAULT_HEADER_JEWEL_BOX } from '../data/headerJewelBox'
import {
  FLOATING_PROVENANCE_CARD,
  COMMISSION_CATEGORIES,
  SELECTED_COMMISSIONS,
  ATELIER_MATERIALS,
  JOURNAL_STUDIES,
} from '../data/homeShowcase'

describe('HomeLanding', () => {
  it('renders Section 1 full-bleed hero with default image, studio copy, CTAs, and floating provenance card', () => {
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

    const provenanceCard = heroSection.querySelector('.provenance-card')
    expect(provenanceCard).not.toBeNull()
    expect(within(provenanceCard).getByText(/Provenance & Elevation/i)).toBeDefined()
    expect(within(provenanceCard).getByText(/Commission No\. 042/i)).toBeDefined()

    const elevationImg = provenanceCard.querySelector('img')
    expect(elevationImg).not.toBeNull()
    expect(elevationImg.getAttribute('src')).toBe(FLOATING_PROVENANCE_CARD.image)
    expect(elevationImg.getAttribute('alt')).toBe(FLOATING_PROVENANCE_CARD.imageAlt)

    for (const swatch of ['Limewash', 'Travertine', 'Aged Oak', 'Brass']) {
      expect(within(provenanceCard).getByText(swatch)).toBeDefined()
    }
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

  it('renders Section 2 (#our-discipline) with static practice intro and 3 dynamic Wix discipline cards', () => {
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
    expect(
      within(section).getByText(
        /From listed Georgian townhouses to rural French manoirs, every commission begins with proportion, light, and historical respect\./i
      )
    ).toBeDefined()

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

  it('renders Section 3 (#selected-commissions) with interactive category filter pills and View Monograph links', () => {
    render(
      <RouterWrapper>
        <HomeLanding />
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

    expect(allButton.getAttribute('aria-pressed')).toBe('true')
    expect(residentialButton.getAttribute('aria-pressed')).toBe('false')

    expect(section.querySelectorAll('.commission-card')).toHaveLength(SELECTED_COMMISSIONS.length)

    const monographLinks = within(section).getAllByRole('link', { name: /View Monograph/i })
    expect(monographLinks).toHaveLength(SELECTED_COMMISSIONS.length)
    for (const link of monographLinks) {
      expect(link.getAttribute('href')).toBe('/contact')
    }

    fireEvent.click(residentialButton)
    expect(residentialButton.getAttribute('aria-pressed')).toBe('true')
    expect(allButton.getAttribute('aria-pressed')).toBe('false')
    expect(section.querySelectorAll('.commission-card')).toHaveLength(1)
    expect(within(section).getByRole('heading', { level: 3, name: 'Belgravia Townhouse' })).toBeDefined()

    fireEvent.click(restorationButton)
    expect(restorationButton.getAttribute('aria-pressed')).toBe('true')
    expect(residentialButton.getAttribute('aria-pressed')).toBe('false')
    expect(section.querySelectorAll('.commission-card')).toHaveLength(1)
    expect(within(section).getByRole('heading', { level: 3, name: 'The Manoir Restoration' })).toBeDefined()

    fireEvent.click(allButton)
    expect(allButton.getAttribute('aria-pressed')).toBe('true')
    expect(restorationButton.getAttribute('aria-pressed')).toBe('false')
    expect(section.querySelectorAll('.commission-card')).toHaveLength(SELECTED_COMMISSIONS.length)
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
