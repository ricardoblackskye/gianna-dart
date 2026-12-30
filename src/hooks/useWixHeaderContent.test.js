import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useWixHeaderContent } from './useWixHeaderContent'
import { DEFAULT_HEADER_JEWEL_BOX } from '../data/headerJewelBox'
import { createQueryWrapper } from '../test-utils'
import * as wixContentService from '../services/wixContentService'

describe('useWixHeaderContent (Issue #5)', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
  })

  it('returns DEFAULT_HEADER_JEWEL_BOX synchronously without fetching when VITE_WIX_CONTENT_CLIENT_ID is unset', () => {
    vi.stubEnv('VITE_WIX_CONTENT_CLIENT_ID', '')
    const spy = vi.spyOn(wixContentService, 'fetchHeaderJewelBox')

    const { result } = renderHook(() => useWixHeaderContent(), { wrapper: createQueryWrapper() })

    expect(result.current.headerLoading).toBe(false)
    expect(result.current.headerContent).toEqual(DEFAULT_HEADER_JEWEL_BOX)
    expect(result.current.headerError).toBeNull()
    expect(spy).not.toHaveBeenCalled()
  })

  it('does not fetch and returns DEFAULT_HEADER_JEWEL_BOX when enabled is false (non-home routes)', () => {
    vi.stubEnv('VITE_WIX_CONTENT_CLIENT_ID', 'test-content-client-id')
    const spy = vi.spyOn(wixContentService, 'fetchHeaderJewelBox')

    const { result } = renderHook(
      () => useWixHeaderContent({ enabled: false }),
      { wrapper: createQueryWrapper() }
    )

    expect(result.current.headerLoading).toBe(false)
    expect(result.current.headerContent).toEqual(DEFAULT_HEADER_JEWEL_BOX)
    expect(spy).not.toHaveBeenCalled()
  })

  it('exposes headerLoading=true while pending and resolves normalized 3-discipline Wix content on success', async () => {
    vi.stubEnv('VITE_WIX_CONTENT_CLIENT_ID', 'test-content-client-id')
    vi.spyOn(wixContentService, 'fetchHeaderJewelBox').mockResolvedValue([
      {
        _id: 'row-1',
        _publishStatus: 'PUBLISHED',
        description: '“Live Wix Quote”',
        topTileMainImage: 'https://www.lecrinmaison.co.uk/media/hero.webp',
        topTileImage1AltText: 'Hero alt from Wix',
        image1: 'https://www.lecrinmaison.co.uk/media/tile1.webp',
        image1AltTag: 'Discipline 1 alt from Wix',
        image1Text: 'Interior Architecture',
        image1Para: '<p class="font_8">Spatial planning &amp; bespoke joinery.</p>',
        image1ClientProject: 'Belgravia Townhouse',
        image2: 'https://www.lecrinmaison.co.uk/media/tile2.webp',
        image2AltTag: 'Discipline 2 alt from Wix',
        image2Text: 'Historic Restoration',
        image2Para: '<p class="font_8">Conservation of heritage residences.</p>',
        image2ClientProject: 'The Manoir Restoration',
        image3: 'https://www.lecrinmaison.co.uk/media/tile3.webp',
        image3AltTag: 'Discipline 3 alt from Wix',
        image3Text: 'Art & Object Curation',
        image3Para: '<p class="font_8">18th-century antiques &amp; vessels.</p>',
        image3ClientProject: 'Provençal Bastide',
      },
    ])

    const { result } = renderHook(() => useWixHeaderContent(), { wrapper: createQueryWrapper() })

    expect(result.current.headerLoading).toBe(true)
    expect(result.current.headerContent).toBeNull()

    await waitFor(() => {
      expect(result.current.headerLoading).toBe(false)
    })

    expect(result.current.headerError).toBeNull()
    expect(result.current.headerContent).toEqual({
      description: '“Live Wix Quote”',
      heroImage: 'https://www.lecrinmaison.co.uk/media/hero.webp',
      heroImageAlt: 'Hero alt from Wix',
      disciplines: [
        {
          number: '01',
          image: 'https://www.lecrinmaison.co.uk/media/tile1.webp',
          imageAlt: 'Discipline 1 alt from Wix',
          title: 'Interior Architecture',
          description: 'Spatial planning & bespoke joinery.',
          clientProject: 'Belgravia Townhouse',
        },
        {
          number: '02',
          image: 'https://www.lecrinmaison.co.uk/media/tile2.webp',
          imageAlt: 'Discipline 2 alt from Wix',
          title: 'Historic Restoration',
          description: 'Conservation of heritage residences.',
          clientProject: 'The Manoir Restoration',
        },
        {
          number: '03',
          image: 'https://www.lecrinmaison.co.uk/media/tile3.webp',
          imageAlt: 'Discipline 3 alt from Wix',
          title: 'Art & Object Curation',
          description: '18th-century antiques & vessels.',
          clientProject: 'Provençal Bastide',
        },
      ],
      isFromWix: true,
    })
  })

  it('falls back to DEFAULT_HEADER_JEWEL_BOX when fetch rejects or returns empty rows', async () => {
    vi.stubEnv('VITE_WIX_CONTENT_CLIENT_ID', 'test-content-client-id')
    vi.spyOn(wixContentService, 'fetchHeaderJewelBox').mockRejectedValue(new Error('WDE0025'))

    const { result } = renderHook(() => useWixHeaderContent(), { wrapper: createQueryWrapper() })

    await waitFor(() => {
      expect(result.current.headerLoading).toBe(false)
    })

    expect(result.current.headerError).toBe('WDE0025')
    expect(result.current.headerContent).toEqual(DEFAULT_HEADER_JEWEL_BOX)
  })

  it('falls back to DEFAULT_HEADER_JEWEL_BOX when collection has zero published rows', async () => {
    vi.stubEnv('VITE_WIX_CONTENT_CLIENT_ID', 'test-content-client-id')
    vi.spyOn(wixContentService, 'fetchHeaderJewelBox').mockResolvedValue([])

    const { result } = renderHook(() => useWixHeaderContent(), { wrapper: createQueryWrapper() })

    await waitFor(() => {
      expect(result.current.headerLoading).toBe(false)
    })

    expect(result.current.headerError).toBeNull()
    expect(result.current.headerContent).toEqual(DEFAULT_HEADER_JEWEL_BOX)
  })
})
