/**
 * Prerender script for static HTML generation and sitemap creation.
 *
 * Usage: npm run build:prerender
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const SITE_URL = 'https://www.lecrinmaison.co.uk'

const STATIC_ROUTES = [
  '/',
  '/about',
  '/articles',
  '/contact',
  '/terms-and-conditions',
  '/privacy',
  '/returns-policy'
]

// ── helpers ──────────────────────────────────────────────────────

function writeFile (filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, content, 'utf-8')
}

function injectHead (template, head) {
  if (!head) return template

  const headTags = [
    head.title?.toString() || '',
    head.meta?.toString() || '',
    head.link?.toString() || '',
    head.script?.toString() || ''
  ].filter(Boolean).join('\n    ')

  if (!headTags) return template

  const seoRegex = /<!--seo-head-start-->[\s\S]*?<!--seo-head-end-->/
  if (seoRegex.test(template)) {
    return template.replace(seoRegex, `<!--seo-head-start-->\n    ${headTags}\n    <!--seo-head-end-->`)
  }

  return template.replace('</head>', `    ${headTags}\n  </head>`)
}

function generateSitemap (routes) {
  const today = new Date().toISOString().split('T')[0]

  const urls = routes.map(route => {
    let priority, changefreq
    if (route === '/') {
      priority = '1.0'; changefreq = 'daily'
    } else if (route.startsWith('/articles')) {
      priority = '0.8'; changefreq = 'weekly'
    } else {
      priority = '0.6'; changefreq = 'weekly'
    }

    return `  <url>\n    <loc>${SITE_URL}${route}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`
  })

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
}

// ── main ─────────────────────────────────────────────────────────

async function prerender () {
  console.log('\n🔨 Building client bundle…')
  await build({ root })

  console.log('\n🔨 Building SSR bundle…')
  await build({
    root,
    build: {
      ssr: path.resolve(root, 'src/entry-server.jsx'),
      outDir: 'dist/server',
      rollupOptions: {
        output: { format: 'esm' }
      }
    }
  })

  const serverEntry = path.resolve(root, 'dist/server/entry-server.js')
  const { render, fetchArticles } = await import(`file://${serverEntry}`)

  const template = fs.readFileSync(
    path.resolve(root, 'dist/index.html'),
    'utf-8'
  )

  const routes = [...STATIC_ROUTES]

  console.log('\n📰 Fetching articles from Gianna D\'Art Wix site…')
  try {
    const articles = await fetchArticles()
    console.log(`   Found ${articles.length} articles`)
    for (const article of articles) {
      const slug = typeof article?.slug === 'string' ? article.slug.trim() : ''
      if (slug) {
        routes.push(`/articles/${encodeURIComponent(slug)}`)
      }
    }
  } catch (err) {
    console.warn(`   ⚠️  Could not fetch articles: ${err.message}`)
    console.warn('   Prerendering static brochure routes — articles will hydrate client-side')
  }

  console.log(`\n📄 Prerendering ${routes.length} routes…`)

  let successCount = 0
  for (const url of routes) {
    try {
      const { html, head } = render(url)

      let page = template.replace(
        '<div id="root"></div>',
        `<div id="root">${html}</div>`
      )
      page = injectHead(page, head)

      const filePath = url === '/'
        ? path.resolve(root, 'dist/index.html')
        : path.resolve(root, `dist${url}/index.html`)

      writeFile(filePath, page)
      successCount++
      console.log(`   ✓ ${url}`)
    } catch (err) {
      console.error(`   ✗ ${url} — ${err.message}`)
    }
  }

  const sitemap = generateSitemap(routes)
  writeFile(path.resolve(root, 'dist/sitemap.xml'), sitemap)
  console.log(`\n🗺️  Generated sitemap.xml with ${routes.length} URLs`)

  fs.rmSync(path.resolve(root, 'dist/server'), { recursive: true, force: true })

  console.log(`\n✅ Prerendering complete — ${successCount}/${routes.length} pages rendered\n`)

  if (successCount !== routes.length) {
    throw new Error(`Prerender incomplete: ${successCount}/${routes.length} routes rendered`)
  }
}

try {
  await prerender()
} catch (err) {
  console.error('\n❌ Prerender failed:', err)
  process.exit(1)
}
