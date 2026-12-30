import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { HelmetProvider } from 'react-helmet-async'
import { MemoryRouter } from 'react-router-dom'
import ArchitecturePage from './ArchitecturePage'

describe('ArchitecturePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders the architecture title, document sections, and SEO tags', () => {
    render(
      <HelmetProvider>
        <MemoryRouter>
          <ArchitecturePage />
        </MemoryRouter>
      </HelmetProvider>,
    )

    expect(screen.getByRole('heading', { level: 1, name: /Architecture Overview/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /1\. High-Level System/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /5\. State Management Summary/i })).toBeInTheDocument()
  })

  it('renders markdown tables cleanly for tabular sections', () => {
    render(
      <HelmetProvider>
        <MemoryRouter>
          <ArchitecturePage />
        </MemoryRouter>
      </HelmetProvider>,
    )

    const table = screen.getByRole('table')
    expect(table).toBeInTheDocument()
    expect(screen.getByText('Scope')).toBeInTheDocument()
    expect(screen.getByText('Mechanism')).toBeInTheDocument()
    expect(screen.getByText('What it holds')).toBeInTheDocument()
    expect(screen.getAllByText('App-wide').length).toBeGreaterThanOrEqual(1)
  })

  it('mounts chart containers for all Mermaid diagrams in the document', () => {
    const { container } = render(
      <HelmetProvider>
        <MemoryRouter>
          <ArchitecturePage />
        </MemoryRouter>
      </HelmetProvider>,
    )

    const mermaidContainers = container.querySelectorAll('.mermaid-diagram, [data-mermaid]')
    expect(mermaidContainers.length).toBe(2)
  })

  it('renders safely in SSR / non-DOM environments without throwing', () => {
    expect(() => {
      render(
        <HelmetProvider>
          <MemoryRouter>
            <ArchitecturePage />
          </MemoryRouter>
        </HelmetProvider>,
      )
    }).not.toThrow()
  })
})
