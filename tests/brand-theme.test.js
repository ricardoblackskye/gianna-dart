import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { normalizeHeaderJewelBox } from '../src/data/headerJewelBox'
import { normalizeSelectedCommissions } from '../src/data/selectedCommissions'

const read = (relPath) => readFileSync(path.resolve(process.cwd(), relPath), 'utf8')

describe("L'Écrin Maison brand assets & index.html", () => {
  const expectedSvgs = [
    'public/favicon.svg',
    'public/images/logo-seal.svg',
    'public/images/logo-seal-dark.svg',
    'public/images/leaf-flourish.svg'
  ]

  it.each(expectedSvgs)('provides valid SVG asset %s using official palette colours', (svgPath) => {
    expect(existsSync(path.resolve(process.cwd(), svgPath))).toBe(true)
    const svg = read(svgPath)
    expect(svg).toMatch(/<svg[\s\S]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/)
    expect(svg).toMatch(/#b2945b/i)
  })

  it("wires /favicon.svg and L'Écrin Maison metadata in index.html", () => {
    const html = read('index.html')
    expect(html).toContain('href="/favicon.svg"')
    expect(html).not.toContain('/vite.svg')
    expect(html).toContain("L'Écrin Maison")
  })
})

describe("L'Écrin Maison palette & typography tokens in src/index.css", () => {
  const indexCss = read('src/index.css')

  it('defines all five official palette swatches on :root', () => {
    expect(indexCss).toMatch(/--color-forest-slate:\s*#2a332e/i)
    expect(indexCss).toMatch(/--color-gold:\s*#b2945b/i)
    expect(indexCss).toMatch(/--color-linen:\s*#efe9dc/i)
    expect(indexCss).toMatch(/--color-charcoal:\s*#1c1e1f/i)
    expect(indexCss).toMatch(/--color-stone:\s*#d8d1c4/i)
  })

  it('uses Raw Natural Linen as the default canvas and loads Display Serif + Tracked Sans fonts', () => {
    expect(indexCss).toMatch(/Cormorant\+Garamond/)
    expect(indexCss).toMatch(/Montserrat/)
    expect(indexCss).toMatch(/--color-bg:\s*var\(--color-linen\)/)
    expect(indexCss).toMatch(/background-color:\s*var\(--color-bg\)/)
  })
})

describe('Warm Stone tile surface & dark-ink tokens', () => {
  const indexCss = read('src/index.css')

  it('sets --color-surface to Warm Stone and defines invariant --color-tile-* tokens', () => {
    expect(indexCss).toMatch(/--color-surface:\s*var\(--color-stone\)/)
    expect(indexCss).toMatch(/--color-surface-subtle:\s*rgb\(42 51 46 \/ 8%\)/)
    expect(indexCss).toMatch(/--color-tile-text:\s*var\(--color-charcoal\)/)
    expect(indexCss).toMatch(/--color-tile-heading:\s*var\(--color-forest-slate\)/)
    expect(indexCss).toMatch(/--color-tile-muted:\s*#4a4f4c/i)
    expect(indexCss).toMatch(/--color-tile-accent:\s*#5c4300/i)
    expect(indexCss).toMatch(/--color-tile-border:\s*#bfb6a6/i)
    expect(indexCss).toMatch(/--color-border:\s*var\(--color-tile-border\)/)
  })

  it('keeps --color-surface Warm Stone in dark mode', () => {
    const darkBlockMatch = indexCss.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{[\s\S]*$/)
    expect(darkBlockMatch).not.toBeNull()
    const darkBlock = darkBlockMatch[0]
    expect(darkBlock).not.toMatch(/--color-surface\s*:/)
    expect(darkBlock).not.toMatch(/--color-surface-subtle\s*:/)
  })

  it('uses the header navy and light ink on .app-footer and orders .footer-nav a before .app-nav a:hover', () => {
    const appCss = read('src/App.css')
    const footerBlock = appCss.match(/\.app-footer\s*\{[^}]*\}/)?.[0] ?? ''
    const footerNavLinkBlock = appCss.match(/\.footer-nav a\s*\{[^}]*\}/)?.[0] ?? ''

    expect(footerBlock).toMatch(/background-color:\s*var\(--color-header-bar\)/)
    expect(footerBlock).toMatch(/color:\s*var\(--color-linen\)/)
    expect(footerBlock).not.toMatch(/var\(--color-surface\)/)

    expect(footerNavLinkBlock).toMatch(/color:\s*var\(--color-linen\)/)
    expect(footerNavLinkBlock).not.toMatch(/var\(--color-tile-heading\)/)

    const footerNavIndex = appCss.indexOf('.footer-nav a {')
    const appNavHoverIndex = appCss.indexOf('.app-nav a:hover')
    expect(footerNavIndex).toBeGreaterThan(-1)
    expect(appNavHoverIndex).toBeGreaterThan(footerNavIndex)
  })

  it('uses dark tile ink on ContactPage form fields', () => {
    const contactCss = read('src/pages/ContactPage.css')
    const fieldBlock = contactCss.match(/\.contact-field input,\s*\.contact-field textarea\s*\{[^}]*\}/)?.[0] ?? ''
    expect(fieldBlock).toMatch(/color:\s*var\(--color-tile-text\)/)
  })

  it('uses var(--color-linen) midpoint on AboutPage and FooterContentPage shimmer gradients', () => {
    const aboutCss = read('src/pages/AboutPage.css')
    const aboutSkeletonBlock = aboutCss.match(/\.about-loading \.skeleton\s*\{[^}]*\}/)?.[0] ?? ''
    expect(aboutSkeletonBlock).toMatch(/var\(--color-linen\)\s*50%/)
    expect(aboutSkeletonBlock).not.toMatch(/var\(--color-stone\)\s*50%/)
    expect(aboutCss).not.toMatch(/rgb\(239 233 220 \/ 12%\)/)

    const footerPageCss = read('src/pages/FooterContentPage.css')
    const footerSkeletonBlock = footerPageCss.match(/\.footer-skeleton\s*\{[^}]*\}/)?.[0] ?? ''
    expect(footerSkeletonBlock).toMatch(/var\(--color-linen\)\s*50%/)
    expect(footerSkeletonBlock).not.toMatch(/var\(--color-stone\)\s*50%/)
    expect(footerPageCss).not.toMatch(/rgb\(239 233 220 \/ 12%\)/)
  })
})

describe("Two-tier L'Écrin Studio header, editorial hero, discipline row and showcase sections", () => {
  const indexCss = read('src/index.css')
  const appCss = read('src/App.css')
  const appJsx = read('src/App.jsx')
  const landingCss = read('src/components/HomeLanding.css')
  const landingJsx = read('src/components/HomeLanding.jsx')
  const headerDefaults = read('src/data/headerJewelBox.js')

  it('defines navy #122438, gold-ink #7a5c1d and surface-linen #f6f2e7 on :root', () => {
    expect(indexCss).toMatch(/--color-header-bar:\s*#122438/i)
    expect(indexCss).toMatch(/--color-gold-ink:\s*#7a5c1d/i)
    expect(indexCss).toMatch(/--color-surface-linen:\s*#f6f2e7/i)
    expect(indexCss).toMatch(/--color-quote-band:\s*#f6f2e7/i)
  })

  it('paints the announcement bar navy, header linen, hero navy, and discipline band linen', () => {
    const announcement = appCss.match(/\.app-announcement-bar\s*\{[^}]*\}/)?.[0] ?? ''
    expect(announcement).toMatch(/background-color:\s*var\(--color-header-bar\)/)

    const header = appCss.match(/\.app-header\s*\{[^}]*\}/)?.[0] ?? ''
    expect(header).toMatch(/background-color:\s*var\(--color-surface-linen\)/)

    const hero = landingCss.match(/\.home-hero\s*\{[^}]*\}/)?.[0] ?? ''
    expect(hero).toMatch(/background-color:\s*var\(--color-header-bar\)/)

    const discipline = landingCss.match(/\.discipline-section\s*\{[^}]*\}/)?.[0] ?? ''
    expect(discipline).toMatch(/background-color:\s*var\(--color-surface-linen\)/)
  })

  it("wires the L'Écrin Studio lockup and brochure navigation links without cart or /architecture", () => {
    expect(appJsx).toContain('app-announcement-bar')
    expect(appJsx).toContain('app-header-bar')
    expect(appJsx).toContain('L&apos;Écrin Studio')
    expect(appJsx).toContain('The Practice')
    expect(appJsx).toContain('<Link to="/articles">Journal</Link>')
    expect(appJsx).toContain('<Link to="/contact">Enquire</Link>')
    expect(appJsx).toContain('Visit Maison')
    expect(appJsx).not.toContain('Basket (')
    expect(appJsx).not.toContain('cart-btn')
    expect(appJsx).not.toContain('to="/architecture"')
  })

  it('provides all 15 new local SVG mockups and core hero asset on disk', () => {
    const assets = [
      'public/images/hero-atelier-living.jpg',
      'public/images/mock/hero-living-archive.svg',
      'public/images/mock/elevation-commission-042.svg',
      'public/images/mock/discipline-architecture.svg',
      'public/images/mock/discipline-restoration.svg',
      'public/images/mock/discipline-curation.svg',
      'public/images/mock/commission-manoir.svg',
      'public/images/mock/commission-belgravia.svg',
      'public/images/mock/commission-cotswolds.svg',
      'public/images/mock/commission-bastide.svg',
      'public/images/mock/material-limewash.svg',
      'public/images/mock/material-limestone.svg',
      'public/images/mock/material-smoked-oak.svg',
      'public/images/mock/material-aged-brass.svg',
      'public/images/mock/journal-limewash-room.svg',
      'public/images/mock/journal-georgian-townhouse.svg',
      'public/images/mock/journal-sourcing-provenance.svg'
    ]
    for (const asset of assets) {
      expect(existsSync(path.resolve(process.cwd(), asset))).toBe(true)
    }
  })

  it('renders hero scrim, dual CTAs, 3-card discipline row, Sections 3–6, CommissionModal, and removes Issue #6 provenance card & intro copy', () => {
    const landingAndDefaults = landingJsx + '\n' + headerDefaults
    expect(landingCss).toMatch(/\.home-hero-scrim\s*\{/)
    expect(landingJsx).toContain('className="home-hero-scrim"')
    expect(landingJsx).toContain('id="selected-commissions" className="home-hero-cta"')
    expect(landingJsx).toContain('className="home-hero-cta-secondary" to="/contact"')
    expect(landingJsx).not.toContain('provenance-card')
    expect(landingCss).not.toContain('provenance-card')
    expect(landingJsx).not.toContain('From listed Georgian townhouses')
    expect(landingCss).not.toContain('From listed Georgian townhouses')
    expect(landingJsx).toContain("import CommissionModal from './CommissionModal'")
    expect(landingJsx).toContain('<CommissionModal')
    expect(landingCss).toMatch(/\.commission-card:hover\s*\{[^}]*transform:\s*translateY\(-6px\)/)
    expect(landingCss).toMatch(/\.commission-card:hover \.commission-card-media img\s*\{[^}]*transform:\s*scale\(1\.04\)/)
    expect(landingCss).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/)
    expect(landingJsx).toContain('id="our-discipline"')
    expect(landingAndDefaults).toContain('Our Discipline')
    expect(landingJsx).toContain('id="selected-commissions"')
    expect(landingJsx).toContain('id="materiality"')
    expect(landingJsx).toContain('id="journal-preview"')
    expect(landingJsx).toContain('className="commissions-cta-section"')
  })

  it('matches the studio footer to the header navy with light ink and gold hover', () => {
    const footerHover = appCss.match(/\.footer-nav a:hover,\s*\.footer-nav a:focus-visible\s*\{[^}]*\}/)?.[0] ?? ''
    expect(footerHover).toMatch(/color:\s*var\(--color-gold-light\)/)

    const footerSep = appCss.match(/\.footer-nav-sep\s*\{[^}]*\}/)?.[0] ?? ''
    expect(footerSep).toMatch(/color:\s*var\(--color-gold-light\)/)
  })
})

describe('Homepage responsive layout', () => {
  const appCss = read('src/App.css')
  const landingCss = read('src/components/HomeLanding.css')
  const paginationCss = read('src/components/Pagination.css')

  it('prevents mobile horizontal overflow in .app-main, .page-section and .pagination', () => {
    const appMainBlock = appCss.match(/\.app-main\s*\{[^}]*\}/)?.[0] ?? ''
    expect(appMainBlock).toMatch(/grid-template-columns:\s*minmax\(0,\s*1fr\)/)

    const pageSectionBlock = appCss.match(/\.page-section\s*\{[^}]*\}/)?.[0] ?? ''
    expect(pageSectionBlock).toMatch(/min-width:\s*0/)

    const paginationBlock = paginationCss.match(/\.pagination\s*\{[^}]*\}/)?.[0] ?? ''
    expect(paginationBlock).toMatch(/flex-wrap:\s*wrap/)
  })

  it('stacks the header brand above a centered link row on medium viewports (641px to 1180px)', () => {
    expect(appCss).toMatch(/@media\s*\(width\s*>=\s*641px\)\s*and\s*\(width\s*<=\s*1180px\)/)
    expect(appCss).toMatch(/order:\s*-1/)
    expect(appCss).toMatch(/flex:\s*0 0 100%/)
  })

  it('centers stacked hero copy and tagline at <= 900px', () => {
    const media900Index = landingCss.indexOf('@media (width <= 900px)')
    expect(media900Index).toBeGreaterThan(-1)
    const responsiveTail = landingCss.slice(media900Index)
    expect(responsiveTail).toMatch(/\.home-hero-copy\s*\{[^}]*text-align:\s*center;/)
    expect(responsiveTail).toMatch(/\.home-hero-tagline\s*\{\s*margin-inline:\s*auto;/)
  })
})

