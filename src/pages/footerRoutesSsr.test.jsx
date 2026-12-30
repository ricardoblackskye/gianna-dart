// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { render } from '../entry-server.jsx'

describe('Footer and brochure routes SSR rendering', () => {
  const routes = [
    ['/terms-and-conditions', 'Terms and Conditions'],
    ['/privacy', 'Privacy'],
    ['/returns-policy', 'Returns Policy'],
    ['/contact', 'Contact Us'],
    ['/articles', 'Articles'],
    ['/about', 'About Us'],
  ]

  it.each(routes)('renders %s on the server without throwing', (url, expectedHeading) => {
    const { html, head } = render(url)

    expect(html).toContain(expectedHeading)
    expect(html).toContain('aria-label="Footer navigation"')
    expect(head.title.toString()).toContain(expectedHeading)
  })
})
