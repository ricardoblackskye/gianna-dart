import { generateSlug, resolveWixImageUrl, stripHtml } from '../utils/helpers'

const HEX_COLOR_PATTERN = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i

const SCOPE_TO_CATEGORY = {
  residential: 'RESIDENTIAL',
  'historic restoration': 'HISTORIC RESTORATION',
  'historical restoration': 'HISTORIC RESTORATION',
  architecture: 'ARCHITECTURE',
  curation: 'CURATION'
}

export const DEFAULT_SELECTED_COMMISSIONS = [
  {
    id: 'manoir-restoration',
    category: 'HISTORIC RESTORATION',
    meta: 'NORMANDY · HISTORIC RESTORATION · 2026',
    title: 'The Manoir Restoration',
    location: 'Normandy',
    year: '2026',
    area: '480 sq m',
    scope: 'Historic Restoration',
    smallDescription: '18th-Century Stone Manor',
    subtitle: 'Restoring an 18th-century stone manor with hand-trowelled limewash, reclaimed oak beams, and quiet archival restraint.',
    fullDescription: 'A comprehensive conservation of an 18th-century Normandy stone manor, layering hand-trowelled mineral limewash, reclaimed European oak beams, and dressed limestone hearths with quiet archival restraint.',
    image: '/images/mock/commission-manoir.svg',
    imageAlt: 'The Manoir Restoration interior salon in Normandy',
    palette: [
      { color: '#efe9dc', label: 'Limewash' },
      { color: '#d8d1c4', label: 'French Limestone' },
      { color: '#2a332e', label: 'Smoked Oak' },
      { color: '#b2945b', label: 'Aged Brass' }
    ],
    featured: true,
    to: '/contact',
    isFromWix: false
  },
  {
    id: 'belgravia-townhouse',
    category: 'RESIDENTIAL',
    meta: 'LONDON SW1 · RESIDENTIAL · 2025',
    title: 'Belgravia Townhouse',
    location: 'London SW1',
    year: '2025',
    area: '360 sq m',
    scope: 'Residential',
    smallDescription: 'Grade II Georgian Residence',
    subtitle: 'Re-proportioning a Grade II Georgian residence around natural daylight, bespoke joinery, and honed limestone.',
    fullDescription: 'Sensitive spatial re-proportioning of a Grade II listed Belgravia townhouse, pairing bespoke oak joinery and honed Portland limestone with soft chalk-toned mineral plaster.',
    image: '/images/mock/commission-belgravia.svg',
    imageAlt: 'Belgravia Townhouse drawing room interior study',
    palette: [
      { color: '#f6f2e7', label: 'Chalk Plaster' },
      { color: '#d8d1c4', label: 'Portland Stone' },
      { color: '#122438', label: 'Atelier Ink' },
      { color: '#977942', label: 'Patina Bronze' }
    ],
    featured: false,
    to: '/contact',
    isFromWix: false
  },
  {
    id: 'cotswolds-stone-orangery',
    category: 'ARCHITECTURE',
    meta: 'GLOUCESTERSHIRE · ARCHITECTURE · 2025',
    title: 'Cotswolds Stone Orangery',
    location: 'Gloucestershire',
    year: '2025',
    area: '210 sq m',
    scope: 'Architecture',
    smallDescription: 'Dressed Ashlar Pavilion',
    subtitle: 'A serene garden pavilion of dressed Cotswold ashlar, bronze casements, and warm travertine floors.',
    fullDescription: 'An architectural garden pavilion built in locally quarried Cotswold ashlar with slender unlacquered bronze casements and honed travertine stone slabs opening onto walled herb beds.',
    image: '/images/mock/commission-cotswolds.svg',
    imageAlt: 'Cotswolds Stone Orangery with arched bronze glazing',
    palette: [
      { color: '#d8d1c4', label: 'Cotswold Ashlar' },
      { color: '#efe9dc', label: 'Travertine' },
      { color: '#4a4f4c', label: 'Weathered Bronze' },
      { color: '#cbb17e', label: 'Warm Oak' }
    ],
    featured: false,
    to: '/contact',
    isFromWix: false
  },
  {
    id: 'provencal-bastide',
    category: 'CURATION',
    meta: 'LUBERON · CURATION · 2024',
    title: 'Provençal Bastide',
    location: 'Luberon',
    year: '2024',
    area: '390 sq m',
    scope: 'Curation',
    smallDescription: 'Sun-Washed Plaster Salon',
    subtitle: 'Curating 18th-century French textiles, stoneware vessels, and patinated timber across sun-washed plaster rooms.',
    fullDescription: 'Object curation and interior styling for a 17th-century Luberon bastide, uniting antique Belgian linen, hand-thrown stoneware vessels, and sun-bleached walnut furniture.',
    image: '/images/mock/commission-bastide.svg',
    imageAlt: 'Provençal Bastide sun-washed plaster salon and vessel',
    palette: [
      { color: '#f6f2e7', label: 'Sun Plaster' },
      { color: '#bfb6a6', label: 'Raw Linen' },
      { color: '#7a5c1d', label: 'Walnut' },
      { color: '#b2945b', label: 'Gilt Brass' }
    ],
    featured: false,
    to: '/contact',
    isFromWix: false
  }
]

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

