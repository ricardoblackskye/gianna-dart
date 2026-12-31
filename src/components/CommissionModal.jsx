import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import PropTypes from 'prop-types'
import './CommissionModal.css'

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

function CommissionModal({ commission, onClose }) {
  const dialogRef = useRef(null)
  const closeBtnRef = useRef(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!commission || typeof document === 'undefined') return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeBtnRef.current?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCloseRef.current()
        return
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        if (focusables.length === 0) return

        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        const active = document.activeElement

        if (event.shiftKey) {
          if (active === first || !dialogRef.current.contains(active)) {
            event.preventDefault()
            last.focus()
          }
        } else if (active === last || !dialogRef.current.contains(active)) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [commission])

  if (!commission) return null

  const hasPalette = Array.isArray(commission.palette) && commission.palette.length > 0
  const enquiryTo = `/contact?subject=${encodeURIComponent(`Enquiry: ${commission.title}`)}`

  return (
    <div className="commission-modal-backdrop" onClick={onClose}>
      <div
        ref={dialogRef}
        className="commission-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="commission-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="commission-modal-media">
          <img
            src={commission.image}
            alt={commission.imageAlt}
            className="commission-modal-image"
          />
          <button
            ref={closeBtnRef}
            type="button"
            className="commission-modal-close"
            aria-label="Close monograph"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="commission-modal-body">
          <p className="commission-modal-meta">{commission.meta}</p>
          <h2 id="commission-modal-title" className="commission-modal-title">
            {commission.title}
          </h2>

          <dl className="commission-modal-specs">
            <div className="commission-modal-spec">
              <dt>Location</dt>
              <dd>{commission.location}</dd>
            </div>
            <div className="commission-modal-spec">
              <dt>Year</dt>
              <dd>{commission.year}</dd>
            </div>
            <div className="commission-modal-spec">
              <dt>Area</dt>
              <dd>{commission.area}</dd>
            </div>
            <div className="commission-modal-spec">
              <dt>Scope</dt>
              <dd>{commission.scope}</dd>
            </div>
          </dl>

          <p className="commission-modal-description">{commission.fullDescription}</p>

          {hasPalette && (
            <div className="commission-modal-palette">
              <h3 className="commission-modal-palette-heading">Material Palette</h3>
              <ul className="commission-modal-swatches">
                {commission.palette.map((swatch, index) => (
                  <li key={`${swatch.label}-${index}`} className="commission-modal-swatch">
                    <span
                      className="commission-modal-swatch-box"
                      style={{ backgroundColor: swatch.color }}
                      aria-hidden="true"
                    />
                    <span className="commission-modal-swatch-label">{swatch.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="commission-modal-actions">
            <Link className="commission-modal-cta" to={enquiryTo} onClick={onClose}>
              Enquire About a Similar Commission
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

CommissionModal.propTypes = {
  commission: PropTypes.shape({
    id: PropTypes.string,
    category: PropTypes.string,
    meta: PropTypes.string,
    title: PropTypes.string.isRequired,
    location: PropTypes.string,
    year: PropTypes.string,
    area: PropTypes.string,
    scope: PropTypes.string,
    smallDescription: PropTypes.string,
    subtitle: PropTypes.string,
    fullDescription: PropTypes.string,
    image: PropTypes.string,
    imageAlt: PropTypes.string,
    palette: PropTypes.arrayOf(
      PropTypes.shape({
        color: PropTypes.string.isRequired,
        label: PropTypes.string.isRequired,
      })
    ),
    featured: PropTypes.bool,
    isFromWix: PropTypes.bool,
  }),
  onClose: PropTypes.func.isRequired,
}

export default CommissionModal
