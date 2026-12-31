export { DEFAULT_SELECTED_COMMISSIONS as SELECTED_COMMISSIONS } from './selectedCommissions'

export const COMMISSION_CATEGORIES = [
  'ALL',
  'RESIDENTIAL',
  'HISTORIC RESTORATION',
  'ARCHITECTURE',
  'CURATION'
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
