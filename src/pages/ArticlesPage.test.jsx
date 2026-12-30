import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import * as wixContentHook from '../hooks/useWixContent'
import ArticlesPage from './ArticlesPage'
import ArticleDetailPage from './ArticleDetailPage'

function makeRawPost(index, overrides = {}) {
  const day = String(28 - index).padStart(2, '0')
  return {
    _id: `post-${index}`,
    title: `Article Entry ${index}`,
    slug: `article-entry-${index}`,
    publishedDate: `2026-12-${day}T12:00:00.000Z`,
    coverImage: 'wix:image://v1/77cdd2_4c621d09b82846eba2330ff31cfa6cb7~mv2.jpeg/img.jpeg',
    coverImageDisplayed: true,
    excerpt: `Excerpt for entry ${index}`,
    plainContent: `Plain body for entry ${index}`,
    richContent: {
      nodes: [
        {
          type: 'PARAGRAPH',
          id: `p-${index}`,
          nodes: [
            { type: 'TEXT', id: '', textData: { text: `Full rich body for entry ${index}`, decorations: [] } },
          ],
        },
      ],
    },
    timeToRead: 2,
    ...overrides,
  }
}

function renderArticleRoutes(initialEntry = '/articles') {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/articles" element={<ArticlesPage />} />
          <Route path="/articles/:slug" element={<ArticleDetailPage />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>
  )
}

