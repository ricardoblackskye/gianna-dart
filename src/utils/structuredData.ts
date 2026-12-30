/**
 * Structured data (JSON-LD) generators for SEO
 * See: https://schema.org/Organization, https://schema.org/WebSite
 */

const SITE_NAME = "L'Écrin Maison"
const SITE_URL = 'https://www.lecrinmaison.co.uk'

export { SITE_NAME, SITE_URL }

interface BreadcrumbItem {
  name: string
  url?: string
}

interface JsonLdObject {
  '@context': string
  '@type': string
  [key: string]: unknown
}

interface OrganizationSchema extends JsonLdObject {
  '@type': 'Organization'
  name: string
  url: string
  description: string
}

interface WebSiteSchema extends JsonLdObject {
  '@type': 'WebSite'
  name: string
  url: string
  potentialAction: {
    '@type': 'SearchAction'
    target: string
    'query-input': string
  }
}

interface BreadcrumbListSchema extends JsonLdObject {
  '@type': 'BreadcrumbList'
  itemListElement: Array<{
    '@type': 'ListItem'
    position: number
    name: string
    item?: string
  }>
}

/**
 * Generates Organization structured data for the site
 */
export function generateOrganizationSchema(): OrganizationSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    description: "Curated 18th & 19th century antiques, tableware, and rare objects of sanctuary from L'Écrin Maison."
  }
}

/**
 * Generates WebSite structured data with search action
 */
export function generateWebSiteSchema(): WebSiteSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/?search={search_term_string}`,
      'query-input': 'required name=search_term_string'
    }
  }
}

/**
 * Generates BreadcrumbList structured data
 */
export function generateBreadcrumbSchema(items: BreadcrumbItem[]): BreadcrumbListSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url ? `${SITE_URL}${item.url}` : undefined
    }))
  }
}
