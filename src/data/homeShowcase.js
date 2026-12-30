export const FLOATING_PROVENANCE_CARD = {
  kicker: 'PROVENANCE & ELEVATION',
  commissionNumber: 'COMMISSION NO. 042',
  image: '/images/mock/elevation-commission-042.svg',
  imageAlt: 'Architectural elevation drawing for Commission No. 042',
  swatches: [
    { label: 'Limewash', color: '#efe9dc', tone: 'light' },
    { label: 'Travertine', color: '#d8d1c4', tone: 'light' },
    { label: 'Aged Oak', color: '#2a332e', tone: 'dark' },
    { label: 'Brass', color: '#b2945b', tone: 'light' }
  ]
}

export const COMMISSION_CATEGORIES = [
  'ALL',
  'RESIDENTIAL',
  'HISTORIC RESTORATION',
  'ARCHITECTURE',
  'CURATION'
]

export const SELECTED_COMMISSIONS = [
  {
    id: 'manoir-restoration',
    category: 'HISTORIC RESTORATION',
    meta: 'NORMANDY · HISTORIC RESTORATION · 2026',
    title: 'The Manoir Restoration',
    subtitle: 'Restoring an 18th-century stone manor with hand-trowelled limewash, reclaimed oak beams, and quiet archival restraint.',
    image: '/images/mock/commission-manoir.svg',
    imageAlt: 'The Manoir Restoration interior salon in Normandy',
    featured: true,
    to: '/contact'
  },
  {
    id: 'belgravia-townhouse',
    category: 'RESIDENTIAL',
    meta: 'LONDON SW1 · RESIDENTIAL · 2025',
    title: 'Belgravia Townhouse',
    subtitle: 'Re-proportioning a Grade II Georgian residence around natural daylight, bespoke joinery, and honed limestone.',
    image: '/images/mock/commission-belgravia.svg',
    imageAlt: 'Belgravia Townhouse drawing room interior study',
    featured: false,
    to: '/contact'
  },
  {
    id: 'cotswolds-stone-orangery',
    category: 'ARCHITECTURE',
    meta: 'GLOUCESTERSHIRE · ARCHITECTURE · 2025',
    title: 'Cotswolds Stone Orangery',
    subtitle: 'A serene garden pavilion of dressed Cotswold ashlar, bronze casements, and warm travertine floors.',
    image: '/images/mock/commission-cotswolds.svg',
    imageAlt: 'Cotswolds Stone Orangery with arched bronze glazing',
    featured: false,
    to: '/contact'
  },
  {
    id: 'provencal-bastide',
    category: 'CURATION',
    meta: 'LUBERON · CURATION · 2024',
    title: 'Provençal Bastide',
    subtitle: 'Curating 18th-century French textiles, stoneware vessels, and patinated timber across sun-washed plaster rooms.',
    image: '/images/mock/commission-bastide.svg',
    imageAlt: 'Provencal Bastide sun-washed plaster salon and vessel',
    featured: false,
    to: '/contact'
  }
]

export const ATELIER_MATERIALS = [
  {
    number: 'Surface 01',
    title: 'Hand-Trowelled Limewash',
    description: 'Breathable mineral pigment layered by hand for soft, chalky depth that shifts with the hour.',
    image: '/images/mock/material-limewash.svg',
    imageAlt: 'Hand-trowelled mineral limewash material study'
  },
  {
    number: 'Surface 02',
    title: 'Honed French Limestone',
    description: 'Fine-grained architectural stone dressed to a velvety matte finish for hearths, thresholds, and plinths.',
    image: '/images/mock/material-limestone.svg',
    imageAlt: 'Honed French limestone architectural slab study'
  },
  {
    number: 'Surface 03',
    title: 'Reclaimed Smoked Oak',
    description: 'Centuries-old European oak boards and hand-planed joinery carrying warm, dark-grained patina.',
    image: '/images/mock/material-smoked-oak.svg',
    imageAlt: 'Reclaimed smoked oak timber grain study'
  },
  {
    number: 'Surface 04',
    title: 'Unlacquered Aged Brass',
    description: 'Living architectural hardware and inlaid profiles milled to darken naturally with touch and air.',
    image: '/images/mock/material-aged-brass.svg',
    imageAlt: 'Unlacquered aged brass metalwork study'
  }
]

export const JOURNAL_STUDIES = {
  featured: {
    meta: 'STUDY 01 · MATERIALITY · AUTUMN 2026',
    title: 'On Light, Limewash & the Quiet Room',
    excerpt: 'Why breathable mineral walls, restrained proportion, and shifting northern daylight remain the quiet foundation of every L’Écrin Studio commission.',
    image: '/images/mock/journal-limewash-room.svg',
    imageAlt: 'Quiet room with mineral limewash walls and tall sunlit window',
    to: '/articles'
  },
  secondary: [
    {
      meta: 'STUDY 02 · RESTORATION',
      title: 'Restoring a Georgian Townhouse Without Erasing Its History',
      excerpt: 'Balancing modern thermal comfort and spatial flow with surviving 18th-century cornices, shutters, and timber.',
      image: '/images/mock/journal-georgian-townhouse.svg',
      imageAlt: 'Restored Georgian townhouse interior elevation',
      to: '/articles'
    },
    {
      meta: 'STUDY 03 · PROVENANCE',
      title: 'Sourcing Provenance: From Auction Room to Sanctuary',
      excerpt: 'Inside our process of pairing rare architectural fragments, aged linen, and tactile vessels with quiet living spaces.',
      image: '/images/mock/journal-sourcing-provenance.svg',
      imageAlt: 'Sourcing provenance archive study with framed sketch and vessel',
      to: '/articles'
    }
  ]
}
