# Architecture Overview

## 1. High-Level System

```mermaid
flowchart LR
  Browser["Browser"]
  Worker["Cloudflare Worker\n(worker/index.js)"]
  Assets["Cloudflare Static Assets\n(./dist)"]
  ContactAPI["api/wix-contact.js"]
  NewWix["New Headless Wix Site\n(VITE_WIX_CONTENT_CLIENT_ID)"]
  GiannaWix["Existing Gianna D'Art Wix Site\n(VITE_WIX_GIANNADART_CLIENT_ID)"]

  Browser -->|"Static + SPA routes"| Worker --> Assets
  Browser -->|"POST /api/wix-contact"| Worker --> ContactAPI --> NewWix
  Browser -->|"CMS collections"| NewWix
  Browser -->|"Articles (Blog/Posts & Categories)"| GiannaWix
```

## 2. Layered Frontend Architecture

All frontend code follows the three-layer pattern:
- **`src/services/`**: External API calls (`wixContentService.js`, `contactService.js`).
- **`src/hooks/`**: React Query state and loading/error orchestration (`useWixContent.js`, `useWixHeaderContent.js`).
- **`src/components/` & `src/pages/`**: Presentation and routing.

## 3. URL Routing

```mermaid
flowchart LR
  root["/"] --> HomePage
  root --> about["/about"] --> AboutPage
  root --> articles["/articles"] --> ArticlesPage
  root --> articleDetail["/articles/:slug"] --> ArticleDetailPage
  root --> contact["/contact"] --> ContactPage
  root --> footer["/terms-and-conditions, /privacy, /returns-policy"] --> FooterContentPage
  root --> arch["/architecture"] --> ArchitecturePage
  root --> notes["/releasenotes"] --> ReleasenotesPage
```

## 4. SEO & Pre-rendering

- `scripts/prerender.mjs` builds both client and SSR bundles (`src/entry-server.jsx`), renders static HTML for all brochure routes (and discovered `/articles/:slug` pages when `VITE_WIX_GIANNADART_CLIENT_ID` is available), and generates `dist/sitemap.xml`.
- `src/utils/structuredData.ts` emits `Organization`, `WebSite`, and `BreadcrumbList` JSON-LD metadata via `react-helmet-async`.

## 5. State Management Summary

| Scope | Mechanism | What it holds |
| --- | --- | --- |
| App-wide | TanStack `QueryClient` + `useWixHeaderContent` | Cached Wix CMS responses and home editorial header content |
| Page-local | `useWixContent`, React Router `useSearchParams`, `useState` | Page CMS data, `/articles?category=` filter, pagination, and contact form state |
