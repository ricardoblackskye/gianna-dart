import { resolveWixImageUrl, stripHtml } from '../utils/helpers'

export const DEFAULT_HEADER_JEWEL_BOX = {
  description: '“An écrin is a jewel box—a sanctuary for things that endure.”',
  heroImage: '/images/hero-atelier-living.jpg',
  heroImageAlt: 'Sunlit living room interior with white armchairs, gallery wall, indoor greenery, round timber table, and cognac leather sofa',
  disciplines: [
    {
      number: '01',
      image: '/images/mock/discipline-architecture.svg',
      imageAlt: 'Interior architecture study featuring vaulted stone arches',
      title: 'Interior Architecture',
      description: 'Structural reconfigurations, spatial planning, and bespoke architectural joinery crafted to honour the enduring bones of historic buildings.',
      clientProject: 'Belgravia Townhouse'
    },
    {
      number: '02',
      image: '/images/mock/discipline-restoration.svg',
      imageAlt: 'Historic restoration study with carved limestone mantel and panelling',
      title: 'Historic Restoration',
      description: 'Sensitive conservation of Georgian, Victorian, and provincial French architecture using lime plaster, reclaimed stone, and heritage craft.',
      clientProject: 'The Manoir Restoration'
    },
    {
      number: '03',
      image: '/images/mock/discipline-curation.svg',
      imageAlt: 'Art and object curation study with ceramic vessel and linen',
      title: 'Art & Object Curation',
      description: 'Sourcing 18th- and 19th-century antiques, textiles, and sculptural vessels—working closely with L’Écrin Maison’s living archive.',
      clientProject: 'Provençal Bastide'
    }
  ],
  isFromWix: false
}

function cleanText (value, fallback) {
  if (typeof value !== 'string') return fallback
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : fallback
}

function cleanRichText (value, fallback) {
  if (typeof value !== 'string') return fallback
  const cleaned = stripHtml(value)
  return cleaned.length > 0 ? cleaned : fallback
}

function cleanImage (value, fallback) {
  return resolveWixImageUrl(value) || fallback
}

function normalizeDiscipline (row, index, defaultCard) {
  const slot = index + 1
  return {
    number: defaultCard.number,
    image: cleanImage(row[`image${slot}`], defaultCard.image),
    imageAlt: cleanText(row[`image${slot}AltTag`], defaultCard.imageAlt),
    title: cleanText(row[`image${slot}Text`], defaultCard.title),
    description: cleanRichText(row[`image${slot}Para`], defaultCard.description),
    clientProject: cleanText(row[`image${slot}ClientProject`], defaultCard.clientProject)
  }
}

export function normalizeHeaderJewelBox (items) {
  if (!Array.isArray(items) || items.length === 0) return null

  const row = items.find((item) => {
    if (!item || typeof item !== 'object') return false
    const status = typeof item._publishStatus === 'string'
      ? item._publishStatus.trim().toUpperCase()
      : ''
    return !status || status === 'PUBLISHED'
  })

  if (!row) return null

  return {
    description: cleanText(row.description, DEFAULT_HEADER_JEWEL_BOX.description),
    heroImage: cleanImage(row.topTileMainImage, DEFAULT_HEADER_JEWEL_BOX.heroImage),
    heroImageAlt: cleanText(row.topTileImage1AltText, DEFAULT_HEADER_JEWEL_BOX.heroImageAlt),
    disciplines: DEFAULT_HEADER_JEWEL_BOX.disciplines.map((defaultCard, index) =>
      normalizeDiscipline(row, index, defaultCard)
    ),
    isFromWix: true
  }
}
