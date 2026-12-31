import { createClient, OAuthStrategy } from '@wix/sdk'
import { items } from '@wix/data'

/**
 * Creates a Wix headless client for the primary (new) headless content site.
 * Uses VITE_WIX_CONTENT_CLIENT_ID for CMS collections managed on the new site.
 */
function createContentClient() {
  const clientId = import.meta.env.VITE_WIX_CONTENT_CLIENT_ID

  if (!clientId) {
    throw new Error('VITE_WIX_CONTENT_CLIENT_ID is not configured')
  }

  return createClient({
    modules: { items },
    auth: OAuthStrategy({ clientId }),
  })
}

/**
 * Creates a Wix headless client for the existing Gianna D'Art Wix site.
 * Uses VITE_WIX_GIANNADART_CLIENT_ID — kept strictly separate from the new
 * headless content site so articles and other legacy site content can be
 * pulled independently.
 */
function createGiannaDartClient() {
  const clientId = import.meta.env.VITE_WIX_GIANNADART_CLIENT_ID

  if (!clientId) {
    throw new Error('VITE_WIX_GIANNADART_CLIENT_ID is not configured')
  }

  return createClient({
    modules: { items },
    auth: OAuthStrategy({ clientId }),
  })
}

/**
 * Fetches all items from a named CMS collection on the primary (new) headless Wix site.
 *
 * The collectionId must match the internal ID of the collection in
 * the Wix Content Manager (visible in the dashboard URL or collection settings).
 * It is typically the display name in camelCase with spaces removed,
 * e.g. "About Us" → "AboutUs".
 *
 * @param {string} collectionId - The Wix CMS collection ID
 * @returns {Promise<Object[]>} Array of plain data objects (one per item)
 */
export async function fetchCollection(collectionId) {
  const client = createContentClient()

  try {
    const result = await client.items
      .query(collectionId)
      .find()

    // Fields are returned directly on each item (not nested in .data)
    return result.items
  } catch (error) {
    console.error(`Failed to fetch CMS collection "${collectionId}":`, error)
    throw error
  }
}

/**
 * Fetches all items from a named CMS collection on the existing Gianna D'Art Wix site.
 *
 * @param {string} collectionId - The Wix CMS collection ID on the Gianna D'Art site
 * @returns {Promise<Object[]>} Array of plain data objects (one per item)
 */
export async function fetchGiannaDartCollection(collectionId) {
  const client = createGiannaDartClient()

  try {
    const result = await client.items
      .query(collectionId)
      .find()

    return result.items
  } catch (error) {
    console.error(`Failed to fetch Gianna D'Art CMS collection "${collectionId}":`, error)
    throw error
  }
}

/**
 * Fetches the "About Us" CMS collection from the primary (new) headless Wix site.
 */
export async function fetchAboutUs() {
  return fetchCollection('AboutUs')
}

/**
 * Fetches the "FooterPages" CMS collection from the primary (new) headless Wix site.
 */
export async function fetchFooterPages() {
  return fetchCollection('FooterPages')
}

/**
 * Fetches the "HeaderTile" CMS collection from the primary (new) headless Wix site.
 */
export async function fetchHeaderJewelBox() {
  return fetchCollection('HeaderTile')
}

/**
 * Fetches the "AboutLEcrinMaison" CMS collection from the primary (new) headless Wix site.
 */
export async function fetchAboutLEcrinMaison() {
  return fetchCollection('AboutLEcrinMaison')
}

/**
 * Fetches the "SelectedCommissions" CMS collection from the primary (new) headless Wix site.
 */
export async function fetchSelectedCommissions() {
  return fetchCollection('SelectedCommissions')
}

/**
 * Fetches all published articles from the existing Gianna D'Art Wix site's
 * Blog/Posts collection, paginating through all result pages.
 */
export async function fetchArticles() {
  const client = createGiannaDartClient()

  try {
    // Keep page size <= 50: Wix Blog/Posts omits richContent when limit(100) is requested.
    let result = await client.items
      .query('Blog/Posts')
      .limit(50)
      .find()

    const allItems = [...(result.items || [])]

    while (typeof result.hasNext === 'function' && result.hasNext()) {
      result = await result.next()
      allItems.push(...(result.items || []))
    }

    return allItems
  } catch (error) {
    console.error('Failed to fetch Gianna D\'Art CMS collection "Blog/Posts":', error)
    throw error
  }
}

/**
 * Fetches all article categories from the existing Gianna D'Art Wix site's
 * Blog/Categories collection, paginating through all result pages.
 */
export async function fetchArticleCategories() {
  const client = createGiannaDartClient()

  try {
    let result = await client.items
      .query('Blog/Categories')
      .limit(50)
      .find()

    const allItems = [...(result.items || [])]

    while (typeof result.hasNext === 'function' && result.hasNext()) {
      result = await result.next()
      allItems.push(...(result.items || []))
    }

    return allItems
  } catch (error) {
    console.error('Failed to fetch Gianna D\'Art CMS collection "Blog/Categories":', error)
    throw error
  }
}