describe('Wix HeaderTile top-tile wiring', () => {
  const landingCss = read('src/components/HomeLanding.css')
  const landingJsx = read('src/components/HomeLanding.jsx')
  const contentService = read('src/services/wixContentService.js')
  const headerDefaults = read('src/data/headerJewelBox.js')

  it('queries HeaderTile and maps topTileMainImage, topTileImage1AltText, image1–3 fields using stripHtml without dangerouslySetInnerHTML', () => {
    expect(contentService).toContain("fetchCollection('HeaderTile')")
    expect(headerDefaults).toContain('row.topTileMainImage')
    expect(headerDefaults).toContain('row.topTileImage1AltText')
    expect(headerDefaults).toMatch(/row\[`image\$\{slot\}`\]/)
    expect(headerDefaults).toMatch(/row\[`image\$\{slot\}AltTag`\]/)
    expect(headerDefaults).toMatch(/row\[`image\$\{slot\}Text`\]/)
    expect(headerDefaults).toMatch(/row\[`image\$\{slot\}Para`\]/)
    expect(headerDefaults).toMatch(/row\[`image\$\{slot\}ClientProject`\]/)
    expect(headerDefaults).toContain('stripHtml')
    expect(headerDefaults).not.toContain('dangerouslySetInnerHTML')
    expect(landingJsx).not.toContain('dangerouslySetInnerHTML')

    const normalized = normalizeHeaderJewelBox([{
      topTileMainImage: 'https://example.com/hero.jpg',
      topTileImage1AltText: 'Hero alt',
      image1: 'https://example.com/d1.jpg',
      image1AltTag: 'Alt 1',
      image1Text: 'Title 1',
      image1Para: '<p>Para <strong>1</strong></p>',
      image1ClientProject: 'Client 1',
      image2: 'https://example.com/d2.jpg',
      image2AltTag: 'Alt 2',
      image2Text: 'Title 2',
      image2Para: '<p>Para 2</p>',
      image2ClientProject: 'Client 2',
      image3: 'https://example.com/d3.jpg',
      image3AltTag: 'Alt 3',
      image3Text: 'Title 3',
      image3Para: '<p>Para 3</p>',
      image3ClientProject: 'Client 3'
    }])

    expect(normalized.heroImage).toBe('https://example.com/hero.jpg')
    expect(normalized.heroImageAlt).toBe('Hero alt')
    expect(normalized.disciplines).toHaveLength(3)
    expect(normalized.disciplines[0]).toMatchObject({
      image: 'https://example.com/d1.jpg',
      imageAlt: 'Alt 1',
      title: 'Title 1',
      description: 'Para 1',
      clientProject: 'Client 1'
    })
    expect(normalized.disciplines[1]).toMatchObject({
      image: 'https://example.com/d2.jpg',
      imageAlt: 'Alt 2',
      title: 'Title 2',
      description: 'Para 2',
      clientProject: 'Client 2'
    })
    expect(normalized.disciplines[2]).toMatchObject({
      image: 'https://example.com/d3.jpg',
      imageAlt: 'Alt 3',
      title: 'Title 3',
      description: 'Para 3',
      clientProject: 'Client 3'
    })
  })

  it('frames .discipline-card-media img at 4 / 3 aspect-ratio', () => {
    const mediaImgBlock = landingCss.match(/\.discipline-card-media img\s*\{[^}]*\}/)?.[0] ?? ''
    expect(mediaImgBlock).toMatch(/aspect-ratio:\s*4\s*\/\s*3/)
  })
})

