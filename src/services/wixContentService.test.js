import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  fetchCollection,
  fetchGiannaDartCollection,
  fetchAboutUs,
  fetchAboutLEcrinMaison,
  fetchFooterPages,
  fetchHeaderJewelBox,
  fetchSelectedCommissions,
  fetchArticles,
  fetchArticleCategories,
} from '../services/wixContentService'

// Mock the @wix/sdk and @wix/data modules
vi.mock('@wix/sdk', () => ({
  createClient: vi.fn(),
  OAuthStrategy: vi.fn((config) => ({ type: 'oauth', ...config })),
}))

vi.mock('@wix/data', () => ({
  items: { query: vi.fn() },
}))

import { createClient, OAuthStrategy } from '@wix/sdk'

const mockItems = [
  { _id: '1', ownerName: 'Jane Doe', ownerBio: '<p>We love antiques.</p>' },
  { _id: '2', ownerName: 'John Smith', ownerBio: '<p>Meet the team.</p>' },
]

function makeFakeClient(resolvedItems) {
  return {
    items: {
      query: vi.fn().mockReturnValue({
        find: vi.fn().mockResolvedValue({ items: resolvedItems }),
      }),
    },
  }
}

describe('wixContentService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('VITE_WIX_CONTENT_CLIENT_ID', 'new-headless-site-client-id')
    vi.stubEnv('VITE_WIX_GIANNADART_CLIENT_ID', 'giannadart-existing-site-client-id')
  })

  describe('Primary (new) headless Wix site — VITE_WIX_CONTENT_CLIENT_ID', () => {
    it('fetchCollection uses VITE_WIX_CONTENT_CLIENT_ID and returns items', async () => {
      const fakeClient = makeFakeClient(mockItems)
      createClient.mockReturnValue(fakeClient)

      const result = await fetchCollection('AboutUs')

      expect(OAuthStrategy).toHaveBeenCalledWith({ clientId: 'new-headless-site-client-id' })
      expect(fakeClient.items.query).toHaveBeenCalledWith('AboutUs')
      expect(result).toEqual(mockItems)
    })

    it('returns empty array when collection has no items', async () => {
      const fakeClient = makeFakeClient([])
      createClient.mockReturnValue(fakeClient)

      const result = await fetchCollection('EmptyCollection')

      expect(result).toEqual([])
    })

    it('throws and logs error when the API call fails', async () => {
      const fakeClient = {
        items: {
          query: vi.fn().mockReturnValue({
            find: vi.fn().mockRejectedValue(new Error('Network error')),
          }),
        },
      }
      createClient.mockReturnValue(fakeClient)
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

      await expect(fetchCollection('AboutUs')).rejects.toThrow('Network error')
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('"AboutUs"'),
        expect.any(Error)
      )

      consoleSpy.mockRestore()
    })

    it('throws when VITE_WIX_CONTENT_CLIENT_ID is not set', async () => {
      vi.stubEnv('VITE_WIX_CONTENT_CLIENT_ID', '')

      await expect(fetchCollection('AboutUs')).rejects.toThrow(
        'VITE_WIX_CONTENT_CLIENT_ID is not configured'
      )
    })

    it('fetchAboutUs queries AboutUs on the primary headless site', async () => {
      const fakeClient = makeFakeClient(mockItems)
      createClient.mockReturnValue(fakeClient)

      const result = await fetchAboutUs()

      expect(OAuthStrategy).toHaveBeenCalledWith({ clientId: 'new-headless-site-client-id' })
      expect(fakeClient.items.query).toHaveBeenCalledWith('AboutUs')
      expect(result).toEqual(mockItems)
    })

    it('fetchFooterPages queries FooterPages on the primary headless site', async () => {
      const footerMock = [
        { _id: 'fp-1', _publishStatus: 'PUBLISHED', title: 'Privacy', content: '<p>Privacy</p>' },
      ]
      const fakeClient = makeFakeClient(footerMock)
      createClient.mockReturnValue(fakeClient)

      const result = await fetchFooterPages()

      expect(OAuthStrategy).toHaveBeenCalledWith({ clientId: 'new-headless-site-client-id' })
      expect(fakeClient.items.query).toHaveBeenCalledWith('FooterPages')
      expect(result).toEqual(footerMock)
    })

    it('fetchHeaderJewelBox queries HeaderTile on the primary headless site', async () => {
      const headerMock = [
        { _id: 'hj-1', _publishStatus: 'PUBLISHED', description: '“An écrin is a jewel box.”' },
      ]
      const fakeClient = makeFakeClient(headerMock)
      createClient.mockReturnValue(fakeClient)

      const result = await fetchHeaderJewelBox()

      expect(OAuthStrategy).toHaveBeenCalledWith({ clientId: 'new-headless-site-client-id' })
      expect(fakeClient.items.query).toHaveBeenCalledWith('HeaderTile')
      expect(result).toEqual(headerMock)
    })

    it('fetchAboutLEcrinMaison queries AboutLEcrinMaison on the primary headless site', async () => {
      const companyMock = [
        {
          _id: 'al-1',
          _publishStatus: 'PUBLISHED',
          title: "About L'Écrin Maison",
          description: 'Who are we?',
          aboutDetails: '<p>Rich company details</p>',
        },
      ]
      const fakeClient = makeFakeClient(companyMock)
      createClient.mockReturnValue(fakeClient)

      const result = await fetchAboutLEcrinMaison()

      expect(OAuthStrategy).toHaveBeenCalledWith({ clientId: 'new-headless-site-client-id' })
      expect(fakeClient.items.query).toHaveBeenCalledWith('AboutLEcrinMaison')
      expect(result).toEqual(companyMock)
    })

    it('fetchSelectedCommissions queries SelectedCommissions on the primary headless site', async () => {
      const commissionsMock = [
        {
          _id: 'sc-1',
          _publishStatus: 'PUBLISHED',
          title: 'NORMANDY · HISTORIC RESTORATION · 2026',
          largeName: 'The Manoir Restoration',
          location: 'Normandy',
          scope: 'Historic Restoration'
        },
      ]
      const fakeClient = makeFakeClient(commissionsMock)
      createClient.mockReturnValue(fakeClient)

      const result = await fetchSelectedCommissions()

      expect(OAuthStrategy).toHaveBeenCalledWith({ clientId: 'new-headless-site-client-id' })
      expect(fakeClient.items.query).toHaveBeenCalledWith('SelectedCommissions')
      expect(result).toEqual(commissionsMock)
    })
  })

  describe("Existing Gianna D'Art Wix site — VITE_WIX_GIANNADART_CLIENT_ID", () => {
    it('fetchGiannaDartCollection uses VITE_WIX_GIANNADART_CLIENT_ID (not VITE_WIX_CONTENT_CLIENT_ID)', async () => {
      const legacyItems = [{ _id: 'gd-1', title: 'Design Guide' }]
      const fakeClient = makeFakeClient(legacyItems)
      createClient.mockReturnValue(fakeClient)

      const result = await fetchGiannaDartCollection('DesignGuides')

      expect(OAuthStrategy).toHaveBeenCalledWith({ clientId: 'giannadart-existing-site-client-id' })
      expect(OAuthStrategy).not.toHaveBeenCalledWith({ clientId: 'new-headless-site-client-id' })
      expect(fakeClient.items.query).toHaveBeenCalledWith('DesignGuides')
      expect(result).toEqual(legacyItems)
    })

    it('throws when VITE_WIX_GIANNADART_CLIENT_ID is not set', async () => {
      vi.stubEnv('VITE_WIX_GIANNADART_CLIENT_ID', '')

      await expect(fetchGiannaDartCollection('DesignGuides')).rejects.toThrow(
        'VITE_WIX_GIANNADART_CLIENT_ID is not configured'
      )
      await expect(fetchArticles()).rejects.toThrow(
        'VITE_WIX_GIANNADART_CLIENT_ID is not configured'
      )
      await expect(fetchArticleCategories()).rejects.toThrow(
        'VITE_WIX_GIANNADART_CLIENT_ID is not configured'
      )
    })

    it('throws and logs error when fetchGiannaDartCollection fails', async () => {
      const fakeClient = {
        items: {
          query: vi.fn().mockReturnValue({
            find: vi.fn().mockRejectedValue(new Error('Legacy site timeout')),
          }),
        },
      }
      createClient.mockReturnValue(fakeClient)
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

      await expect(fetchGiannaDartCollection('DesignGuides')).rejects.toThrow('Legacy site timeout')
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('"DesignGuides"'),
        expect.any(Error)
      )

      consoleSpy.mockRestore()
    })

    it('fetchArticles queries Blog/Posts with limit(50) via Gianna D\'Art client and paginates', async () => {
      const page2 = {
        items: [{ _id: 'post-2', title: 'Second Article' }],
        hasNext: () => false,
      }
      const page1 = {
        items: [{ _id: 'post-1', title: 'First Article' }],
        hasNext: () => true,
        next: vi.fn().mockResolvedValue(page2),
      }
      const limitMock = vi.fn().mockReturnValue({ find: vi.fn().mockResolvedValue(page1) })
      const fakeClient = {
        items: {
          query: vi.fn().mockReturnValue({ limit: limitMock }),
        },
      }
      createClient.mockReturnValue(fakeClient)

      const result = await fetchArticles()

      expect(OAuthStrategy).toHaveBeenCalledWith({ clientId: 'giannadart-existing-site-client-id' })
      expect(fakeClient.items.query).toHaveBeenCalledWith('Blog/Posts')
      expect(limitMock).toHaveBeenCalledWith(50)
      expect(result).toEqual([
        { _id: 'post-1', title: 'First Article' },
        { _id: 'post-2', title: 'Second Article' },
      ])
    })

    it('fetchArticles throws and logs error when query fails', async () => {
      const fakeClient = {
        items: {
          query: vi.fn().mockReturnValue({
            limit: vi.fn().mockReturnValue({
              find: vi.fn().mockRejectedValue(new Error('Blog API error')),
            }),
          }),
        },
      }
      createClient.mockReturnValue(fakeClient)
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

      await expect(fetchArticles()).rejects.toThrow('Blog API error')
      expect(consoleSpy).toHaveBeenCalled()

      consoleSpy.mockRestore()
    })

    it('fetchArticleCategories queries Blog/Categories via Gianna D\'Art client and paginates', async () => {
      const page2 = {
        items: [{ _id: 'cat-2', label: 'Interiors', slug: 'interiors' }],
        hasNext: () => false,
      }
      const page1 = {
        items: [{ _id: 'cat-1', label: 'Design Guides', slug: 'design-guides' }],
        hasNext: () => true,
        next: vi.fn().mockResolvedValue(page2),
      }
      const limitMock = vi.fn().mockReturnValue({ find: vi.fn().mockResolvedValue(page1) })
      const fakeClient = {
        items: {
          query: vi.fn().mockReturnValue({ limit: limitMock }),
        },
      }
      createClient.mockReturnValue(fakeClient)

      const result = await fetchArticleCategories()

      expect(OAuthStrategy).toHaveBeenCalledWith({ clientId: 'giannadart-existing-site-client-id' })
      expect(fakeClient.items.query).toHaveBeenCalledWith('Blog/Categories')
      expect(limitMock).toHaveBeenCalledWith(50)
      expect(result).toEqual([
        { _id: 'cat-1', label: 'Design Guides', slug: 'design-guides' },
        { _id: 'cat-2', label: 'Interiors', slug: 'interiors' },
      ])
    })

    it('fetchArticleCategories throws and logs error when query fails', async () => {
      const fakeClient = {
        items: {
          query: vi.fn().mockReturnValue({
            limit: vi.fn().mockReturnValue({
              find: vi.fn().mockRejectedValue(new Error('Categories API error')),
            }),
          }),
        },
      }
      createClient.mockReturnValue(fakeClient)
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

      await expect(fetchArticleCategories()).rejects.toThrow('Categories API error')
      expect(consoleSpy).toHaveBeenCalled()

      consoleSpy.mockRestore()
    })
  })
})
