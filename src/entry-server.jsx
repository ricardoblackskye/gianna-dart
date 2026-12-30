import React from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter, Routes, Route } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App.jsx'
import HomePage from './pages/HomePage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import ArchitecturePage from './pages/ArchitecturePage.jsx'
import ArticlesPage from './pages/ArticlesPage.jsx'
import ArticleDetailPage from './pages/ArticleDetailPage.jsx'
import FooterContentPage, { FOOTER_CMS_ROUTES } from './pages/FooterContentPage.jsx'
import ContactPage from './pages/ContactPage.jsx'

// Re-export for the prerender script to optionally pre-discover article routes
export { fetchArticles } from './services/wixContentService.js'

/**
 * Server-side render function for prerendering.
 * @param {string} url - The URL path to render
 * @returns {{ html: string, head: Object }}
 */
export function render(url) {
  const helmetContext = {}
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, staleTime: Infinity },
    },
  })

  const html = renderToString(
    <QueryClientProvider client={queryClient}>
      <HelmetProvider context={helmetContext}>
        <StaticRouter location={url}>
          <Routes>
            <Route path="/" element={<App />}>
              <Route index element={<HomePage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="articles" element={<ArticlesPage />} />
              <Route path="articles/:slug" element={<ArticleDetailPage />} />
              <Route path="architecture" element={<ArchitecturePage />} />
              {FOOTER_CMS_ROUTES.map(({ path, pageTitle, canonicalPath, fallbackDescription }) => (
                <Route
                  key={path}
                  path={path}
                  element={
                    <FooterContentPage
                      pageTitle={pageTitle}
                      canonicalPath={canonicalPath}
                      fallbackDescription={fallbackDescription}
                    />
                  }
                />
              ))}
              <Route path="contact" element={<ContactPage />} />
            </Route>
          </Routes>
        </StaticRouter>
      </HelmetProvider>
    </QueryClientProvider>
  )

  return {
    html,
    head: helmetContext.helmet,
  }
}
