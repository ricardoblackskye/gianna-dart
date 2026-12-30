# Wix Headless Integration

This brochure site connects to **two distinct headless Wix sites** so content managed in the new headless Wix site stays cleanly separated from articles and other content pulled from the existing Gianna D'Art Wix site.

## 1. Primary (New) Headless Wix Site

- **Frontend env var:** `VITE_WIX_CONTENT_CLIENT_ID`
- **Backend (Cloudflare Worker / local dev) env var:** `WIX_CONTENT_CLIENT_ID`
- **Service helpers (`src/services/wixContentService.js`):**
  - `fetchCollection(collectionId)`
  - `fetchHeaderJewelBox()` → `HeaderJewelBox`
  - `fetchAboutUs()` → `AboutUs`
  - `fetchAboutLEcrinMaison()` → `AboutLEcrinMaison`
  - `fetchFooterPages()` → `FooterPages`
- **Contact Form API (`api/wix-contact.js`):**
  - `POST /api/wix-contact` validates payload fields, generates a Wix visitor token using `WIX_CONTENT_CLIENT_ID`, and submits to Wix Form Submissions v4.

## 2. Existing Gianna D'Art Wix Site

- **Frontend env var:** `VITE_WIX_GIANNADART_CLIENT_ID`
- **Backend placeholder var (`wrangler.jsonc` / `.env.example`):** `WIX_GIANNADART_CLIENT_ID`
- **Service helpers (`src/services/wixContentService.js`):**
  - `fetchGiannaDartCollection(collectionId)` — generic query helper for pulling any CMS collection from the existing Gianna D'Art Wix site.
  - `fetchArticles()` — paginates `Blog/Posts` (`limit(50)` so Wix includes `richContent`), powering `/articles` and `/articles/:slug`.
  - `fetchArticleCategories()` — paginates `Blog/Categories` (`limit(50)`).

## Environment Configuration

See `.env.example` for local development variables and `wrangler.jsonc` for Cloudflare Workers `vars` configuration. Never commit `.env` or `.env.local` files or secret values.
