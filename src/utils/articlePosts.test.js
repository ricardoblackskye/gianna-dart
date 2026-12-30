import { describe, it, expect } from 'vitest'
import {
  normalizeArticlePosts,
  findArticlePostBySlug,
  formatArticleDate,
  richContentContainsImage,
  filterArticlePostsByCategory
} from './articlePosts'

const WIX_MEDIA_BASE = ['https:', '', 'static.wixstatic.com', 'media'].join('/')

describe('articlePosts utilities', () => {
  it('sorts articles newest-first by publishedDate and normalizes Wix fields', () => {
    const rawPosts = [
      {
        _id: 'old-1',
        title: 'Older Article',
        slug: 'older-article',
        publishedDate: '2026-11-01T10:00:00.000Z',
        excerpt: 'Older excerpt',
        plainContent: 'Older body',
        timeToRead: 3
      },
      {
        _id: 'new-1',
        uuid: 'b1276297-8522-448b-a06e-d3e83b5574cb',
        title: "L'Écrin Maison",
        slug: 'l-écrin-maison',
        publishedDate: '2026-12-28T15:47:23.160Z',
        coverImage: 'wix:image://v1/77cdd2_4c621d09b82846eba2330ff31cfa6cb7~mv2.jpeg/img.jpeg#originWidth=2048&originHeight=2048',
        coverImageDisplayed: true,
        excerpt: 'This is my first Article',
        plainContent: 'This is my first Article',
        richContent: { nodes: [{ type: 'PARAGRAPH', nodes: [] }] },
        timeToRead: 1
      }
    ]

    const posts = normalizeArticlePosts(rawPosts)
    expect(posts).toHaveLength(2)
    expect(posts[0]).toEqual({
      id: 'new-1',
      title: "L'Écrin Maison",
      slug: 'l-écrin-maison',
      publishedDate: '2026-12-28T15:47:23.160Z',
      coverImage: `${WIX_MEDIA_BASE}/77cdd2_4c621d09b82846eba2330ff31cfa6cb7~mv2.jpeg`,
      coverImageDisplayed: true,
      excerpt: 'This is my first Article',
      plainContent: 'This is my first Article',
      richContent: { nodes: [{ type: 'PARAGRAPH', nodes: [] }] },
      timeToRead: 1,
      categories: []
    })
    expect(posts[1].id).toBe('old-1')
  })

  it('finds articles by decoded or encoded non-ASCII slug and handles malformed encodings', () => {
    const posts = normalizeArticlePosts([
      { _id: '1', title: "L'Écrin Maison", slug: 'l-écrin-maison', publishedDate: '2026-12-28T15:47:23.160Z' }
    ])

    expect(findArticlePostBySlug(posts, 'l-écrin-maison')?.id).toBe('1')
    expect(findArticlePostBySlug(posts, encodeURIComponent('l-écrin-maison'))?.id).toBe('1')
    expect(findArticlePostBySlug(posts, '%E0%A4%A')).toBeNull()
    expect(findArticlePostBySlug(posts, 'missing-slug')).toBeNull()
    expect(findArticlePostBySlug([], 'l-écrin-maison')).toBeNull()
  })

  it('formats valid ISO dates and returns empty string for invalid dates', () => {
    expect(formatArticleDate('2026-12-28T15:47:23.160Z')).toMatch(/28 December 2026/)
    expect(formatArticleDate('not-a-date')).toBe('')
    expect(formatArticleDate(null)).toBe('')
  })

  it('returns empty array for invalid input and ignores non-object items', () => {
    expect(normalizeArticlePosts(null)).toEqual([])
    expect(normalizeArticlePosts([])).toEqual([])
    expect(normalizeArticlePosts([null, { _id: 'a', publishedDate: 'invalid' }])).toHaveLength(1)
  })

  it('detects when coverImage already appears as an inline IMAGE node in richContent', () => {
    const coverUrl = `${WIX_MEDIA_BASE}/77cdd2_4c621d09b82846eba2330ff31cfa6cb7~mv2.jpeg`
    const richContent = {
      nodes: [
        {
          type: 'PARAGRAPH',
          nodes: [
            {
              type: 'IMAGE',
              id: 'img-1',
              imageData: {
                image: { src: { id: '77cdd2_4c621d09b82846eba2330ff31cfa6cb7~mv2.jpeg' } }
              }
            }
          ]
        }
      ]
    }

    expect(richContentContainsImage(richContent, coverUrl)).toBe(true)
    expect(richContentContainsImage(richContent, 'wix:image://v1/77cdd2_4c621d09b82846eba2330ff31cfa6cb7~mv2.jpeg/img.jpeg')).toBe(true)
    expect(richContentContainsImage(richContent, `${WIX_MEDIA_BASE}/other-image.webp`)).toBe(false)
    expect(richContentContainsImage(richContent, '   ')).toBe(false)
    expect(richContentContainsImage(null, coverUrl)).toBe(false)
  })

  it('resolves category IDs from Blog/Categories and filters articles by category slug', () => {
    const rawCategories = [
      null,
      { _id: '', label: 'Missing ID' },
      { _id: 'cat-home', label: 'Homeware', slug: 'homeware' },
      { _id: 'cat-tex', label: 'Textiles' }
    ]
    const rawPosts = [
      { _id: '1', title: 'Post A', publishedDate: '2026-12-28T10:00:00.000Z', categories: ['cat-home', 'unknown-id'] },
      { _id: '2', title: 'Post B', publishedDate: '2026-12-27T10:00:00.000Z', categories: ['cat-tex'] },
      { _id: '3', title: 'Post C', publishedDate: '2026-12-26T10:00:00.000Z', categories: [] }
    ]

    const posts = normalizeArticlePosts(rawPosts, rawCategories)
    expect(posts[0].categories).toEqual([{ id: 'cat-home', label: 'Homeware', slug: 'homeware' }])
    expect(posts[1].categories).toEqual([{ id: 'cat-tex', label: 'Textiles', slug: 'textiles' }])
    expect(posts[2].categories).toEqual([])

    expect(filterArticlePostsByCategory(posts, 'homeware').map((p) => p.id)).toEqual(['1'])
    expect(filterArticlePostsByCategory(posts, 'textiles').map((p) => p.id)).toEqual(['2'])
    expect(filterArticlePostsByCategory(posts, '').map((p) => p.id)).toEqual(['1', '2', '3'])
    expect(filterArticlePostsByCategory(null, 'homeware')).toEqual([])
  })
})
