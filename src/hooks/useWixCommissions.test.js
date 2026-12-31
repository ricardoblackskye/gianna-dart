import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useWixCommissions } from './useWixCommissions'
import { DEFAULT_SELECTED_COMMISSIONS } from '../data/selectedCommissions'
import { createQueryWrapper } from '../test-utils'
import * as wixContentService from '../services/wixContentService'

describe('useWixCommissions (Issue #6)', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
  })

  it('returns DEFAULT_SELECTED_COMMISSIONS synchronously without fetching when VITE_WIX_CONTENT_CLIENT_ID is unset', () => {
    vi.stubEnv('VITE_WIX_CONTENT_CLIENT_ID', '')
    const spy = vi.spyOn(wixContentService, 'fetchSelectedCommissions')

    const { result } = renderHook(() => useWixCommissions(), { wrapper: createQueryWrapper() })

    expect(result.current.commissionsLoading).toBe(false)
    expect(result.current.commissions).toEqual(DEFAULT_SELECTED_COMMISSIONS)
    expect(result.current.commissionsError).toBeNull()
    expect(spy).not.toHaveBeenCalled()
  })

  it('does not fetch and returns DEFAULT_SELECTED_COMMISSIONS when enabled is false', () => {
    vi.stubEnv('VITE_WIX_CONTENT_CLIENT_ID', 'test-content-client-id')
    const spy = vi.spyOn(wixContentService, 'fetchSelectedCommissions')

    const { result } = renderHook(
      () => useWixCommissions({ enabled: false }),
      { wrapper: createQueryWrapper() }
    )

    expect(result.current.commissionsLoading).toBe(false)
    expect(result.current.commissions).toEqual(DEFAULT_SELECTED_COMMISSIONS)
    expect(spy).not.toHaveBeenCalled()
  })

  it('exposes commissionsLoading=true while pending and resolves normalized Wix commissions on success', async () => {
    vi.stubEnv('VITE_WIX_CONTENT_CLIENT_ID', 'test-content-client-id')
    vi.spyOn(wixContentService, 'fetchSelectedCommissions').mockResolvedValue([
      {
        _id: 'comm-2',
        _publishStatus: 'PUBLISHED',
        _createdDate: '2026-12-31T14:00:00.000Z',
        title: 'LONDON SW1 · RESIDENTIAL · 2025',
        largeName: 'Belgravia Townhouse',
        location: 'London SW1',
        smallDescription: 'Georgian Residence',
        area: '360 sq m',
        scope: 'Residential',
        fullDescription: '<p class="font_8">Sunlight &amp; limestone.</p>',
        mainImage: 'https://www.lecrinmaison.co.uk/media/belgravia.webp',
        palette1: '#EFE9DC',
        palette1Label: 'Limewash',
      },
      {
        _id: 'comm-1',
        _publishStatus: 'PUBLISHED',
        _createdDate: { $date: '2026-12-31T12:39:43.968Z' },
        title: 'NORMANDY · HISTORIC RESTORATION · 2026',
        largeName: 'The Manoir Restoration',
        location: 'Normandy',
        smallDescription: '18th-Century Stone Manor',
        area: '480 sq m',
        scope: 'Historic Restoration',
        fullDescription: '<p class="font_8">Quiet archival restraint.</p>',
        mainImage: 'https://www.lecrinmaison.co.uk/media/manoir.webp',
        palette1: '#B34D4D',
      },
    ])

    const { result } = renderHook(() => useWixCommissions(), { wrapper: createQueryWrapper() })

    expect(result.current.commissionsLoading).toBe(true)
    expect(result.current.commissions).toBeNull()

    await waitFor(() => {
      expect(result.current.commissionsLoading).toBe(false)
    })

    expect(result.current.commissionsError).toBeNull()
    expect(result.current.commissions).toHaveLength(2)
    expect(result.current.commissions[0].title).toBe('The Manoir Restoration')
    expect(result.current.commissions[0].featured).toBe(true)
    expect(result.current.commissions[0].isFromWix).toBe(true)
    expect(result.current.commissions[1].title).toBe('Belgravia Townhouse')
    expect(result.current.commissions[1].featured).toBe(false)
  })

  it('falls back to DEFAULT_SELECTED_COMMISSIONS when fetch rejects', async () => {
    vi.stubEnv('VITE_WIX_CONTENT_CLIENT_ID', 'test-content-client-id')
    vi.spyOn(wixContentService, 'fetchSelectedCommissions').mockRejectedValue(new Error('WDE0025'))

    const { result } = renderHook(() => useWixCommissions(), { wrapper: createQueryWrapper() })

    await waitFor(() => {
      expect(result.current.commissionsLoading).toBe(false)
    })

    expect(result.current.commissionsError).toBe('WDE0025')
    expect(result.current.commissions).toEqual(DEFAULT_SELECTED_COMMISSIONS)
  })

  it('falls back to DEFAULT_SELECTED_COMMISSIONS when collection has zero published rows', async () => {
    vi.stubEnv('VITE_WIX_CONTENT_CLIENT_ID', 'test-content-client-id')
    vi.spyOn(wixContentService, 'fetchSelectedCommissions').mockResolvedValue([
      { _id: 'draft-only', _publishStatus: 'DRAFT', largeName: 'Draft Commission' },
    ])

    const { result } = renderHook(() => useWixCommissions(), { wrapper: createQueryWrapper() })

    await waitFor(() => {
      expect(result.current.commissionsLoading).toBe(false)
    })

    expect(result.current.commissionsError).toBeNull()
    expect(result.current.commissions).toEqual(DEFAULT_SELECTED_COMMISSIONS)
  })
})
