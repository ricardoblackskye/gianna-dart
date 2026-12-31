import { useState } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import HomeLanding from './components/HomeLanding'
import SectionLink from './components/SectionLink'
import { useWixHeaderContent } from './hooks/useWixHeaderContent'
import { useWixCommissions } from './hooks/useWixCommissions'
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
  const { commissions, commissionsLoading } = useWixCommissions({ enabled: isHome })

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
        <div className="app-announcement-bar">
          BESPOKE INTERIOR ARCHITECTURE · HISTORIC RESTORATIONS · LONDON &amp; COTSWOLDS
        </div>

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
            <SectionLink id="selected-commissions">Projects</SectionLink>
            <SectionLink id="our-discipline">Services</SectionLink>
            <Link to="/about">The Practice</Link>
          </nav>

          <Link to="/" className="app-header-brand" aria-label="L'Écrin Studio">
            <span className="brand-monogram" aria-hidden="true">L&apos;É</span>
            <div className="brand-lockup-text">
              <h1 className="brand-wordmark-heading">L&apos;Écrin Studio</h1>
              <span className="brand-subtitle">Interior Design &amp; Architecture</span>
            </div>
          </Link>

          <div className="app-header-right">
            <nav
              className="app-nav app-nav-right"
              data-open={navOpen}
              aria-label="Site navigation"
            >
              <Link to="/articles">Journal</Link>
              <Link to="/contact">Enquire</Link>
              <a
                href="https://www.lecrinmaison.co.uk/"
                target="_blank"
                rel="noopener noreferrer"
                className="nav-accent-link"
              >
                Visit Maison
              </a>
            </nav>
          </div>
        </div>
      </header>

      {isHome ? (
        <main className="home-main">
          <HomeLanding
            headerContent={headerContent}
            headerLoading={headerLoading}
            commissions={commissions}
            commissionsLoading={commissionsLoading}
          />
          <Outlet />
        </main>
      ) : (
        <div className="app">
          <main className="app-main">
            <section className="page-section">
              <Outlet />
            </section>
          </main>
        </div>
      )}

      <footer className="app-footer">
        <div className="footer-inner">
          <div className="footer-studio-grid">
            <div className="footer-studio-col footer-studio-brand">
              <p className="footer-studio-heading">L&apos;ÉCRIN STUDIO</p>
              <p className="footer-studio-blurb">
                Bespoke interior architecture, spatial planning, and historic restorations. London &amp; Cotswolds.
              </p>
              <p className="footer-studio-division">
                A DIVISION OF L&apos;ÉCRIN HOUSE · LONDON &amp; COTSWOLDS
              </p>
            </div>

            <div className="footer-studio-col">
              <h2 className="footer-col-title">PRACTICE</h2>
              <ul className="footer-studio-list">
                <li><SectionLink id="selected-commissions">Selected Commissions</SectionLink></li>
                <li><SectionLink id="our-discipline">Our Discipline</SectionLink></li>
                <li><SectionLink id="materiality">The Atelier Palette</SectionLink></li>
                <li><Link to="/articles">The Journal</Link></li>
              </ul>
            </div>

            <div className="footer-studio-col">
              <h2 className="footer-col-title">ENQUIRIES</h2>
              <p className="footer-enquiries-email">studio@lecrinstudio.co.uk</p>
              <p className="footer-enquiries-note">By private appointment only</p>
              <Link to="/contact" className="footer-consultation-link">
                Book a Consultation
              </Link>
            </div>
          </div>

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

          <div className="footer-bottom">
            <p>&copy; {new Date().getFullYear()} L&apos;Écrin Studio. All rights reserved.</p>
            <p className="footer-locations">London · Cotswolds · Normandy · Provence</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
