import { Link } from 'react-router-dom'
import PropTypes from 'prop-types'
import { DEFAULT_HEADER_JEWEL_BOX } from '../data/headerJewelBox'
import './HomeLanding.css'

/**
 * The home page's editorial top:
 * the Living Archive hero and the curator's-note band with its two archive tiles
 * (wired to Wix `HeaderJewelBox` via `headerContent` / `headerLoading`).
 */
function HomeLanding({
  headerContent = DEFAULT_HEADER_JEWEL_BOX,
  headerLoading = false,
}) {
  const content = headerContent || DEFAULT_HEADER_JEWEL_BOX
  const captionLines = typeof content.tile1Caption === 'string' && content.tile1Caption.trim().length > 0
    ? content.tile1Caption.split('\n')
    : null

  return (
    <div className="home-frame" aria-busy={headerLoading ? 'true' : undefined}>
      <div className="home-frame-outline" aria-hidden="true" />
      <section className="home-hero" aria-labelledby="home-hero-title">
        <div className="home-hero-inner">
          <div className="home-hero-copy">
            <h2 id="home-hero-title" className="home-hero-title">
              L&apos;Écrin Maison
            </h2>
            <p className="home-hero-kicker">01 / The Living Archive</p>
            <p className="home-hero-tagline">
              Curated Antiques, French Stoneware
              <br />
              &amp; Rare Objects of Sanctuary
            </p>
            <Link className="home-hero-cta" to="/articles">
              Read our articles
              <span aria-hidden="true"> &#8594;</span>
            </Link>
          </div>
          <figure className="home-hero-figure">
            {headerLoading ? (
              <div className="header-tile-skeleton header-hero-skeleton" aria-hidden="true" />
            ) : (
              <img
                src={content.heroImage}
                alt={content.heroImageAlt}
                width="800"
                height="600"
              />
            )}
          </figure>
        </div>
      </section>

      <section className="archive-band" aria-label="From the curator's note">
        <div className="archive-band-inner">
          <blockquote className="archive-quote">
            {headerLoading ? (
              <div className="header-quote-skeleton" aria-hidden="true">
                <span className="header-tile-skeleton header-quote-line" />
                <span className="header-tile-skeleton header-quote-line short" />
              </div>
            ) : (
              <p>{content.description}</p>
            )}
          </blockquote>
          <div className="archive-tiles">
            <figure className="archive-tile" id="textile-archive">
              <div className="archive-tile-media">
                {headerLoading ? (
                  <div className="header-tile-skeleton archive-media-skeleton" aria-hidden="true" />
                ) : (
                  <>
                    <img
                      src={content.tile1Image}
                      alt={content.tile1ImageAlt}
                      width="400"
                      height="400"
                    />
                    {captionLines && (
                      <figcaption className="archive-tile-caption">
                        {captionLines.map((line, index) => (
                          <span key={`${index}-${line}`}>
                            {index > 0 && <br />}
                            {line}
                          </span>
                        ))}
                      </figcaption>
                    )}
                  </>
                )}
              </div>
              {headerLoading ? (
                <span className="header-tile-skeleton header-label-skeleton" aria-hidden="true" />
              ) : (
                <p className="archive-tile-label">{content.tile1Text}</p>
              )}
            </figure>
            <figure className="archive-tile">
              <div className="archive-tile-media">
                {headerLoading ? (
                  <div className="header-tile-skeleton archive-media-skeleton" aria-hidden="true" />
                ) : (
                  <img
                    src={content.tile2Image}
                    alt={content.tile2ImageAlt}
                    width="400"
                    height="400"
                  />
                )}
              </div>
              {headerLoading ? (
                <span className="header-tile-skeleton header-label-skeleton" aria-hidden="true" />
              ) : (
                <p className="archive-tile-label">{content.tile2Text}</p>
              )}
            </figure>
          </div>
        </div>
      </section>
    </div>
  )
}

HomeLanding.propTypes = {
  headerContent: PropTypes.shape({
    description: PropTypes.string.isRequired,
    heroImage: PropTypes.string.isRequired,
    heroImageAlt: PropTypes.string.isRequired,
    tile1Image: PropTypes.string.isRequired,
    tile1ImageAlt: PropTypes.string.isRequired,
    tile1Text: PropTypes.string.isRequired,
    tile1Caption: PropTypes.string,
    tile2Image: PropTypes.string.isRequired,
    tile2ImageAlt: PropTypes.string.isRequired,
    tile2Text: PropTypes.string.isRequired,
    isFromWix: PropTypes.bool,
  }),
  headerLoading: PropTypes.bool,
}

export default HomeLanding
