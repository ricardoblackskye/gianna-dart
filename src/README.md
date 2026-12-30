# Source Root (`src/`)

## Overview
`src/` encapsulates the client-side single page application and server-side rendering (SSR) frontend for the Gianna D'Art headless brochure website. Built with React 18, Vite 6, React Router 7, and TanStack React Query, it coordinates layout shells, route navigation, and dual headless Wix content integrations.

## Interface
- `<App />`: Root application component and layout in [`App.jsx`](./App.jsx). Provides the brochure header, responsive navigation, `HomeLanding` on `/`, `<Outlet />`, and footer.
- `main.jsx`: Browser DOM entrypoint in [`main.jsx`](./main.jsx) mounting `<App />` within `StrictMode`, `QueryClientProvider`, `HelmetProvider`, and `BrowserRouter`.
- `render(url)`, `fetchArticles`: SSR prerender entrypoint in [`entry-server.jsx`](./entry-server.jsx) utilized by `scripts/prerender.mjs` for static route pre-rendering.
- `RouterWrapper`, `createRouterWrapper(initialEntries)`, `createQueryWrapper()`: Test harness wrappers in [`test-utils.jsx`](./test-utils.jsx).
- Vitest configuration and global DOM stubs in [`test-setup.ts`](./test-setup.ts).
- Subdirectory contracts:
  - [components/](./components/README.md): Reusable UI presentation and modal components.
  - [hooks/](./hooks/README.md): React hooks managing Wix CMS state and caching.
  - [pages/](./pages/README.md): Route view components mounted under React Router.
  - [services/](./services/README.md): Dual Wix Headless SDK adapters and contact form client.
  - [utils/](./utils/README.md): Pure helpers for article normalization, slug generation, and JSON-LD schema builders.
  - [test-utils/](./test-utils/README.md): Strongly typed fixture generators and test helpers.

## Invariants
- SSR Safety: All browser API access (`window`, `document`, `localStorage`) is guarded by `typeof window !== 'undefined'` checks.
- Layered Architecture: `services/` → `hooks/` → `components/` & `pages/`.

## Verification
- Run: `npm test`
