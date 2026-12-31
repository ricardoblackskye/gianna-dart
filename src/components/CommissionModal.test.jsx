import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import CommissionModal from './CommissionModal'

const SAMPLE_COMMISSION = {
  id: 'manoir-restoration',
  category: 'HISTORIC RESTORATION',
  meta: 'NORMANDY · HISTORIC RESTORATION · 2026',
  title: 'The Manoir Restoration',
  location: 'Normandy',
  year: '2026',
  area: '480 sq m',
  scope: 'Historic Restoration',
  smallDescription: '18th-Century Stone Manor',
  subtitle: 'Restoring an 18th-century stone manor.',
  fullDescription: 'A comprehensive conservation of an 18th-century Normandy stone manor.',
  image: '/images/mock/commission-manoir.svg',
  imageAlt: 'The Manoir Restoration interior salon in Normandy',
  palette: [
    { color: '#efe9dc', label: 'Limewash' },
    { color: '#d8d1c4', label: 'French Limestone' },
    { color: '#2a332e', label: 'Smoked Oak' },
    { color: '#b2945b', label: 'Aged Brass' },
  ],
}

function renderModal(props = {}) {
  const onClose = props.onClose || vi.fn()
  const result = render(
    <MemoryRouter>
      <CommissionModal commission={SAMPLE_COMMISSION} onClose={onClose} {...props} />
    </MemoryRouter>
  )
  return { ...result, onClose }
}

describe('CommissionModal', () => {
  afterEach(() => {
    document.body.style.overflow = ''
  })

  it('returns null when commission prop is null or undefined', () => {
    const { container: c1 } = render(
      <MemoryRouter>
        <CommissionModal commission={null} onClose={vi.fn()} />
      </MemoryRouter>
    )
    expect(c1.innerHTML).toBe('')

    const { container: c2 } = render(
      <MemoryRouter>
        <CommissionModal commission={undefined} onClose={vi.fn()} />
      </MemoryRouter>
    )
    expect(c2.innerHTML).toBe('')
  })

  it('renders an accessible dialog with media, specs, description, palette swatches, and enquiry CTA', () => {
    renderModal()

    const dialog = screen.getByRole('dialog')
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(dialog.getAttribute('aria-labelledby')).toBe('commission-modal-title')

    const img = screen.getByAltText(SAMPLE_COMMISSION.imageAlt)
    expect(img.getAttribute('src')).toBe(SAMPLE_COMMISSION.image)

    expect(screen.getByRole('button', { name: 'Close monograph' })).toBeDefined()
    expect(screen.getByText(SAMPLE_COMMISSION.meta)).toBeDefined()

    const heading = screen.getByRole('heading', { level: 2, name: SAMPLE_COMMISSION.title })
    expect(heading.getAttribute('id')).toBe('commission-modal-title')

    expect(screen.getByText('Location')).toBeDefined()
    expect(screen.getByText('Normandy')).toBeDefined()
    expect(screen.getByText('Year')).toBeDefined()
    expect(screen.getByText('2026')).toBeDefined()
    expect(screen.getByText('Area')).toBeDefined()
    expect(screen.getByText('480 sq m')).toBeDefined()
    expect(screen.getByText('Scope')).toBeDefined()
    expect(screen.getByText('Historic Restoration')).toBeDefined()

    expect(screen.getByText(SAMPLE_COMMISSION.fullDescription)).toBeDefined()

    expect(screen.getByText('Material Palette')).toBeDefined()
    const swatchBoxes = document.querySelectorAll('.commission-modal-swatch-box')
    expect(swatchBoxes).toHaveLength(4)
    expect(swatchBoxes[0].style.backgroundColor).toBe('rgb(239, 233, 220)')
    expect(swatchBoxes[1].style.backgroundColor).toBe('rgb(216, 209, 196)')
    expect(swatchBoxes[2].style.backgroundColor).toBe('rgb(42, 51, 46)')
    expect(swatchBoxes[3].style.backgroundColor).toBe('rgb(178, 148, 91)')
    expect(screen.getByText('Limewash')).toBeDefined()
    expect(screen.getByText('French Limestone')).toBeDefined()
    expect(screen.getByText('Smoked Oak')).toBeDefined()
    expect(screen.getByText('Aged Brass')).toBeDefined()

    const cta = screen.getByRole('link', { name: 'Enquire About a Similar Commission' })
    expect(cta.getAttribute('href')).toBe('/contact?subject=Enquiry%3A%20The%20Manoir%20Restoration')
  })

  it('omits Material Palette block when palette is empty', () => {
    renderModal({
      commission: { ...SAMPLE_COMMISSION, palette: [] },
    })

    expect(screen.queryByText('Material Palette')).toBeNull()
    expect(document.querySelector('.commission-modal-palette')).toBeNull()
  })

  it('focuses the close button on open and traps Tab and Shift+Tab inside the dialog', () => {
    renderModal()

    const closeBtn = screen.getByRole('button', { name: 'Close monograph' })
    const ctaLink = screen.getByRole('link', { name: 'Enquire About a Similar Commission' })

    expect(document.activeElement).toBe(closeBtn)

    // Shift+Tab on first focusable wraps to last focusable (CTA link)
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(ctaLink)

    // Tab on last focusable wraps back to first focusable (close button)
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: false })
    expect(document.activeElement).toBe(closeBtn)
  })

  it('closes on Escape key, backdrop click, close button click, and CTA click, but not inside panel clicks', () => {
    const { onClose } = renderModal()

    // Clicking inside the dialog panel does not close
    fireEvent.click(screen.getByRole('dialog'))
    expect(onClose).not.toHaveBeenCalled()

    // Clicking backdrop closes
    const backdrop = document.querySelector('.commission-modal-backdrop')
    fireEvent.click(backdrop)
    expect(onClose).toHaveBeenCalledTimes(1)

    // Pressing Escape closes
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(2)

    // Clicking close button closes
    fireEvent.click(screen.getByRole('button', { name: 'Close monograph' }))
    expect(onClose).toHaveBeenCalledTimes(3)

    // Clicking CTA link closes
    fireEvent.click(screen.getByRole('link', { name: 'Enquire About a Similar Commission' }))
    expect(onClose).toHaveBeenCalledTimes(4)
  })

  it('locks body scroll on open and restores previous overflow on unmount', () => {
    document.body.style.overflow = 'auto'
    const { unmount } = renderModal()

    expect(document.body.style.overflow).toBe('hidden')

    unmount()
    expect(document.body.style.overflow).toBe('auto')
  })

  it('does not re-focus close button when onClose reference changes while open and calls latest onClose on Escape', () => {
    const firstOnClose = vi.fn()
    const secondOnClose = vi.fn()

    const { rerender } = render(
      <MemoryRouter>
        <CommissionModal commission={SAMPLE_COMMISSION} onClose={firstOnClose} />
      </MemoryRouter>
    )

    const ctaLink = screen.getByRole('link', { name: 'Enquire About a Similar Commission' })
    ctaLink.focus()
    expect(document.activeElement).toBe(ctaLink)

    rerender(
      <MemoryRouter>
        <CommissionModal commission={SAMPLE_COMMISSION} onClose={secondOnClose} />
      </MemoryRouter>
    )

    expect(document.activeElement).toBe(ctaLink)

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(firstOnClose).not.toHaveBeenCalled()
    expect(secondOnClose).toHaveBeenCalledTimes(1)
  })
})