describe('Wix SelectedCommissions wiring', () => {
  const contentService = read('src/services/wixContentService.js')
  const selectedCommissionsModule = read('src/data/selectedCommissions.js')
  const commissionModalJsx = read('src/components/CommissionModal.jsx')

  it('queries SelectedCommissions and sanitizes/validates fields without dangerouslySetInnerHTML', () => {
    expect(contentService).toContain("fetchCollection('SelectedCommissions')")
    expect(selectedCommissionsModule).toContain('resolveWixImageUrl')
    expect(selectedCommissionsModule).toContain('stripHtml')
    expect(selectedCommissionsModule).toMatch(/HEX_COLOR_PATTERN/)
    expect(selectedCommissionsModule).toMatch(/row\[`palette\$\{slot\}`\]/)
    expect(selectedCommissionsModule).not.toContain('dangerouslySetInnerHTML')
    expect(commissionModalJsx).not.toContain('dangerouslySetInnerHTML')

    const normalized = normalizeSelectedCommissions([{
      _id: 'comm-live-1',
      _publishStatus: 'PUBLISHED',
      _createdDate: '2026-01-10T10:00:00Z',
      title: 'NORMANDY · HISTORIC RESTORATION · 2026',
      largeName: 'Château de Lumière',
      location: 'Normandy',
      area: '520 sq m',
      scope: 'Historic Restoration',
      smallDescription: '17th-Century Limestone Estate',
      fullDescription: '<p>Restored with <strong>limewash</strong> &amp; oak.</p>',
      mainImage: 'wix:image://v1/abc123~mv2.jpg/estate.jpg#originWidth=1200&originHeight=800',
      palette1: '#efe9dc',
      palette1Label: 'Limewash',
      palette2: '#d8d1c4',
      palette2Label: 'Limestone',
      palette3: '#2a332e',
      palette3Label: 'Smoked Oak',
      palette4: '#b2945b',
      palette4Label: 'Aged Brass'
    }])

    expect(normalized).toHaveLength(1)
    expect(normalized[0]).toMatchObject({
      id: 'comm-live-1',
      category: 'HISTORIC RESTORATION',
      title: 'Château de Lumière',
      location: 'Normandy',
      year: '2026',
      area: '520 sq m',
      scope: 'Historic Restoration',
      fullDescription: 'Restored with limewash & oak.',
      image: 'https://static.wixstatic.com/media/abc123~mv2.jpg',
      isFromWix: true
    })
    expect(normalized[0].palette).toEqual([
      { color: '#efe9dc', label: 'Limewash' },
      { color: '#d8d1c4', label: 'Limestone' },
      { color: '#2a332e', label: 'Smoked Oak' },
      { color: '#b2945b', label: 'Aged Brass' }
    ])
  })
})

