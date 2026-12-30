import { useState } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import HomeLanding from './components/HomeLanding'
import SectionLink from './components/SectionLink'
import { useWixHeaderContent } from './hooks/useWixHeaderContent'
import { generateOrganizationSchema, generateWebSiteSchema, SITE_NAME } from './utils/structuredData'
import './App.css'

const FOOTER_LINKS = [
  { to: '/terms-and-conditions', label: 'Terms and Conditions' },
  { to: '/privacy', label: 'Privacy' },
  { to: '/returns-policy', label: 'Returns Policy' },
  { to: '/contact', label: 'Contact Us' },
]

function App() {
  const location = useLocation()
  const isHome = location.pathname === '/'
  const { headerContent, headerLoading } = useWixHeaderContent({ enabled: isHome })

  const [navOpen, setNavOpen] = useState(false)

  const orgSchema = generateOrganizationSchema()
  const webSiteSchema = generateWebSiteSchema()

  return (
    <div className="app-shell">
      <Helmet>
        <title>{SITE_NAME} — Curated Antiques, Tableware &amp; Rare Objects of Sanctuary</title>
        <meta name="description" content="Discover curated 18th & 19th century antiques, tableware, and objects of rare sanctuary from L'Écrin Maison." />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="/" />
        <meta property="og:site_name" content={SITE_NAME} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={`${SITE_NAME} — Curated Antiques, Tableware & Rare Objects of Sanctuary`} />
        <meta property="og:description" content="Discover curated antiques, tableware, and rare objects of sanctuary from L'Écrin Maison." />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={SITE_NAME} />
        <meta name="twitter:description" content="Curated antiques, tableware, and rare objects of sanctuary." />
        <script type="application/ld+json">{JSON.stringify(orgSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(webSiteSchema)}</script>
      </Helmet>

      <header className="app-header">
        <div className="app-header-bar">
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={navOpen}
            aria-controls="primary-nav"
            aria-label="Toggle navigation menu"
            onClick={() => setNavOpen((open) => !open)}
          >
            &#9776;
          </button>

          <nav
            id="primary-nav"
            className="app-nav app-nav-left"
            data-open={navOpen}
            aria-label="Primary navigation"
          >
            <SectionLink id="textile-archive">The Archive</SectionLink>
            <Link to="/contact">Contact</Link>
          </nav>

          <Link to="/" className="app-header-brand" aria-label={SITE_NAME}>
            <h1 className="brand-wordmark-heading">
              <img
                src="/images/brand-wordmark-gold.png"
                alt={SITE_NAME}
                className="brand-wordmark"
              />
              <span className="sr-only">{SITE_NAME}</span>
            </h1>
          </Link>

          <div className="app-header-right">
            <nav
              className="app-nav app-nav-right"
              data-open={navOpen}
              aria-label="Site navigation"
            >
              <Link to="/about">Our Story</Link>
              <Link to="/articles">Articles</Link>
            </nav>
          </div>
        </div>
      </header>

      {isHome && (
        <HomeLanding
          headerContent={headerContent}
          headerLoading={headerLoading}
        />
      )}

      <div className="app">
        <main className="app-main">
          <section className="page-section">
            <Outlet />
          </section>
        </main>

        <footer className="app-footer">
          <nav className="footer-nav" aria-label="Footer navigation">
            {FOOTER_LINKS.map((link, index) => (
              <span key={link.to} className="footer-nav-item">
                {index > 0 && (
                  <span className="footer-nav-sep" aria-hidden="true">|</span>
                )}
                <Link to={link.to}>{link.label}</Link>
              </span>
            ))}
          </nav>
          <p>&copy; {new Date().getFullYear()} {SITE_NAME}. All rights reserved.</p>
        </footer>
      </div>
    </div>
  )
}

export default App