describe('ArticlesPage and ArticleDetailPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('displays the latest article in full and hides Previous Articles when only 1 post exists', () => {
    const singlePost = [
      makeRawPost(1, {
        title: "L'Écrin Maison",
        slug: 'l-écrin-maison',
        excerpt: 'This is my first Article',
      }),
    ]

    vi.spyOn(wixContentHook, 'useWixContent').mockReturnValue({
      data: singlePost,
      loading: false,
      error: null,
      refreshing: false,
    })

    renderArticleRoutes('/articles')

    expect(screen.getByRole('heading', { level: 2, name: 'Articles' })).toBeDefined()
    expect(screen.getByRole('heading', { level: 3, name: "L'Écrin Maison" })).toBeDefined()
    expect(screen.getByText('Full rich body for entry 1')).toBeDefined()
    expect(screen.queryByRole('table')).toBeNull()
    expect(screen.queryByText('Previous Articles')).toBeNull()
  })

  it('paginates Previous Articles at max 10 rows per page and navigates to /articles/:slug on row click', () => {
    const twelvePosts = Array.from({ length: 12 }, (_, idx) => makeRawPost(idx + 1))

    vi.spyOn(wixContentHook, 'useWixContent').mockReturnValue({
      data: twelvePosts,
      loading: false,
      error: null,
      refreshing: false,
    })

    renderArticleRoutes('/articles')

    expect(screen.getByRole('heading', { level: 3, name: 'Article Entry 1' })).toBeDefined()
    expect(screen.getByText('Full rich body for entry 1')).toBeDefined()

    const table = screen.getByRole('table', { name: /Previous Articles/i })
    const tbody = table.querySelector('tbody')
    expect(within(tbody).getAllByRole('row')).toHaveLength(10)
    expect(within(tbody).queryByText('Article Entry 1')).toBeNull()
    expect(within(tbody).getByText('Article Entry 2')).toBeDefined()
    expect(within(tbody).getByText('Article Entry 11')).toBeDefined()
    expect(within(tbody).queryByText('Article Entry 12')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(within(tbody).getAllByRole('row')).toHaveLength(1)
    expect(within(tbody).getByText('Article Entry 12')).toBeDefined()

    fireEvent.click(within(tbody).getAllByRole('row')[0])
    expect(screen.getByRole('heading', { level: 2, name: 'Article Entry 12' })).toBeDefined()
    expect(screen.getByText('Full rich body for entry 12')).toBeDefined()
    expect(screen.getByRole('link', { name: /Back to Articles/i }).getAttribute('href')).toBe('/articles')
  })

  it('loads a detail page for an encoded non-ASCII slug and shows not-found for unknown slugs', () => {
    const posts = [
      makeRawPost(1, {
        title: "L'Écrin Maison",
        slug: 'l-écrin-maison',
      }),
    ]

    vi.spyOn(wixContentHook, 'useWixContent').mockReturnValue({
      data: posts,
      loading: false,
      error: null,
      refreshing: false,
    })

    const { unmount } = renderArticleRoutes(`/articles/${encodeURIComponent('l-écrin-maison')}`)
    expect(screen.getByRole('heading', { level: 2, name: "L'Écrin Maison" })).toBeDefined()
    expect(screen.getByText('Full rich body for entry 1')).toBeDefined()
    unmount()

    renderArticleRoutes('/articles/does-not-exist')
    expect(screen.getByText(/Article not found/i)).toBeDefined()
    expect(screen.getByRole('link', { name: /Back to Articles/i })).toBeDefined()
  })

  it('renders inline images in richContent without duplicating coverImage above the title', () => {
    const postWithInlineImages = [
      makeRawPost(1, {
        title: "L'Écrin Maison",
        slug: 'l-écrin-maison',
        coverImage: 'wix:image://v1/77cdd2_4c621d09b82846eba2330ff31cfa6cb7~mv2.jpeg/img.jpeg',
        coverImageDisplayed: true,
        richContent: {
          nodes: [
            {
              type: 'IMAGE',
              id: 'img-1',
              imageData: {
                altText: 'First inline image',
                image: { src: { id: '77cdd2_4c621d09b82846eba2330ff31cfa6cb7~mv2.jpeg' } },
              },
            },
            {
              type: 'IMAGE',
              id: 'img-2',
              imageData: {
                altText: 'Second inline image',
                image: { src: { id: '77cdd2_7b6f16ea1e3f4ea98f49c452ac6cbb78~mv2.webp' } },
              },
            },
          ],
        },
      }),
    ]

    vi.spyOn(wixContentHook, 'useWixContent').mockReturnValue({
      data: postWithInlineImages,
      loading: false,
      error: null,
      refreshing: false,
    })

    renderArticleRoutes('/articles')

    expect(document.querySelector('.journal-cover-image')).toBeNull()
    expect(screen.getByAltText('First inline image')).toBeDefined()
    expect(screen.getByAltText('Second inline image')).toBeDefined()
  })

  it('renders SVG category tags and filters Previous Articles on click', () => {
    const rawCategories = [
      { _id: 'cat-home', label: 'Homeware', slug: 'homeware' },
      { _id: 'cat-tex', label: 'Textiles', slug: 'textiles' },
    ]
    const posts = [
      makeRawPost(1, { title: 'Featured Homeware Post', categories: ['cat-home', 'cat-tex'] }),
      makeRawPost(2, { title: 'Previous Homeware Post', categories: ['cat-home'] }),
      makeRawPost(3, { title: 'Previous Textiles Post', categories: ['cat-tex'] }),
    ]

    vi.spyOn(wixContentHook, 'useWixContent').mockImplementation((fn) => {
      if (fn?.name === 'fetchArticleCategories') {
        return { data: rawCategories, loading: false, error: null, refreshing: false }
      }
      return { data: posts, loading: false, error: null, refreshing: false }
    })

    renderArticleRoutes('/articles')

    const homewareBtn = screen.getByRole('button', { name: 'Homeware' })
    expect(homewareBtn.querySelector('svg')).not.toBeNull()
    expect(screen.getByRole('button', { name: 'Textiles' }).querySelector('svg')).not.toBeNull()

    const tbody = screen.getByRole('table', { name: /Previous Articles/i }).querySelector('tbody')
    expect(within(tbody).getAllByRole('row')).toHaveLength(2)

    fireEvent.click(homewareBtn)
    expect(within(tbody).getAllByRole('row')).toHaveLength(1)
    expect(within(tbody).getByText('Previous Homeware Post')).toBeDefined()
    expect(within(tbody).queryByText('Previous Textiles Post')).toBeNull()
    expect(screen.getByText(/Filtered by:/i)).toBeDefined()

    fireEvent.click(screen.getByRole('button', { name: 'Clear filter' }))
    expect(within(tbody).getAllByRole('row')).toHaveLength(2)
  })

  it('clicking a category tag on ArticleDetailPage navigates to /articles filtered by that category', () => {
    const rawCategories = [{ _id: 'cat-home', label: 'Homeware', slug: 'homeware' }]
    const posts = [
      makeRawPost(1, { title: 'Latest Post', slug: 'latest-post', categories: [] }),
      makeRawPost(2, { title: 'Homeware Story', slug: 'homeware-story', categories: ['cat-home'] }),
      makeRawPost(3, { title: 'Uncategorised Story', slug: 'other-story', categories: [] }),
    ]

    vi.spyOn(wixContentHook, 'useWixContent').mockImplementation((fn) => {
      if (fn?.name === 'fetchArticleCategories') {
        return { data: rawCategories, loading: false, error: null, refreshing: false }
      }
      return { data: posts, loading: false, error: null, refreshing: false }
    })

    renderArticleRoutes('/articles/homeware-story')

    const homewareBtn = screen.getByRole('button', { name: 'Homeware' })
    expect(homewareBtn.querySelector('svg')).not.toBeNull()
    fireEvent.click(homewareBtn)

    const tbody = screen.getByRole('table', { name: /Previous Articles/i }).querySelector('tbody')
    expect(within(tbody).getAllByRole('row')).toHaveLength(1)
    expect(within(tbody).getByText('Homeware Story')).toBeDefined()
    expect(within(tbody).queryByText('Uncategorised Story')).toBeNull()
  })
})
