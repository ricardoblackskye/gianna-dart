import { describe, it, expect } from 'vitest'
import {
  DEFAULT_SELECTED_COMMISSIONS,
  normalizeSelectedCommissions
} from './selectedCommissions'

const HEX_COLOR_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i

describe('DEFAULT_SELECTED_COMMISSIONS (Issue #7)', () => {
  it('defines 4 complete fallback commissions with The Manoir Restoration featured first and 4 material swatches each', () => {
    expect(DEFAULT_SELECTED_COMMISSIONS).toHaveLength(4)
    expect(DEFAULT_SELECTED_COMMISSIONS.map((c) => c.title)).toEqual([
      'The Manoir Restoration',
      'Belgravia Townhouse',
      'Cotswolds Stone Orangery',
      'Provençal Bastide'
    ])

    expect(DEFAULT_SELECTED_COMMISSIONS[0].featured).toBe(true)
    expect(DEFAULT_SELECTED_COMMISSIONS.slice(1).every((c) => c.featured === false)).toBe(true)

    for (const item of DEFAULT_SELECTED_COMMISSIONS) {
      expect(item.id).toBeTruthy()
      expect(item.category).toBeTruthy()
      expect(item.meta).toBeTruthy()
      expect(item.title).toBeTruthy()
      expect(item.location).toBeTruthy()
      expect(item.year).toMatch(/^\d{4}$/)
      expect(item.area).toBeTruthy()
      expect(item.scope).toBeTruthy()
      expect(item.smallDescription).toBeTruthy()
      expect(item.subtitle).toBeTruthy()
      expect(item.fullDescription).toBeTruthy()
      expect(item.image).toMatch(/^\/images\/mock\/commission-[a-z-]+\.svg$/)
      expect(item.imageAlt).toBeTruthy()
      expect(item.isFromWix).toBe(false)

      expect(item.palette).toHaveLength(4)
      for (const swatch of item.palette) {
        expect(swatch.color).toMatch(HEX_COLOR_RE)
        expect(swatch.label).toBeTruthy()
      }
    }

    expect(DEFAULT_SELECTED_COMMISSIONS[0].palette.map((s) => s.label)).toEqual([
      'Limewash',
      'French Limestone',
      'Smoked Oak',
      'Aged Brass'
    ])
  })
})

