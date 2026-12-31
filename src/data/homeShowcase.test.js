import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  FLOATING_PROVENANCE_CARD,
  COMMISSION_CATEGORIES,
  SELECTED_COMMISSIONS,
  ATELIER_MATERIALS,
  JOURNAL_STUDIES
} from './homeShowcase'

const MOCK_DIR = resolve(process.cwd(), 'public', 'images', 'mock')

const REQUIRED_MOCK_SVGS = [
  'elevation-commission-042.svg',
  'discipline-architecture.svg',
  'discipline-restoration.svg',
  'discipline-curation.svg',
  'commission-manoir.svg',
  'commission-belgravia.svg',
  'commission-cotswolds.svg',
  'commission-bastide.svg',
  'material-limewash.svg',
  'material-limestone.svg',
  'material-smoked-oak.svg',
  'material-aged-brass.svg',
  'journal-limewash-room.svg',
  'journal-georgian-townhouse.svg',
  'journal-sourcing-provenance.svg'
]

const BRAND_PALETTE_HEXES = new Set([
  '#122438',
  '#2a332e',
  '#b2945b',
  '#977942',
  '#cbb17e',
  '#7a5c1d',
  '#efe9dc',
  '#f6f2e7',
  '#d8d1c4',
  '#bfb6a6',
  '#1c1e1f',
  '#4a4f4c'
])

describe('homeShowcase static data and mock SVG assets', () => {
  it('provides all 15 valid, on-palette local SVG mockup assets without external image references', () => {
    for (const fileName of REQUIRED_MOCK_SVGS) {
      const filePath = resolve(MOCK_DIR, fileName)
      expect(existsSync(filePath), `Missing SVG asset: ${fileName}`).toBe(true)

      const content = readFileSync(filePath, 'utf8')
      expect(content).toMatch(/^<svg\s[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/)
      expect(content).toContain('</svg>')
      expect(content).not.toMatch(/<image\b/i)

      const withoutXmlns = content.replace('http://www.w3.org/2000/svg', '')
      expect(withoutXmlns).not.toMatch(/https?:\/\//i)

      const hexMatches = content.match(/#[0-9a-fA-F]{6}\b/g) || []
      expect(hexMatches.length).toBeGreaterThan(0)
      for (const hex of hexMatches) {
        expect(
          BRAND_PALETTE_HEXES.has(hex.toLowerCase()),
          `${fileName} uses non-palette hex ${hex}`
        ).toBe(true)
      }
    }
  })

  it('defines FLOATING_PROVENANCE_CARD with elevation image and 4 swatches', () => {
    expect(FLOATING_PROVENANCE_CARD.kicker).toBe('PROVENANCE & ELEVATION')
    expect(FLOATING_PROVENANCE_CARD.commissionNumber).toBe('COMMISSION NO. 042')
    expect(FLOATING_PROVENANCE_CARD.image).toBe('/images/mock/elevation-commission-042.svg')
    expect(FLOATING_PROVENANCE_CARD.imageAlt).toBeTruthy()
    expect(FLOATING_PROVENANCE_CARD.swatches.map((s) => s.label)).toEqual([
      'Limewash',
      'Travertine',
      'Aged Oak',
      'Brass'
    ])
  })

  it('defines COMMISSION_CATEGORIES and 4 SELECTED_COMMISSIONS with valid categories and mock SVGs', () => {
    expect(COMMISSION_CATEGORIES).toEqual([
      'ALL',
      'RESIDENTIAL',
      'HISTORIC RESTORATION',
      'ARCHITECTURE',
      'CURATION'
    ])

    expect(SELECTED_COMMISSIONS).toHaveLength(4)
    expect(SELECTED_COMMISSIONS.map((item) => item.title)).toEqual([
      'The Manoir Restoration',
      'Belgravia Townhouse',
      'Cotswolds Stone Orangery',
      'Provençal Bastide'
    ])

    for (const project of SELECTED_COMMISSIONS) {
      expect(COMMISSION_CATEGORIES).toContain(project.category)
      expect(project.category).not.toBe('ALL')
      expect(project.image).toMatch(/^\/images\/mock\/commission-[a-z-]+\.svg$/)
      expect(project.imageAlt).toBeTruthy()
    }
  })

  it('defines 4 ATELIER_MATERIALS surfaces (Surface 01–04)', () => {
    expect(ATELIER_MATERIALS).toHaveLength(4)
    expect(ATELIER_MATERIALS.map((m) => m.number)).toEqual([
      'Surface 01',
      'Surface 02',
      'Surface 03',
      'Surface 04'
    ])
    expect(ATELIER_MATERIALS.map((m) => m.title)).toEqual([
      'Hand-Trowelled Limewash',
      'Honed French Limestone',
      'Reclaimed Smoked Oak',
      'Unlacquered Aged Brass'
    ])
    for (const surface of ATELIER_MATERIALS) {
      expect(surface.image).toMatch(/^\/images\/mock\/material-[a-z-]+\.svg$/)
      expect(surface.imageAlt).toBeTruthy()
      expect(surface.description).toBeTruthy()
    }
  })

  it('defines JOURNAL_STUDIES with 1 featured study and 2 secondary studies linking to /articles', () => {
    expect(JOURNAL_STUDIES.featured.title).toBe('On Light, Limewash & the Quiet Room')
    expect(JOURNAL_STUDIES.featured.to).toBe('/articles')
    expect(JOURNAL_STUDIES.featured.image).toBe('/images/mock/journal-limewash-room.svg')

    expect(JOURNAL_STUDIES.secondary).toHaveLength(2)
    expect(JOURNAL_STUDIES.secondary.map((s) => s.title)).toEqual([
      'Restoring a Georgian Townhouse Without Erasing Its History',
      'Sourcing Provenance: From Auction Room to Sanctuary'
    ])
    for (const study of JOURNAL_STUDIES.secondary) {
      expect(study.to).toBe('/articles')
      expect(study.image).toMatch(/^\/images\/mock\/journal-[a-z-]+\.svg$/)
      expect(study.imageAlt).toBeTruthy()
    }
  })
})
