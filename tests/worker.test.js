import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { parseCookies, createVercelResponse, invokeVercelHandler } from '../worker/vercelAdapter.js'
import worker from '../worker/index.js'

const wixMocks = vi.hoisted(() => {
  const generateVisitorTokens = vi.fn()
  const OAuthStrategy = vi.fn((config) => ({ type: 'oauth', ...config }))
  const createClient = vi.fn(() => ({
    auth: { generateVisitorTokens }
  }))

  return {
    generateVisitorTokens,
    OAuthStrategy,
    createClient
  }
})

vi.mock('@wix/sdk', () => ({
  createClient: wixMocks.createClient,
  OAuthStrategy: wixMocks.OAuthStrategy
}))

function loadWranglerConfig () {
  const raw = readFileSync(path.resolve(process.cwd(), 'wrangler.jsonc'), 'utf8')
  const withoutComments = raw
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/,\s*([}\]])/g, '$1')
  return JSON.parse(withoutComments)
}

describe('Cloudflare Wrangler configuration', () => {
  it('configures Module Worker entrypoint for gianna-dart with nodejs_compat and ASSETS binding', () => {
    const config = loadWranglerConfig()
    expect(config.name).toBe('gianna-dart')
    expect(config.main).toBe('worker/index.js')
    expect(config.compatibility_date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(config.compatibility_flags).toContain('nodejs_compat')
    expect(config.assets).toEqual(expect.objectContaining({
      directory: './dist',
      binding: 'ASSETS',
      not_found_handling: 'single-page-application',
      run_worker_first: ['/api/*']
    }))
  })

  it('enables both Workers logs and traces observability', () => {
    const config = loadWranglerConfig()
    expect(config.observability?.enabled).toBe(true)
    expect(config.observability?.logs?.enabled).toBe(true)
    expect(config.observability?.traces?.enabled).toBe(true)
  })

  it('distinguishes primary headless Wix site vars from the existing Gianna D\'Art Wix site var', () => {
    const raw = readFileSync(path.resolve(process.cwd(), 'wrangler.jsonc'), 'utf8')
    expect(raw.endsWith('\n')).toBe(true)
    const config = loadWranglerConfig()
    expect(config.vars?.WIX_SITE_URL).toBe('https://www.lecrinstudio.co.uk')
    expect(config.vars?.WIX_CONTENT_CLIENT_ID).toBe('101dc4c2-f3fb-48ce-99c4-d26c3562f738')
    expect(typeof config.vars?.WIX_GIANNADART_CLIENT_ID).toBe('string')
    expect(config.vars?.WIX_CLIENT_ID).toBeUndefined()
    expect(config.vars?.VITE_WIX_GIANNADART_CLIENT_ID).toBeUndefined()
  })
})

describe('parseCookies', () => {
  it('parses multiple cookies and preserves "=" inside JWT/base64 values', () => {
    const cookieHeader = 'wix_visitor_token=eyJhbGciOi==; wix_refresh_token=abc=def==; theme=dark'
    expect(parseCookies(cookieHeader)).toEqual({
      wix_visitor_token: 'eyJhbGciOi==',
      wix_refresh_token: 'abc=def==',
      theme: 'dark'
    })
  })

  it('URI-decodes values safely and falls back gracefully on malformed percent sequences', () => {
    const cookieHeader = 'encoded=hello%20world%3D1; broken=%E0%A4%A; malformed_no_eq; =missing_name'
    expect(parseCookies(cookieHeader)).toEqual({
      encoded: 'hello world=1',
      broken: '%E0%A4%A'
    })
  })

  it('returns an empty object for missing or empty cookie headers', () => {
    expect(parseCookies(undefined)).toEqual({})
    expect(parseCookies(null)).toEqual({})
    expect(parseCookies('')).toEqual({})
    expect(parseCookies('   ;  ')).toEqual({})
  })
})

describe('createVercelResponse', () => {
  it('supports status, setHeader (single & array), json, send, and end', async () => {
    const res = createVercelResponse()
    res.status(201).setHeader('Set-Cookie', ['a=1', 'b=2']).json({ ok: true })
    expect(res.getHeader('content-type')).toContain('application/json')
    const out = res.toResponse()
    expect(out.status).toBe(201)
    expect(await out.json()).toEqual({ ok: true })

    const textRes = createVercelResponse()
    textRes.send('hello')
    expect(await textRes.toResponse().text()).toBe('hello')

    const endRes = createVercelResponse()
    endRes.status(204).end()
    expect(endRes.toResponse().status).toBe(204)
  })
})

describe('invokeVercelHandler', () => {
  it('returns 400 on malformed JSON body and 500 on unhandled handler errors', async () => {
    const badReq = new globalThis.Request('https://example.com/api/testapi', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{invalid-json'
    })
    const badRes = await invokeVercelHandler(() => {}, badReq, {})
    expect(badRes.status).toBe(400)

    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const crashReq = new globalThis.Request('https://example.com/api/testapi', { method: 'GET' })
    const crashRes = await invokeVercelHandler(() => { throw new Error('boom') }, crashReq, {})
    expect(crashRes.status).toBe(500)
    errorSpy.mockRestore()
  })
})

describe('Cloudflare Worker fetch routing', () => {
  let logSpy

  beforeEach(() => {
    vi.clearAllMocks()
    logSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
  })

  afterEach(() => {
    logSpy.mockRestore()
  })

  it('routes /api/testapi to testApiHandler', async () => {
    const req = new globalThis.Request('https://example.com/api/testapi', { method: 'GET' })
    const res = await worker.fetch(req, {})
    expect(res.status).toBe(200)
  })

  it('routes /api/wix-contact to wixContactHandler (rejecting GET with 405)', async () => {
    const req = new globalThis.Request('https://example.com/api/wix-contact', { method: 'GET' })
    const res = await worker.fetch(req, { WIX_CONTENT_CLIENT_ID: 'cid' })
    expect(res.status).toBe(405)
  })

  it('returns 404 JSON for unknown /api/* routes (including removed e-commerce routes)', async () => {
    for (const apiPath of ['/api/unknown', '/api/wix-cart', '/api/wix-checkout', '/api/wix-auth']) {
      const req = new globalThis.Request(`https://example.com${apiPath}`, { method: 'GET' })
      const res = await worker.fetch(req, {})
      expect(res.status).toBe(404)
      expect(await res.json()).toEqual({ error: 'Not found' })
    }
  })

  it('delegates non-API requests to env.ASSETS.fetch and returns 404 when ASSETS binding is absent', async () => {
    const assetsFetch = vi.fn().mockResolvedValue(new globalThis.Response('<html>ok</html>', { status: 200 }))
    const req = new globalThis.Request('https://example.com/articles', { method: 'GET' })
    const res = await worker.fetch(req, { ASSETS: { fetch: assetsFetch } })
    expect(assetsFetch).toHaveBeenCalledWith(req)
    expect(res.status).toBe(200)

    const fallbackRes = await worker.fetch(req, {})
    expect(fallbackRes.status).toBe(404)
  })
})
