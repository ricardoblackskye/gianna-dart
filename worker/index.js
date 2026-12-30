import testApiHandler from '../api/testapi.js'
import wixContactHandler from '../api/wix-contact.js'
import { invokeVercelHandler } from './vercelAdapter.js'

function normalizePath (pathname) {
  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1)
  }
  return pathname
}

function matchApiRoute (pathname) {
  const path = normalizePath(pathname)

  if (path === '/api/testapi') {
    return { handler: testApiHandler, extraQuery: {} }
  }

  if (path === '/api/wix-contact') {
    return { handler: wixContactHandler, extraQuery: {} }
  }

  return null
}

export default {
  async fetch (request, env) {
    const url = new URL(request.url)
    const normalizedPath = normalizePath(url.pathname)

    if (normalizedPath === '/api' || normalizedPath.startsWith('/api/')) {
      const startedAt = Date.now()
      const route = matchApiRoute(normalizedPath)

      const response = route
        ? await invokeVercelHandler(route.handler, request, env, route.extraQuery)
        : new globalThis.Response(JSON.stringify({ error: 'Not found' }), {
          status: 404,
          headers: { 'content-type': 'application/json; charset=utf-8' }
        })

      console.log(JSON.stringify({
        event: 'api_request',
        method: request.method,
        path: normalizedPath,
        status: response.status,
        durationMs: Date.now() - startedAt
      }))

      return response
    }

    if (env?.ASSETS && typeof env.ASSETS.fetch === 'function') {
      return env.ASSETS.fetch(request)
    }

    return new globalThis.Response('Not Found', { status: 404 })
  }
}