function isPublishedRow (item) {
  if (!item || typeof item !== 'object') return false
  const status = typeof item._publishStatus === 'string'
    ? item._publishStatus.trim().toUpperCase()
    : ''
  return !status || status === 'PUBLISHED'
}

function parseCreatedDateMs (createdDate) {
  if (typeof createdDate === 'string') {
    const ms = Date.parse(createdDate)
    return Number.isNaN(ms) ? Number.POSITIVE_INFINITY : ms
  }
  if (createdDate && typeof createdDate === 'object' && typeof createdDate.$date === 'string') {
    const ms = Date.parse(createdDate.$date)
    return Number.isNaN(ms) ? Number.POSITIVE_INFINITY : ms
  }
  return Number.POSITIVE_INFINITY
}

function parseYearFromMeta (meta) {
  if (typeof meta !== 'string') return '—'
  const trailingMatch = /(\d{4})\s*$/.exec(meta)
  if (trailingMatch) return trailingMatch[1]
  const match = /\b(\d{4})\b/.exec(meta)
  return match ? match[1] : '—'
}

function normalizeScopeCategory (scope, fallback) {
  if (typeof scope !== 'string') return fallback
  const normalized = scope.trim().toLowerCase()
  return SCOPE_TO_CATEGORY[normalized] || fallback
}

function normalizeSubtitle (row, fallback) {
  const location = cleanText(row.location, '')
  const smallDescription = cleanText(row.smallDescription, '')
  if (location && smallDescription) return `${location} — ${smallDescription}`
  if (location) return location
  if (smallDescription) return smallDescription
  return fallback
}

function normalizePalette (row) {
  const swatches = []
  for (let slot = 1; slot <= 4; slot += 1) {
    const rawColor = row[`palette${slot}`]
    if (typeof rawColor !== 'string') continue
    const color = rawColor.trim()
    if (!HEX_COLOR_PATTERN.test(color)) continue
    const label = cleanText(row[`palette${slot}Label`], color.toUpperCase())
    swatches.push({ color, label })
  }
  return swatches
}

export function normalizeSelectedCommissions (items) {
  if (!Array.isArray(items) || items.length === 0) return null

  const published = items
    .filter(isPublishedRow)
    .map((item, originalIndex) => ({
      item,
      originalIndex,
      createdMs: parseCreatedDateMs(item._createdDate)
    }))

  if (published.length === 0) return null

  published.sort((a, b) => a.createdMs - b.createdMs || a.originalIndex - b.originalIndex)

  return published.map(({ item: row }, index) => {
    const defaultItem = DEFAULT_SELECTED_COMMISSIONS[index % DEFAULT_SELECTED_COMMISSIONS.length]
    const title = cleanText(row.largeName, defaultItem.title)
    const location = cleanText(row.location, defaultItem.location)
    const scope = cleanText(row.scope, defaultItem.scope)
    const resolvedImage = resolveWixImageUrl(row.mainImage)
    const id = cleanText(row._id, '') || generateSlug(title) || defaultItem.id

    return {
      id,
      category: normalizeScopeCategory(scope, defaultItem.category),
      meta: cleanText(row.title, defaultItem.meta),
      title,
      location,
      year: parseYearFromMeta(row.title),
      area: cleanText(row.area, defaultItem.area),
      scope,
      smallDescription: cleanText(row.smallDescription, defaultItem.smallDescription),
      subtitle: normalizeSubtitle(row, defaultItem.subtitle),
      fullDescription: cleanRichText(row.fullDescription, defaultItem.fullDescription),
      image: resolvedImage || defaultItem.image,
      imageAlt: cleanText(
        row.mainImageAlt || row.mainImageAltTag || row.imageAlt,
        resolvedImage ? `${title} — ${location}` : defaultItem.imageAlt
      ),
      palette: normalizePalette(row),
      featured: index === 0,
      isFromWix: true
    }
  })
}
