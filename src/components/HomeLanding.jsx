import { useState, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import PropTypes from 'prop-types'
import SectionLink from './SectionLink'
import CommissionModal from './CommissionModal'
import { DEFAULT_HEADER_JEWEL_BOX } from '../data/headerJewelBox'
import { DEFAULT_SELECTED_COMMISSIONS } from '../data/selectedCommissions'
import {
  COMMISSION_CATEGORIES,
  ATELIER_MATERIALS,
  JOURNAL_STUDIES,
} from '../data/homeShowcase'
import './HomeLanding.css'

/**
 * L'Écrin Studio homepage (Sections 1–6):
 * - Section 1: Full-bleed dark editorial hero (hero image wired to Wix `HeaderTile`)
 * - Section 2: Dynamic 3-card Our Discipline row (wired to Wix `HeaderTile` image1–3 fields)
 * - Section 3: Filterable Selected Commissions showcase (wired to Wix `SelectedCommissions` + monograph modal)
 * - Section 4: The Atelier Palette (4 material studies)
 * - Section 5: The Journal preview (featured + 2 secondary essays)
 * - Section 6: Private Commissions CTA band
 */
function HomeLanding({
  headerContent = DEFAULT_HEADER_JEWEL_BOX,
  headerLoading = false,
  commissions = DEFAULT_SELECTED_COMMISSIONS,
  commissionsLoading = false,
}) {
  const [activeCategory, setActiveCategory] = useState('ALL')
  const [activeCommission, setActiveCommission] = useState(null)
  const triggerButtonRef = useRef(null)

  const handleCloseModal = useCallback(() => {
    setActiveCommission(null)
    triggerButtonRef.current?.focus()
  }, [])

  const content = headerContent || DEFAULT_HEADER_JEWEL_BOX
  const disciplines =
    Array.isArray(content.disciplines) && content.disciplines.length > 0
      ? content.disciplines
      : DEFAULT_HEADER_JEWEL_BOX.disciplines

  const commissionsList =
    Array.isArray(commissions) && commissions.length > 0
      ? commissions
      : DEFAULT_SELECTED_COMMISSIONS

  const visibleCommissions =
    activeCategory === 'ALL'
      ? commissionsList
      : commissionsList.filter(
          (item) => (item.category || '').trim().toUpperCase() === activeCategory
        )

  return (
    <div
      className="home-frame"
      aria-busy={headerLoading || commissionsLoading ? 'true' : undefined}
    >
      {/* Section 1: Full-bleed Editorial Hero */}
      <section className="home-hero" aria-labelledby="home-hero-title">
        <div className="home-hero-media">
          {headerLoading ? (
            <div className="header-tile-skeleton header-hero-skeleton" aria-hidden="true" />
          ) : (
            <img
              className="home-hero-bg"
              src={content.heroImage}
              alt={content.heroImageAlt}
              width="1600"
              height="900"
            />
          )}
          <div className="home-hero-scrim" aria-hidden="true" />
        </div>

        <div className="home-hero-inner">
          <div className="home-hero-copy">
            <p className="home-hero-kicker">01 / The Atelier</p>
            <h2 id="home-hero-title" className="home-hero-title">
              L&apos;Écrin Studio
            </h2>
            <p className="home-hero-subkicker">
              Bespoke Interior Architecture · Spatial Planning · Historic Restorations &amp; Tailored Residential Design
            </p>
            <p className="home-hero-tagline">
              Sculpting light, volume, and provenance into enduring spatial sanctuary.
            </p>
            <div className="home-hero-actions">
              <SectionLink id="selected-commissions" className="home-hero-cta">
                Explore the Portfolio
                <span aria-hidden="true"> &#8594;</span>
              </SectionLink>
              <Link className="home-hero-cta-secondary" to="/contact">
                Book a Consultation
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Dynamic 3-Card Our Discipline Row */}
      <section id="our-discipline" className="discipline-section" aria-labelledby="discipline-heading">
        <div className="studio-section-inner">
          <div className="section-header-split">
            <div>
              <p className="section-kicker">02 / The Practice</p>
              <h2 id="discipline-heading" className="section-heading">
                Our Discipline
              </h2>
            </div>
          </div>

          <div className="discipline-grid">
            {headerLoading
              ? [0, 1, 2].map((slot) => (
                  <article
                    key={slot}
                    className="discipline-card discipline-card-skeleton"
                    aria-hidden="true"
                  >
                    <div className="header-tile-skeleton discipline-media-skeleton" />
                    <div className="discipline-card-body">
                      <span className="header-tile-skeleton discipline-num-skeleton" />
                      <span className="header-tile-skeleton discipline-title-skeleton" />
                      <span className="header-tile-skeleton discipline-line-skeleton" />
                      <span className="header-tile-skeleton discipline-line-skeleton short" />
                      <span className="header-tile-skeleton discipline-client-skeleton" />
                    </div>
                  </article>
                ))
              : disciplines.map((discipline) => (
                  <article key={discipline.number || discipline.title} className="discipline-card">
                    <div className="discipline-card-media">
                      <img
                        src={discipline.image}
                        alt={discipline.imageAlt}
                        width="640"
                        height="480"
                        loading="lazy"
                      />
                    </div>
                    <div className="discipline-card-body">
                      <span className="discipline-number">{discipline.number}</span>
                      <h3 className="discipline-title">{discipline.title}</h3>
                      <p className="discipline-description">{discipline.description}</p>
                      <p className="discipline-client">
                        <span className="discipline-client-label">CLIENT PROJECT:</span>{' '}
                        {discipline.clientProject}
                      </p>
                    </div>
                  </article>
                ))}
          </div>
        </div>
      </section>

      {/* Section 3: Filterable Selected Commissions Showcase */}
      <section
        id="selected-commissions"
        className="commissions-section"
        aria-labelledby="commissions-heading"
      >
        <div className="studio-section-inner">
          <div className="commissions-header">
            <div>
              <p className="section-kicker section-kicker-stone">03 / Selected Commissions</p>
              <h2 id="commissions-heading" className="section-heading">
                Spaces of Quiet Permanence
              </h2>
            </div>

            <div
              className="commissions-filters"
              role="group"
              aria-label="Filter commissions by category"
            >
              {COMMISSION_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  className="commission-filter-btn"
                  aria-pressed={activeCategory === category}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div
            className={
              activeCategory === 'ALL'
                ? 'commissions-grid commissions-grid-asymmetric'
                : 'commissions-grid'
            }
          >
            {commissionsLoading
              ? [0, 1, 2, 3].map((slot) => (
                  <article
                    key={slot}
                    className={
                      slot === 0 && activeCategory === 'ALL'
                        ? 'commission-card commission-card-featured commission-card-skeleton'
                        : 'commission-card commission-card-skeleton'
                    }
                    aria-hidden="true"
                  >
                    <div className="header-tile-skeleton commission-media-skeleton" />
                    <div className="commission-card-body">
                      <span className="header-tile-skeleton commission-meta-skeleton" />
                      <span className="header-tile-skeleton commission-title-skeleton" />
                      <span className="header-tile-skeleton commission-line-skeleton" />
                      <span className="header-tile-skeleton commission-line-skeleton short" />
                      <span className="header-tile-skeleton commission-link-skeleton" />
                    </div>
                  </article>
                ))
              : visibleCommissions.map((commission) => (
                  <article
                    key={commission.id}
                    className={
                      commission.featured && activeCategory === 'ALL'
                        ? 'commission-card commission-card-featured'
                        : 'commission-card'
                    }
                  >
                    <div className="commission-card-media">
                      <img
                        src={commission.image}
                        alt={commission.imageAlt}
                        width="800"
                        height="560"
                        loading="lazy"
                      />
                    </div>
                    <div className="commission-card-body">
                      <p className="commission-meta">{commission.meta}</p>
                      <h3 className="commission-title">{commission.title}</h3>
                      <p className="commission-subtitle">{commission.subtitle}</p>
                      <button
                        type="button"
                        className="commission-link"
                        onClick={(e) => {
                          triggerButtonRef.current = e.currentTarget
                          setActiveCommission(commission)
                        }}
                      >
                        View Monograph
                        <span aria-hidden="true"> &#8594;</span>
                      </button>
                    </div>
                  </article>
                ))}
          </div>
        </div>
      </section>

      {/* Section 4: Materiality — The Atelier Palette */}
      <section id="materiality" className="materiality-section" aria-labelledby="materiality-heading">
        <div className="studio-section-inner">
          <div className="section-header-split">
            <div>
              <p className="section-kicker">04 / Materiality</p>
              <h2 id="materiality-heading" className="section-heading">
                The Atelier Palette
              </h2>
            </div>
            <p className="section-intro">
              Every interior is composed from honest, living surfaces selected to deepen in patina
              and stillness over decades.
            </p>
          </div>

          <div className="materiality-grid">
            {ATELIER_MATERIALS.map((material) => (
              <article key={material.number} className="material-card">
                <div className="material-card-media">
                  <img
                    src={material.image}
                    alt={material.imageAlt}
                    width="480"
                    height="600"
                    loading="lazy"
                  />
                </div>
                <div className="material-card-body">
                  <p className="material-number">{material.number}</p>
                  <h3 className="material-title">{material.title}</h3>
                  <p className="material-description">{material.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: The Journal — Essays & Studies */}
      <section id="journal-preview" className="journal-section" aria-labelledby="journal-heading">
        <div className="studio-section-inner">
          <div className="section-header-split">
            <div>
              <p className="section-kicker section-kicker-stone">05 / The Journal</p>
              <h2 id="journal-heading" className="section-heading">
                Essays &amp; Studies
              </h2>
            </div>
            <Link className="journal-all-link" to="/articles">
              Explore the Journal
              <span aria-hidden="true"> &#8594;</span>
            </Link>
          </div>

          <div className="journal-grid">
            <article className="journal-study-card journal-study-featured">
              <div className="journal-study-media">
                <img
                  src={JOURNAL_STUDIES.featured.image}
                  alt={JOURNAL_STUDIES.featured.imageAlt}
                  width="800"
                  height="540"
                  loading="lazy"
                />
              </div>
              <div className="journal-study-body">
                <p className="journal-study-meta">{JOURNAL_STUDIES.featured.meta}</p>
                <h3 className="journal-study-title">
                  <Link to={JOURNAL_STUDIES.featured.to}>{JOURNAL_STUDIES.featured.title}</Link>
                </h3>
                <p className="journal-study-excerpt">{JOURNAL_STUDIES.featured.excerpt}</p>
                <Link className="journal-read-link" to={JOURNAL_STUDIES.featured.to}>
                  Read Essay
                  <span aria-hidden="true"> &#8594;</span>
                </Link>
              </div>
            </article>

            <div className="journal-secondary-stack">
              {JOURNAL_STUDIES.secondary.map((study) => (
                <article key={study.title} className="journal-study-card journal-study-secondary">
                  <div className="journal-study-media">
                    <img
                      src={study.image}
                      alt={study.imageAlt}
                      width="400"
                      height="300"
                      loading="lazy"
                    />
                  </div>
                  <div className="journal-study-body">
                    <p className="journal-study-meta">{study.meta}</p>
                    <h3 className="journal-study-title">
                      <Link to={study.to}>{study.title}</Link>
                    </h3>
                    <p className="journal-study-excerpt">{study.excerpt}</p>
                    <Link className="journal-read-link" to={study.to}>
                      Read Study
                      <span aria-hidden="true"> &#8594;</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Private Commissions CTA */}
      <section className="commissions-cta-section" aria-labelledby="commissions-cta-heading">
        <div className="commissions-cta-frame">
          <p className="commissions-cta-kicker">Private Commissions</p>
          <h2 id="commissions-cta-heading" className="commissions-cta-heading">
            Initiate a Private Commission
          </h2>
          <p className="commissions-cta-copy">
            We undertake a select number of residential architecture, historic restoration, and
            curatorial commissions across London, the Cotswolds, and France each year.
          </p>
          <div className="commissions-cta-actions">
            <Link className="commissions-cta-primary" to="/contact">
              Enquire with the Atelier
              <span aria-hidden="true"> &#8594;</span>
            </Link>
            <a
              className="commissions-cta-secondary"
              href="https://www.lecrinmaison.co.uk/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit L&apos;Écrin Maison Archive
              <span aria-hidden="true"> &#8594;</span>
            </a>
          </div>
        </div>
      </section>
      <CommissionModal commission={activeCommission} onClose={handleCloseModal} />
    </div>
  )
}

HomeLanding.propTypes = {
  headerContent: PropTypes.shape({
    description: PropTypes.string,
    heroImage: PropTypes.string.isRequired,
    heroImageAlt: PropTypes.string.isRequired,
    disciplines: PropTypes.arrayOf(
      PropTypes.shape({
        number: PropTypes.string.isRequired,
        image: PropTypes.string.isRequired,
        imageAlt: PropTypes.string.isRequired,
        title: PropTypes.string.isRequired,
        description: PropTypes.string.isRequired,
        clientProject: PropTypes.string.isRequired,
      })
    ).isRequired,
    isFromWix: PropTypes.bool,
  }),
  headerLoading: PropTypes.bool,
  commissions: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      category: PropTypes.string.isRequired,
      meta: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
      location: PropTypes.string,
      year: PropTypes.string,
      area: PropTypes.string,
      scope: PropTypes.string,
      smallDescription: PropTypes.string,
      subtitle: PropTypes.string.isRequired,
      fullDescription: PropTypes.string,
      image: PropTypes.string.isRequired,
      imageAlt: PropTypes.string.isRequired,
      palette: PropTypes.arrayOf(
        PropTypes.shape({
          color: PropTypes.string.isRequired,
          label: PropTypes.string.isRequired,
        })
      ),
      featured: PropTypes.bool,
      isFromWix: PropTypes.bool,
    })
  ),
  commissionsLoading: PropTypes.bool,
}

export default HomeLanding
