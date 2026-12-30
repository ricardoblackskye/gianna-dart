import { describe, it, expect } from 'vitest'
import {
  generateOrganizationSchema,
  generateWebSiteSchema,
  generateBreadcrumbSchema,
  SITE_NAME,
  SITE_URL
} from './structuredData'

describe('structuredData', () => {
  describe('generateOrganizationSchema', () => {
    it('generates valid Organization schema', () => {
      const schema = generateOrganizationSchema()

      expect(schema['@context']).toBe('https://schema.org')
      expect(schema['@type']).toBe('Organization')
      expect(schema.name).toBe(SITE_NAME)
      expect(schema.url).toBe(SITE_URL)
      expect(schema.description).toBeDefined()
    })
  })

  describe('generateWebSiteSchema', () => {
    it('generates valid WebSite schema', () => {
      const schema = generateWebSiteSchema()

      expect(schema['@context']).toBe('https://schema.org')
      expect(schema['@type']).toBe('WebSite')
      expect(schema.name).toBe(SITE_NAME)
      expect(schema.url).toBe(SITE_URL)
    })

    it('includes SearchAction', () => {
      const schema = generateWebSiteSchema()

      expect(schema.potentialAction['@type']).toBe('SearchAction')
      expect(schema.potentialAction.target).toContain('{search_term_string}')
    })
  })

  describe('generateBreadcrumbSchema', () => {
    it('generates valid BreadcrumbList', () => {
      const items = [
        { name: 'Home', url: '/' },
        { name: 'Articles', url: '/articles' },
        { name: 'Edwardian Furniture' }
      ]

      const schema = generateBreadcrumbSchema(items)

      expect(schema['@context']).toBe('https://schema.org')
      expect(schema['@type']).toBe('BreadcrumbList')
      expect(schema.itemListElement).toHaveLength(3)
      expect(schema.itemListElement[0].position).toBe(1)
      expect(schema.itemListElement[0].name).toBe('Home')
      expect(schema.itemListElement[0].item).toBe(`${SITE_URL}/`)
      expect(schema.itemListElement[2].position).toBe(3)
      expect(schema.itemListElement[2].name).toBe('Edwardian Furniture')
      expect(schema.itemListElement[2].item).toBeUndefined()
    })
  })
})