describe('normalizeSelectedCommissions (Issue #7)', () => {
  const WIX_MEDIA_BASE = ['https:', '', 'static.wixstatic.com', 'media'].join('/')

  it('sorts published rows ascending by _createdDate (both $date objects and ISO strings) and marks only oldest as featured', () => {
    const newerRow = {
      _id: 'comm-belgravia',
      _publishStatus: 'PUBLISHED',
      _createdDate: '2026-12-31T14:00:00.000Z',
      title: 'LONDON SW1 · RESIDENTIAL · 2025',
      largeName: 'Belgravia Townhouse',
      location: 'London SW1',
      smallDescription: 'Grade II Georgian Residence',
      area: '360 sq m',
      scope: 'residential',
      fullDescription: '<p class="font_8">Georgian rooms re-proportioned around daylight.</p>',
      mainImage: 'wix:image://v1/77cdd2_11111111111111111111111111111111~mv2.webp/Belgravia.webp',
      palette1: '#EFE9DC',
      palette1Label: 'Chalk Limewash',
      palette2: '#D8D1C4',
      palette2Label: 'Portland Stone',
      palette3: '#2A332E',
      palette3Label: 'Ebonized Oak',
      palette4: '#B2945B',
      palette4Label: 'Brushed Brass'
    }

    const oldestRow = {
      _id: 'comm-manoir',
      _publishStatus: 'PUBLISHED',
      _createdDate: { $date: '2026-12-31T12:39:43.968Z' },
      title: 'NORMANDY · HISTORIC RESTORATION · 2026',
      largeName: 'The Manoir Restoration',
      location: 'Normandy',
      smallDescription: '18th-Century Stone Manor',
      area: '480 sq m',
      scope: 'Historical Restoration',
      fullDescription: '<p class="font_8">A careful resurrection &amp; curation.</p>',
      mainImage: 'wix:image://v1/77cdd2_22222222222222222222222222222222~mv2.webp/Manoir.webp',
      palette1: '#b34d4d',
      palette2: '#f6f2e7',
      palette2Label: 'Stone Plaster',
      palette3: '#2A332E',
      palette4: '#977942'
    }

    const draftRow = {
      _id: 'comm-draft',
      _publishStatus: 'DRAFT',
      _createdDate: '2026-01-01T00:00:00.000Z',
      title: 'DRAFT · 2026',
      largeName: 'Hidden Draft'
    }

    const result = normalizeSelectedCommissions([newerRow, draftRow, oldestRow])

    expect(result).toHaveLength(2)
    expect(result[0]).toEqual({
      id: 'comm-manoir',
      category: 'HISTORIC RESTORATION',
      meta: 'NORMANDY · HISTORIC RESTORATION · 2026',
      title: 'The Manoir Restoration',
      location: 'Normandy',
      year: '2026',
      area: '480 sq m',
      scope: 'Historical Restoration',
      smallDescription: '18th-Century Stone Manor',
      subtitle: 'Normandy — 18th-Century Stone Manor',
      fullDescription: 'A careful resurrection & curation.',
      image: `${WIX_MEDIA_BASE}/77cdd2_22222222222222222222222222222222~mv2.webp`,
      imageAlt: 'The Manoir Restoration — Normandy',
      palette: [
        { color: '#b34d4d', label: '#B34D4D' },
        { color: '#f6f2e7', label: 'Stone Plaster' },
        { color: '#2A332E', label: '#2A332E' },
        { color: '#977942', label: '#977942' }
      ],
      featured: true,
      isFromWix: true
    })

    expect(result[1].id).toBe('comm-belgravia')
    expect(result[1].category).toBe('RESIDENTIAL')
    expect(result[1].featured).toBe(false)
    expect(result[1].year).toBe('2025')
    expect(result[1].isFromWix).toBe(true)
  })

  it('returns null for empty, non-array, or draft-only input', () => {
    expect(normalizeSelectedCommissions([])).toBeNull()
    expect(normalizeSelectedCommissions(null)).toBeNull()
    expect(normalizeSelectedCommissions(undefined)).toBeNull()
    expect(
      normalizeSelectedCommissions([
        { _id: 'd1', _publishStatus: 'DRAFT', largeName: 'Draft' }
      ])
    ).toBeNull()
  })

  it('normalizes scope case-insensitively across all 4 categories and parses year with double spaces or missing year fallback', () => {
    const rows = [
      {
        _id: 'r1',
        _publishStatus: 'PUBLISHED',
        _createdDate: '2026-01-01T00:00:00.000Z',
        title: 'Gloucestershire · Architecture  ·  2025',
        largeName: 'Cotswolds Stone Orangery',
        location: 'Gloucestershire',
        smallDescription: 'Dressed Ashlar Pavilion',
        scope: '  ARCHITECTURE ',
        mainImage: 'invalid-uri'
      },
      {
        _id: 'r2',
        _publishStatus: 'PUBLISHED',
        _createdDate: '2026-01-02T00:00:00.000Z',
        title: 'Luberon · Curation',
        largeName: 'Provençal Bastide',
        location: 'Luberon',
        smallDescription: 'Sun-Washed Plaster Salon',
        scope: 'Curation',
        mainImage: ''
      },
      {
        _id: 'r3',
        _publishStatus: 'PUBLISHED',
        _createdDate: '2026-01-03T00:00:00.000Z',
        title: 'Bath · Historic Restoration · 2024',
        largeName: 'Bath Crescent',
        scope: 'historic restoration'
      }
    ]

    const result = normalizeSelectedCommissions(rows)
    expect(result).toHaveLength(3)

    expect(result[0].category).toBe('ARCHITECTURE')
    expect(result[0].year).toBe('2025')
    expect(result[0].image).toBe(DEFAULT_SELECTED_COMMISSIONS[0].image)

    expect(result[1].category).toBe('CURATION')
    expect(result[1].year).toBe('—')
    expect(result[1].image).toBe(DEFAULT_SELECTED_COMMISSIONS[1].image)

    expect(result[2].category).toBe('HISTORIC RESTORATION')
    expect(result[2].year).toBe('2024')
    expect(result[2].image).toBe(DEFAULT_SELECTED_COMMISSIONS[2].image)
  })

  it('validates palette1-palette4 hex strings (3 or 6 digits) and skips invalid or blank values', () => {
    const row = {
      _id: 'p1',
      _publishStatus: 'PUBLISHED',
      title: 'Test · 2026',
      largeName: 'Palette Test',
      scope: 'Curation',
      palette1: '#abc',
      palette1Label: '',
      palette2: 'not-a-hex',
      palette2Label: 'Should Skip',
      palette3: '   ',
      palette4: '#122438',
      palette4Label: 'Atelier Ink'
    }

    const result = normalizeSelectedCommissions([row])
    expect(result[0].palette).toEqual([
      { color: '#abc', label: '#ABC' },
      { color: '#122438', label: 'Atelier Ink' }
    ])
  })

  it('prefers trailing 4-digit year over historical years in title meta before falling back', () => {
    const result = normalizeSelectedCommissions([
      {
        _id: 'hist-1',
        _publishStatus: 'PUBLISHED',
        _createdDate: '2026-01-01T00:00:00.000Z',
        title: '1785 Manor · Historic Restoration · 2026',
        largeName: 'Manoir 1785',
        scope: 'Historic Restoration'
      },
      {
        _id: 'hist-2',
        _publishStatus: 'PUBLISHED',
        _createdDate: '2026-01-02T00:00:00.000Z',
        title: 'Normandy · 2024 · Historic Restoration',
        largeName: 'Normandy Annex',
        scope: 'Historic Restoration'
      }
    ])

    expect(result[0].year).toBe('2026')
    expect(result[1].year).toBe('2024')
  })
})
