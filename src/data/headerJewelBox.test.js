import { describe, it, expect } from 'vitest'
import { DEFAULT_HEADER_JEWEL_BOX, normalizeHeaderJewelBox } from './headerJewelBox'

const LIVE_WIX_ROW = {
  _id: '6a399fa0-06c6-4331-99c2-dcb1148aa47b',
  _publishStatus: 'PUBLISHED',
  title: 'Top Main Tile',
  description: '“An écrin is a jewel box—a sanctuary for things that endure.”',
  topTileMainImage: "wix:image://v1/77cdd2_a5e027e703df472c96ccfc57e3ba789d~mv2.webp/L'%C3%89crin%20Maison.webp#originWidth=1024&originHeight=1024",
  topTileImage1AltText: 'This is the alt tag text for the top main image',
  image1: 'wix:image://v1/77cdd2_0739fea62be4437d803ea385137d6016~mv2.webp/Interior%20Architecture.webp#originWidth=1024&originHeight=1024',
  image1AltTag: '  01 - Interior Architecture ',
  image1Text: ' Interior Architecture ',
  image1Para: '<p class="font_8">Structural reconfigurations &amp; bespoke joinery.</p>',
  image1ClientProject: ' Belgravia Townhouse ',
  image2: 'wix:image://v1/77cdd2_7b6f16ea1e3f4ea98f49c452ac6cbb78~mv2.webp/Historic%20Restoration.webp#originWidth=1024&originHeight=1024',
  image2AltTag: '02 - Historic Restoration',
  image2Text: 'Historic Restoration',
  image2Para: '<p class="font_8">Sensitive conservation of Georgian &amp; French architecture.</p>',
  image2ClientProject: 'The Manoir Restoration',
  image3: 'wix:image://v1/77cdd2_99aa11bb22cc33dd44ee55ff66778899~mv2.webp/Art%20Curation.webp#originWidth=1024&originHeight=1024',
  image3AltTag: '03 - Art & Object Curation',
  image3Text: 'Art & Object Curation',
  image3Para: '<p class="font_8">Sourcing 18th- &amp; 19th-century antiques &amp; vessels.</p>',
  image3ClientProject: 'Provençal Bastide'
}

describe('normalizeHeaderJewelBox (Issue #5)', () => {
  const WIX_MEDIA_BASE = ['https:', '', 'static.wixstatic.com', 'media'].join('/')

  it('maps hero fields and all 3 dynamic discipline cards with HTML-stripped descriptions', () => {
    const result = normalizeHeaderJewelBox([LIVE_WIX_ROW])

    expect(result).toEqual({
      description: '“An écrin is a jewel box—a sanctuary for things that endure.”',
      heroImage: `${WIX_MEDIA_BASE}/77cdd2_a5e027e703df472c96ccfc57e3ba789d~mv2.webp`,
      heroImageAlt: 'This is the alt tag text for the top main image',
      disciplines: [
        {
          number: '01',
          image: `${WIX_MEDIA_BASE}/77cdd2_0739fea62be4437d803ea385137d6016~mv2.webp`,
          imageAlt: '01 - Interior Architecture',
          title: 'Interior Architecture',
          description: 'Structural reconfigurations & bespoke joinery.',
          clientProject: 'Belgravia Townhouse'
        },
        {
          number: '02',
          image: `${WIX_MEDIA_BASE}/77cdd2_7b6f16ea1e3f4ea98f49c452ac6cbb78~mv2.webp`,
          imageAlt: '02 - Historic Restoration',
          title: 'Historic Restoration',
          description: 'Sensitive conservation of Georgian & French architecture.',
          clientProject: 'The Manoir Restoration'
        },
        {
          number: '03',
          image: `${WIX_MEDIA_BASE}/77cdd2_99aa11bb22cc33dd44ee55ff66778899~mv2.webp`,
          imageAlt: '03 - Art & Object Curation',
          title: 'Art & Object Curation',
          description: 'Sourcing 18th- & 19th-century antiques & vessels.',
          clientProject: 'Provençal Bastide'
        }
      ],
      isFromWix: true
    })
  })

  it('skips DRAFT rows and selects the first PUBLISHED row (or row without _publishStatus)', () => {
    const draftRow = { ...LIVE_WIX_ROW, _id: 'draft-1', _publishStatus: 'DRAFT', description: 'Draft quote' }
    const publishedRow = { ...LIVE_WIX_ROW, _id: 'pub-1', _publishStatus: 'PUBLISHED', description: 'Published quote' }

    const result = normalizeHeaderJewelBox([draftRow, publishedRow])
    expect(result.description).toBe('Published quote')

    const noStatusResult = normalizeHeaderJewelBox([{ description: 'Unversioned row' }])
    expect(noStatusResult.description).toBe('Unversioned row')
  })

  it('returns null when collection is empty, non-array, or contains only non-published rows', () => {
    expect(normalizeHeaderJewelBox([])).toBeNull()
    expect(normalizeHeaderJewelBox(null)).toBeNull()
    expect(normalizeHeaderJewelBox([{ _id: 'draft-only', _publishStatus: 'DRAFT' }])).toBeNull()
  })

  it('falls back field-by-field to DEFAULT_HEADER_JEWEL_BOX when hero or discipline fields are blank, empty HTML, or invalid URIs', () => {
    const sparseRow = {
      _id: 'sparse-1',
      _publishStatus: 'PUBLISHED',
      description: '   ',
      topTileMainImage: 'not-a-valid-uri',
      topTileImage1AltText: '',
      image1: null,
      image1AltTag: '  ',
      image1Text: null,
      image1Para: '<p></p>',
      image1ClientProject: '   ',
      image2: '',
      image2AltTag: undefined,
      image2Text: 'Custom Discipline 2',
      image2Para: '<p>&nbsp;</p>',
      image2ClientProject: 'Custom Residence 2',
      image3: 'invalid-uri',
      image3AltTag: '',
      image3Text: '',
      image3Para: null,
      image3ClientProject: ''
    }

    const result = normalizeHeaderJewelBox([sparseRow])
    expect(result).toEqual({
      description: DEFAULT_HEADER_JEWEL_BOX.description,
      heroImage: DEFAULT_HEADER_JEWEL_BOX.heroImage,
      heroImageAlt: DEFAULT_HEADER_JEWEL_BOX.heroImageAlt,
      disciplines: [
        DEFAULT_HEADER_JEWEL_BOX.disciplines[0],
        {
          ...DEFAULT_HEADER_JEWEL_BOX.disciplines[1],
          title: 'Custom Discipline 2',
          clientProject: 'Custom Residence 2'
        },
        DEFAULT_HEADER_JEWEL_BOX.disciplines[2]
      ],
      isFromWix: true
    })
  })
})
