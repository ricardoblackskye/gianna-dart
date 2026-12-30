import { useMemo } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { useWixContent } from '../hooks/useWixContent'
import { fetchArticles, fetchArticleCategories } from '../services/wixContentService'
import {
  normalizeArticlePosts,
  findArticlePostBySlug,
  formatArticleDate,
  richContentContainsImage,
} from '../utils/articlePosts'
import WixRichContent from '../components/WixRichContent'
import ArticleCategoryTags from '../components/ArticleCategoryTags'
import { SITE_NAME } from '../utils/structuredData'
import './ArticlesPage.css'

const fetchArticlesStable = fetchArticles
const fetchArticleCategoriesStable = fetchArticleCategories

function ArticleDetailPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { data: rawPosts, loading, error } = useWixContent(fetchArticlesStable)
  const { data: rawCategories } = useWixContent(fetchArticleCategoriesStable)

  const posts = useMemo(
    () => normalizeArticlePosts(rawPosts, rawCategories),
    [rawPosts, rawCategories]
  )
  const post = useMemo(() => findArticlePostBySlug(posts, slug), [posts, slug])
  const dateLabel = post ? formatArticleDate(post.publishedDate) : ''

  const handleSelectCategory = (category) => {
    navigate(`/articles?category=${encodeURIComponent(category.slug)}`)
  }

  return (
    <div className="journal-page">
      <Helmet>
        <title>{post ? `${post.title} | Articles | ${SITE_NAME}` : `Articles | ${SITE_NAME}`}</title>
        <meta
          name="description"
          content={post?.excerpt || `Read articles from ${SITE_NAME}.`}
        />
        {post && <link rel="canonical" href={`/articles/${encodeURIComponent(post.slug)}`} />}
      </Helmet>

      <nav className="journal-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">›</span>
        <Link to="/articles">Articles</Link>
        {post && (
          <>
            <span aria-hidden="true">›</span>
            <span aria-current="page">{post.title}</span>
          </>
        )}
      </nav>

      {loading && (
        <div className="journal-loading" aria-label="Loading article">
          <div className="skeleton journal-skeleton-title" />
          <div className="skeleton journal-skeleton-text" />
          <div className="skeleton journal-skeleton-text" />
          <div className="skeleton journal-skeleton-text short" />
        </div>
      )}

      {!loading && error && (
        <div className="journal-error" role="alert">
          <h3>Unable to load article</h3>
          <p>We couldn&apos;t load this article right now. Please try again later.</p>
          <p className="journal-back-wrap">
            <Link to="/articles" className="journal-back-link">← Back to Articles</Link>
          </p>
        </div>
      )}

      {!loading && !error && !post && (
        <div className="journal-not-found">
          <h2 className="journal-detail-title">Article not found</h2>
          <p>The article you are looking for could not be found.</p>
          <p className="journal-back-wrap">
            <Link to="/articles" className="journal-back-link">← Back to Articles</Link>
          </p>
        </div>
      )}

      {!loading && !error && post && (
        <article className="journal-featured" aria-labelledby="article-detail-title">
          {post.coverImage &&
            post.coverImageDisplayed &&
            !richContentContainsImage(post.richContent, post.coverImage) && (
            <img
              src={post.coverImage}
              alt={post.title || 'Article cover'}
              className="journal-cover-image"
            />
          )}

          <header className="journal-post-header">
            <h2 id="article-detail-title" className="journal-detail-title">
              {post.title}
            </h2>
            {(dateLabel || post.timeToRead) && (
              <p className="journal-post-meta">
                {dateLabel && <time dateTime={post.publishedDate}>{dateLabel}</time>}
                {dateLabel && post.timeToRead && <span aria-hidden="true"> · </span>}
                {post.timeToRead && <span>{post.timeToRead} min read</span>}
              </p>
            )}
          </header>

          <WixRichContent
            content={post.richContent}
            plainFallback={post.plainContent || post.excerpt}
            className="journal-body"
          />

          <ArticleCategoryTags
            categories={post.categories}
            onSelectCategory={handleSelectCategory}
          />

          <footer className="journal-detail-footer">
            <Link to="/articles" className="journal-back-link">← Back to Articles</Link>
          </footer>
        </article>
      )}
    </div>
  )
}

export default ArticleDetailPage
