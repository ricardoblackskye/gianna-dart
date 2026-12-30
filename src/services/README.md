# Services Module

## Overview
`src/services/` encapsulates all network communication with the two headless Wix sites (`@wix/sdk` + `@wix/data`) and the Cloudflare Worker API proxy (`/api/wix-contact`).

## Interface
- [`wixContentService.js`](./wixContentService.js):
  - **Primary (new) headless Wix site** (`VITE_WIX_CONTENT_CLIENT_ID`): `fetchCollection(collectionId)`, `fetchAboutUs()`, `fetchAboutLEcrinMaison()`, `fetchFooterPages()`, `fetchHeaderJewelBox()`.
  - **Existing Gianna D'Art Wix site** (`VITE_WIX_GIANNADART_CLIENT_ID`): `fetchGiannaDartCollection(collectionId)`, `fetchArticles()`, `fetchArticleCategories()`.
- [`contactService.js`](./contactService.js): `submitContactForm(payload)` posting validated enquiries to `/api/wix-contact`.

## Invariants
- The two Wix headless sites use strictly separate Client ID environment variables and never fall back across sites.
- Components and pages never import Wix SDK modules directly; all external calls live in `src/services/`.

## Verification
- Run: `npm test`