describe('About Us top company details card', () => {
  const aboutCss = read('src/pages/AboutPage.css')
  const contentService = read('src/services/wixContentService.js')

  it('queries AboutLEcrinMaison and styles .about-company as a Warm Stone card with dark tile ink', () => {
    expect(contentService).toContain("fetchCollection('AboutLEcrinMaison')")

    const companyBlock = aboutCss.match(/\.about-company\s*\{[^}]*\}/)?.[0] ?? ''
    expect(companyBlock).toMatch(/background:\s*var\(--color-surface\)/)
    expect(companyBlock).toMatch(/color:\s*var\(--color-tile-text\)/)
    expect(companyBlock).not.toMatch(/var\(--color-linen\)/)
    expect(aboutCss).toMatch(/\.about-company-body img\s*\{[^}]*max-width:\s*100%/)
  })
})

describe('Articles page Warm Stone styling & navigation', () => {
  const appJsx = read('src/App.jsx')
  const contentService = read('src/services/wixContentService.js')
  const articlesCss = read('src/pages/ArticlesPage.css')

  it('routes Journal header link to /articles and queries Blog/Posts via Gianna D\'Art Wix client', () => {
    expect(appJsx).toContain('<Link to="/articles">Journal</Link>')
    expect(appJsx).not.toContain('to="/architecture"')
    expect(contentService).toContain("query('Blog/Posts')")
    expect(contentService).toContain('VITE_WIX_GIANNADART_CLIENT_ID')
  })

  it('styles .journal-featured and .journal-archive as Warm Stone tiles with dark tile ink', () => {
    const featuredBlock = articlesCss.match(/\.journal-featured\s*\{[^}]*\}/)?.[0] ?? ''
    const archiveBlock = articlesCss.match(/\.journal-archive\s*\{[^}]*\}/)?.[0] ?? ''

    expect(featuredBlock).toMatch(/background:\s*var\(--color-surface\)/)
    expect(featuredBlock).toMatch(/color:\s*var\(--color-tile-text\)/)
    expect(featuredBlock).not.toMatch(/var\(--color-linen\)/)

    expect(archiveBlock).toMatch(/background:\s*var\(--color-surface\)/)
    expect(archiveBlock).toMatch(/color:\s*var\(--color-tile-text\)/)
    expect(archiveBlock).not.toMatch(/var\(--color-linen\)/)
  })
})
