# Gianna D'Art Headless Website

## System Overview
A headless brochure web application built with React 18, Vite 6, React Router 7, and TanStack React Query, deployed on **Cloudflare Workers** with build-time SSR pre-rendering and dual headless Wix content integrations.

The system features:
- **Dual Headless Wix Content Sources**:
  - **Primary (new) headless Wix site** (`VITE_WIX_CONTENT_CLIENT_ID` / `WIX_CONTENT_CLIENT_ID`): powers CMS pages (`HeaderJewelBox`, `AboutUs`, `AboutLEcrinMaison`, `FooterPages`) and Contact Form submissions (`/api/wix-contact`).
  - **Existing Gianna D'Art Wix site** (`VITE_WIX_GIANNADART_CLIENT_ID`): powers `/articles` and `/articles/:slug` (`Blog/Posts`, `Blog/Categories`) and any additional CMS collections pulled from the existing site via `fetchGiannaDartCollection`.
- **Cloudflare Workers API Proxy Layer**: `worker/index.js` serves static assets via `ASSETS` and routes `/api/wix-contact` and `/api/testapi` through `worker/vercelAdapter.js` to `api/`.
- **SSR Pre-rendering**: Build-time static generation (`scripts/prerender.mjs`) for brochure routes (`/`, `/about`, `/articles`, `/contact`, `/terms-and-conditions`, `/privacy`, `/returns-policy`) and `dist/sitemap.xml`.

## Subdirectories & System Boundaries
- **[api/](./api/README.md)**: Serverless API handlers (`/api/wix-contact`, `/api/testapi`) invoked by the Cloudflare Worker.
- **[scripts/](./scripts/README.md)**: Build and automation tooling, including SSR pre-rendering (`prerender.mjs`) and PR review scripts (`pr-reviewer.js`).
- **[src/](./src/README.md)**: Frontend SPA and SSR entrypoint (`main.jsx`, `entry-server.jsx`), components, hooks, services, pages, and utilities.
- **worker/**: Cloudflare Module Worker entrypoint (`worker/index.js`) and Fetch-to-Vercel request/response adapter (`worker/vercelAdapter.js`).

## Local Development

Copy `.env.example` to `.env.local` and supply your Wix headless Client IDs:

```bash
npm ci
npm run dev
```

## Verification & Quality Gates

```bash
npm run lint
npm run typecheck
npx vitest run --coverage
npm run build:prerender
npm run test:e2e
```
