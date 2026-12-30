# Components Module

## Overview
`src/components/` provides reusable UI presentation and interaction components for the brochure frontend. All components enforce PropTypes validation, semantic HTML5 structure, responsive layout styling, and accessibility standards.

## Interface
- `ArticleCategoryTags`: Component in [`ArticleCategoryTags.jsx`](./ArticleCategoryTags.jsx). Clickable SVG-tagged category pills for filtering articles.
- `HomeLanding`: Component in [`HomeLanding.jsx`](./HomeLanding.jsx). Editorial hero and curator's-note archive band wired to Wix `HeaderJewelBox`.
- `ImageModal`: Component in [`ImageModal.jsx`](./ImageModal.jsx). Fullscreen lightbox image viewer with keyboard navigation.
- `Pagination`: Component in [`Pagination.jsx`](./Pagination.jsx). Sliding 5-page window pagination controls (used by the articles archive).
- `SectionLink`: Component in [`SectionLink.jsx`](./SectionLink.jsx). Hash-aware section link with smooth scroll on the home route.
- `WixRichContent`: Component in [`WixRichContent.jsx`](./WixRichContent.jsx). Safe renderer for Wix Ricos rich content JSON trees.

## Invariants
- Prop validation is strictly enforced across components via `prop-types`.
- Modal components dismiss on `Escape` and restore focus cleanly.

## Verification
- Run: `npm test`
