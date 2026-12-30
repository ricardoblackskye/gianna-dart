import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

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

describe('Blue header bar, hero and archive band', () => {
  const indexCss = read('src/index.css')
  const appCss = read('src/App.css')
  const appJsx = read('src/App.jsx')
  const landingCss = read('src/components/HomeLanding.css')
  const landingJsx = read('src/components/HomeLanding.jsx')
  const headerDefaults = read('src/data/headerJewelBox.js')

  it('defines navy #122438 and quote-band cream on :root', () => {
    expect(indexCss).toMatch(/--color-header-bar:\s*#122438/i)
    expect(indexCss).toMatch(/--color-quote-band:\s*#f6f2e7/i)
  })

  it('paints the bar and hero navy and the archive band cream', () => {
    const header = appCss.match(/\.app-header\s*\{[^}]*\}/)?.[0] ?? ''
    expect(header).toMatch(/background-color:\s*var\(--color-header-bar\)/)

    const hero = landingCss.match(/\.home-hero\s*\{[^}]*\}/)?.[0] ?? ''
    expect(hero).toMatch(/background-color:\s*var\(--color-header-bar\)/)

    const band = landingCss.match(/\.archive-band\s*\{[^}]*\}/)?.[0] ?? ''
    expect(band).toMatch(/background-color:\s*var\(--color-quote-band\)/)
  })

  it('puts the gold wordmark in the bar and wires brochure navigation links', () => {
    expect(appJsx).toContain('/images/brand-wordmark-gold.png')
    expect(appJsx).toContain('app-header-bar')
    expect(appJsx).toContain('Our Story')
    expect(appJsx).toContain('Articles')
    expect(appJsx).not.toContain('Basket (')
    expect(appJsx).not.toContain('>About<')
    expect(appJsx).not.toContain('>Architecture<')
  })

  it('provides the gold wordmark variant and every mock image on disk', () => {
    const assets = [
      'public/images/brand-wordmark.png',
      'public/images/brand-wordmark-gold.png',
      'public/images/mock/hero-living-archive.svg',
      'public/images/mock/tile-textile-archive.svg',
      'public/images/mock/tile-earthenware.svg'
    ]
    for (const asset of assets) {
      expect(existsSync(path.resolve(process.cwd(), asset))).toBe(true)
    }
  })

  it('carries the hero copy, CTA to /articles, and the two archive tiles', () => {
    const landingAndDefaults = landingJsx + '\n' + headerDefaults
    expect(landingAndDefaults).toContain('01 / The Living Archive')
    expect(landingAndDefaults).toContain('Curated Antiques, French Stoneware')
    expect(landingAndDefaults).toContain('Rare Objects of Sanctuary')
    expect(landingAndDefaults).toContain('to="/articles"')
    expect(landingAndDefaults).toContain('An écrin is a jewel box')
    expect(landingAndDefaults).toContain('id="textile-archive"')
    expect(landingAndDefaults).toContain('The Textile Archive')
    expect(landingAndDefaults).toMatch(/Earthenware &(amp;)? Clay/)
    expect(landingAndDefaults).toContain('18th Century French Linen')
  })

  it('matches the footer tile to the header navy with light ink and gold hover', () => {
    const footerHover = appCss.match(/\.footer-nav a:hover,\s*\.footer-nav a:focus-visible\s*\{[^}]*\}/)?.[0] ?? ''
    expect(footerHover).toMatch(/color:\s*var\(--color-gold-light\)/)

    const footerSep = appCss.match(/\.footer-nav-sep\s*\{[^}]*\}/)?.[0] ?? ''
    expect(footerSep).toMatch(/color:\s*var\(--color-gold-light\)/)
  })

  it('draws the thin gold outline frame around the hero and the archive band', () => {
    const frame = landingCss.match(/\.home-frame-outline\s*\{[^}]*\}/)?.[0] ?? ''
    expect(frame).toMatch(/border:\s*1px solid rgb\(203 177 126/)
    expect(frame).toMatch(/border-radius:\s*10px/)
    expect(landingJsx).toContain('className="home-frame-outline"')
    expect(landingJsx).toContain('className="home-frame"')
    expect(landingJsx).toMatch(/home-frame-outline[^>]*aria-hidden="true"/)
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

  it('centers stacked hero copy, tagline and archive quote at <= 900px', () => {
    const media900Index = landingCss.indexOf('@media (width <= 900px)')
    expect(media900Index).toBeGreaterThan(-1)
    const responsiveTail = landingCss.slice(media900Index)
    expect(responsiveTail).toMatch(/\.home-hero-copy\s*\{\s*text-align:\s*center;/)
    expect(responsiveTail).toMatch(/\.home-hero-tagline\s*\{\s*margin-inline:\s*auto;/)
    expect(responsiveTail).toMatch(/\.archive-quote\s*\{\s*text-align:\s*center;/)
  })
})

describe('Wix HeaderTile top-tile wiring', () => {
  const landingCss = read('src/components/HomeLanding.css')
  const contentService = read('src/services/wixContentService.js')
  const headerDefaults = read('src/data/headerJewelBox.js')

  it('queries HeaderTile and maps topTileMainImage, image1, image2 and description fields', () => {
    expect(contentService).toContain("fetchCollection('HeaderTile')")
    expect(headerDefaults).toContain('row.topTileMainImage')
    expect(headerDefaults).toContain('row.topTileImage1AltText')
    expect(headerDefaults).toContain('row.image1')
    expect(headerDefaults).toContain('row.image1AltTag')
    expect(headerDefaults).toContain('row.image1Text')
    expect(headerDefaults).toContain('row.image2')
    expect(headerDefaults).toContain('row.image2AltTag')
    expect(headerDefaults).toContain('row.image2Text')
    expect(headerDefaults).toContain('row.description')
  })

  it('frames .archive-tile-media img at 1 / 1 aspect-ratio', () => {
    const mediaImgBlock = landingCss.match(/\.archive-tile-media img\s*\{[^}]*\}/)?.[0] ?? ''
    expect(mediaImgBlock).toMatch(/aspect-ratio:\s*1\s*\/\s*1/)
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

  it('routes Articles header link to /articles and queries Blog/Posts via Gianna D\'Art Wix client', () => {
    expect(appJsx).toContain('<Link to="/articles">Articles</Link>')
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
