# Pages Module

## Overview
`src/pages/` provides the top-level route views rendered within the application's root layout `<Outlet />`. Each page manages its respective route parameters, query strings, and document head SEO metadata via `react-helmet-async`.

## Interface
- `HomePage`: Component in [`HomePage.jsx`](./HomePage.jsx). Home route slot rendered beneath `HomeLanding` at `/`.
- `AboutPage`: Component in [`AboutPage.jsx`](./AboutPage.jsx). CMS-driven company and team page querying `AboutLEcrinMaison` and `AboutUs`. Mounted at `/about`.
- `ArticlesPage`: Component in [`ArticlesPage.jsx`](./ArticlesPage.jsx). Articles index with featured latest article, category filtering, and paginated archive querying the existing Gianna D'Art Wix site. Mounted at `/articles`.
- `ArticleDetailPage`: Component in [`ArticleDetailPage.jsx`](./ArticleDetailPage.jsx). Individual article detail view with breadcrumbs and category navigation. Mounted at `/articles/:slug`.
- `ContactPage`: Component in [`ContactPage.jsx`](./ContactPage.jsx). Accessible enquiry form submitting to `/api/wix-contact`. Mounted at `/contact`.
- `FooterContentPage`: Component in [`FooterContentPage.jsx`](./FooterContentPage.jsx). CMS-driven policy/legal pages (`Terms and Conditions`, `Privacy`, `Returns Policy`).
- `ArchitecturePage`: Component in [`ArchitecturePage.jsx`](./ArchitecturePage.jsx). Interactive architecture documentation viewer parsing `ARCHITECTURE.md` and rendering Mermaid diagrams. Mounted at `/architecture`.
- `ReleasenotesPage`: Component in [`ReleasenotesPage.jsx`](./ReleasenotesPage.jsx). Formatted changelog view rendering repository `releasenotes.md`. Mounted at `/releasenotes`.

## Invariants
- Every route updates page title, canonical link, and metadata via `<Helmet>`.
- Single `<h1>` accessibility is preserved across all routes (owned by the header brand wordmark).

## Verification
- Run: `npm test`
