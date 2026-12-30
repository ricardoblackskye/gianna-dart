import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import HomeLanding from './HomeLanding'
import SectionLink from './SectionLink'
import { RouterWrapper } from '../test-utils'

describe('HomeLanding', () => {
  it('renders the hero copy, CTA link to /articles, quote, and both archive tiles', () => {
    render(
      <RouterWrapper>
        <HomeLanding />
      </RouterWrapper>
    )

    expect(screen.getByRole('heading', { level: 2, name: /L'Écrin Maison/i })).toBeDefined()
    expect(screen.getByText(/01 \/ The Living Archive/i)).toBeDefined()
    expect(screen.getByText(/Rare Objects of Sanctuary/i)).toBeDefined()
    expect(screen.getByRole('link', { name: /Read our articles/i }).getAttribute('href')).toBe('/articles')
    expect(screen.getByText(/An écrin is a jewel box/i)).toBeDefined()
    expect(screen.getByText(/02 · The Textile Archive/i)).toBeDefined()
    expect(screen.getByText(/03 · Earthenware & Clay/i)).toBeDefined()
    expect(document.getElementById('textile-archive')).not.toBeNull()
    expect(document.querySelector('.archive-tile-caption')).not.toBeNull()
  })

  it('draws the decorative gold outline frame around the hero and archive band', () => {
    render(
      <RouterWrapper>
        <HomeLanding />
      </RouterWrapper>
    )

    const frame = document.querySelector('.home-frame')
    expect(frame).not.toBeNull()
    const outline = frame.querySelector('.home-frame-outline')
    expect(outline).not.toBeNull()
    expect(outline.getAttribute('aria-hidden')).toBe('true')
    expect(frame.querySelector('.home-hero')).not.toBeNull()
    expect(frame.querySelector('.archive-band')).not.toBeNull()
  })

  it('renders dimension-matched loading placeholders when headerLoading is true', () => {
    render(
      <RouterWrapper>
        <HomeLanding headerContent={null} headerLoading={true} />
      </RouterWrapper>
    )

    const frame = document.querySelector('.home-frame')
    expect(frame.getAttribute('aria-busy')).toBe('true')
    expect(document.querySelector('.header-hero-skeleton')).not.toBeNull()
    expect(document.querySelectorAll('.archive-media-skeleton').length).toBe(2)
    expect(document.querySelector('.home-hero-figure img')).toBeNull()
    expect(document.getElementById('textile-archive')).not.toBeNull()
  })

  it('renders all Wix HeaderJewelBox fields and omits the mock Tile 1 overlay caption', () => {
    const wixHeader = {
      description: '“Custom Wix Jewel Box Quote”',
      heroImage: 'https://www.lecrinmaison.co.uk/media/hero-custom.webp',
      heroImageAlt: 'Custom hero alt text',
      tile1Image: 'https://www.lecrinmaison.co.uk/media/tile1-custom.webp',
      tile1ImageAlt: '01 - The Textile Archive Alt',
      tile1Text: '01 - The Textile Archive',
      tile1Caption: null,
      tile2Image: 'https://www.lecrinmaison.co.uk/media/tile2-custom.webp',
      tile2ImageAlt: '02 - Earthenware & Clay Alt',
      tile2Text: '02 - Earthenware & Clay',
      isFromWix: true,
    }

    render(
      <RouterWrapper>
        <HomeLanding headerContent={wixHeader} headerLoading={false} />
      </RouterWrapper>
    )

    expect(screen.getByText('“Custom Wix Jewel Box Quote”')).toBeDefined()

    const heroImg = document.querySelector('.home-hero-figure img')
    expect(heroImg.getAttribute('src')).toBe('https://www.lecrinmaison.co.uk/media/hero-custom.webp')
    expect(heroImg.getAttribute('alt')).toBe('Custom hero alt text')

    const tileImgs = document.querySelectorAll('.archive-tile-media img')
    expect(tileImgs[0].getAttribute('src')).toBe('https://www.lecrinmaison.co.uk/media/tile1-custom.webp')
    expect(tileImgs[0].getAttribute('alt')).toBe('01 - The Textile Archive Alt')
    expect(tileImgs[1].getAttribute('src')).toBe('https://www.lecrinmaison.co.uk/media/tile2-custom.webp')
    expect(tileImgs[1].getAttribute('alt')).toBe('02 - Earthenware & Clay Alt')

    expect(screen.getByText('01 - The Textile Archive')).toBeDefined()
    expect(screen.getByText('02 - Earthenware & Clay')).toBeDefined()
    expect(document.querySelector('.archive-tile-caption')).toBeNull()
  })
})

describe('SectionLink', () => {
  it('links to /#<id> and scrolls to the section in place on the home route', () => {
    const section = document.createElement('section')
    section.id = 'textile-archive'
    section.scrollIntoView = vi.fn()
    document.body.appendChild(section)

    render(
      <RouterWrapper initialEntries={['/']}>
        <SectionLink id="textile-archive">The Archive</SectionLink>
      </RouterWrapper>
    )

    const link = screen.getByRole('link', { name: 'The Archive' })
    expect(link.getAttribute('href')).toBe('/#textile-archive')

    fireEvent.click(link)
    expect(section.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })

    document.body.removeChild(section)
  })
})
