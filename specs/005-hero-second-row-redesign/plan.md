# Implementation Plan: Hero and Second Row Redesign

**Branch**: `005-hero-second-row-redesign` | **Date**: 2026-12-30 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `specs/005-hero-second-row-redesign/spec.md`

## Summary

Redesign the global header/footer shell and full homepage (`HomeLanding`) to match the L'Écrin Studio mockups in Issue #5:

- Replace the single-bar navy header with a two-tier header (deep-navy utility strip + warm linen nav bar with centered `L'É` monogram and `L'ÉCRIN STUDIO` lockup, keeping `Journal` as the visible label routing to `/articles`).
- Redesign Section 1 into a full-bleed Wix-driven hero (`HeaderTile.topTileMainImage`) with a dark navy scrim, dual CTAs (`EXPLORE THE PORTFOLIO →` and `BOOK A CONSULTATION` → `/contact`), and an overlapping bottom-right `PROVENANCE & ELEVATION` placeholder tile with four material swatches.
- Wire Section 2 (`02 / THE PRACTICE` — `OUR DISCIPLINE`) dynamically to all three `HeaderTile` discipline cards (`image1`–`3`, `*Text`, `*AltTag`, `*Para` sanitized with `stripHtml()`, `*ClientProject`), keeping the section headings static for now.
- Add static Sections 3 (`03 / SELECTED COMMISSIONS` with interactive category filters), 4 (`04 / MATERIALITY` — `THE ATELIER PALETTE`), 5 (`05 / THE JOURNAL` — `ESSAYS & STUDIES`), and 6 (`PRIVATE COMMISSIONS` double gold-bordered navy CTA band) backed by local on-palette SVG mockups.
- Upgrade the global deep-navy `.app-footer` to the 3-column studio layout while preserving `nav[aria-label="Footer navigation"]` and all four existing CMS legal links.

## Technical Context

**Language/Version**: JavaScript (ESNext / JSX) + TypeScript utilities/tests (`tsc --noEmit`)
**Primary Dependencies**: React 18, Vite 6, `react-router-dom` v7, `@tanstack/react-query` v5, `react-helmet-async`, `@wix/sdk` + `@wix/data`
**Storage / CMS**: Wix Headless CMS (`HeaderTile` collection on `L'Ecrin Maison Studio` via `VITE_WIX_CONTENT_CLIENT_ID`; `Blog/Posts` on `Gianna D'Art` via `VITE_WIX_GIANNADART_CLIENT_ID`)
**Testing**: Vitest + React Testing Library (`npx vitest run --coverage --pool=threads`), Playwright E2E (`e2e/`), ESLint, Stylelint, StandardJS (MegaLinter)
**Target Platform**: Cloudflare Workers (static SPA + prerendered SSR HTML + API worker)
**Project Type**: Single-repository React web application (brochure site)
**Performance Goals**: Zero layout shift during Wix CMS load (dimension-matched skeletons), lightweight inline/local SVG mockups, smooth responsive rendering across `320px`–`1440px`
**Constraints**: Bespoke CSS only (no CSS frameworks), SSR-safe (`npm run build:prerender`), no `dangerouslySetInnerHTML`, WCAG 2.1 AA contrast (`>= 4.5:1`), zero e-commerce code
**Scale/Scope**: 1 global shell (`App.jsx`/`App.css`), 1 redesigned homepage (`HomeLanding.jsx`/`HomeLanding.css` + data modules), 14 local SVG mockup assets, updated unit/theme/E2E tests

## Constitution Check

*GATE: Verified before implementation.*

| Principle | Status | Verification / Design Guardrail |
| --- | --- | --- |
| I. Layered Architecture | PASS | `src/services/wixContentService.js` → `src/hooks/useWixHeaderContent.js` → `src/components/HomeLanding.jsx`. Components never import from `services/`. |
| II. Wix Backend & Brochure Scope | PASS | Dual Wix clients stay strictly isolated; no e-commerce/cart/Stripe code added; no server secrets in `VITE_*`. |
| III. Test Coverage Standards | PASS | Maintain floors: Components `>= 80%`, Hooks `>= 85%`, Services `>= 90%`, Utils `= 100%`. New data/UI modules covered by unit tests and Playwright E2E. |
| IV. SSR Compatibility | PASS | No unguarded `window`/`document` access; `stripHtml()` already handles Node SSR; verified by `npm run build:prerender`. |
| V. Security (OWASP) | PASS | Zero `dangerouslySetInnerHTML`; Wix `RICH_TEXT` (`image1Para`–`3Para`) converted to plain text via `stripHtml()` and rendered with JSX interpolation; external links carry `rel="noopener noreferrer"`. |
| VI. Accessibility (WCAG 2.1 AA) | PASS | Single `<h1>` in header brand lockup; contrast verified for every surface/ink pair (see Contrast Tokens below); `aria-pressed` on filter buttons; meaningful `alt` text on all content images. |

### WCAG 2.1 AA Contrast Tokens

- **Top utility strip (`#122438`)**: `--color-gold-light` (`#cbb17e`) on `#122438` = ~8.1:1 (AAA).
- **Main header bar (`#f6f2e7`)**: `--color-header-bar` (`#122438`) nav links on `#f6f2e7` = ~13.9:1 (AAA). Gold accent text (`VISIT MAISON`, `INTERIOR DESIGN & ARCHITECTURE`, card kickers on linen/stone) uses a new accessible antique-bronze token `--color-gold-ink: #7a5c1d` (~5.45:1 on `#f6f2e7`, ~4.6:1 on `#d8d1c4`) instead of raw `#b2945b` (~2.45:1 on linen).
- **Hero overlay**: Full-bleed dark navy gradient scrim (`linear-gradient(95deg, rgb(18 36 56 / 86%) 0%, rgb(18 36 56 / 70%) 50%, rgb(18 36 56 / 42%) 100%)`) guarantees `>= 4.5:1` for linen and light-gold text regardless of Wix hero image brightness.
- **Floating provenance swatches**: Dark charcoal ink (`#1c1e1f`) on light swatches (`LIMEWASH`, `TRAVERTINE`, `BRASS`) and light linen ink (`#f6f2e7`) on dark swatch (`AGED OAK`).
- **Section 6 gold CTA (`ENQUIRE WITH THE ATELIER →`)**: `#122438` ink on `#b2945b` fill = ~5.9:1 (AA).
- **Dark OS mode (`prefers-color-scheme: dark`)**: Homepage linen/stone/navy bands explicitly declare their surface and text colors using invariant palette tokens so text never flips to low-contrast combinations.

## Project Structure

### Documentation (this feature)

```text
specs/005-hero-second-row-redesign/
├── spec.md              # Feature specification
└── plan.md              # This implementation plan
```

### Source Code & Assets Touched

```text
public/images/mock/
├── elevation-commission-042.svg          # New: Hero floating provenance tile placeholder
├── discipline-architecture.svg           # New: Section 2 Card 1 fallback
├── discipline-restoration.svg            # New: Section 2 Card 2 fallback
├── discipline-curation.svg               # New: Section 2 Card 3 fallback
├── commission-manoir.svg                 # New: Section 3 Project 1 mockup
├── commission-belgravia.svg              # New: Section 3 Project 2 mockup
├── commission-cotswolds.svg              # New: Section 3 Project 3 mockup
├── commission-bastide.svg                # New: Section 3 Project 4 mockup
├── material-limewash.svg                 # New: Section 4 Surface 01 mockup
├── material-limestone.svg                # New: Section 4 Surface 02 mockup
├── material-smoked-oak.svg               # New: Section 4 Surface 03 mockup
├── material-aged-brass.svg               # New: Section 4 Surface 04 mockup
├── journal-limewash-room.svg             # New: Section 5 Featured Study mockup
├── journal-georgian-townhouse.svg        # New: Section 5 Study 02 mockup
└── journal-sourcing-provenance.svg       # New: Section 5 Study 03 mockup

src/
├── index.css                             # Add --color-gold-ink and --color-surface-linen tokens
├── App.jsx                               # Two-tier studio header + 3-column studio footer preserving legal nav
├── App.css                               # Header/footer styling, responsive breakpoints, Stylelint-clean
├── data/
│   ├── headerJewelBox.js                 # Normalize hero + 3 dynamic discipline cards (with stripHtml)
│   ├── headerJewelBox.test.js            # Unit tests for 3-card HeaderTile normalization & fallbacks
│   └── homeShowcase.js                   # Static data for floating card + Sections 3, 4, 5
├── components/
│   ├── HomeLanding.jsx                   # Sections 1–6 (hero, dynamic disciplines, commissions, materiality, journal, CTA)
│   ├── HomeLanding.css                   # Responsive styling for Sections 1–6
│   └── HomeLanding.test.jsx              # Unit tests for all 6 sections, loading states, & category filters
└── App.test.jsx                          # Updated header/footer shell tests

tests/
└── brand-theme.test.js                   # Updated CSS/JSX/HeaderTile contract assertions

e2e/
├── home.spec.ts                          # Updated homepage assertions (Sections 1–7)
├── responsive-shell.spec.ts              # Updated header lockup & 320px–1280px overlap/scroll checks
├── articles.spec.ts                      # Updated header link text ('Journal' -> /articles)
├── about.spec.ts                         # Updated header brand & nav link checks
├── accessibility.spec.ts                 # Verify single h1, image alts, focusable CTAs
└── footer-pages.spec.ts                  # Preserved: verifies all 4 legal footer links unchanged
```

**Structure Decision**: Keep existing `wixContentService.js` and `useWixHeaderContent.js` signatures unchanged so existing hook/service tests remain backward-compatible. Place static showcase data in `src/data/homeShowcase.js` so future Wix CMS migrations for Sections 3–5 only swap data sources without rewriting layout components. Keep existing `public/images/brand-wordmark*.png`, `public/images/logo-seal*.svg`, and older mock SVGs on disk to avoid breaking any existing references.

## Detailed Implementation Phases

### Phase 1: Data Normalization & Local Mockup Assets

1. **Create 15 lightweight on-palette SVG placeholders** in `public/images/mock/` using official brand palette hex codes (`#122438`, `#2a332e`, `#b2945b`, `#d8d1c4`, `#efe9dc`, `#f6f2e7`) with clean architectural/material vector geometry and no external image references.
2. **Update `src/data/headerJewelBox.js`** (StandardJS formatting: 2-space indent, single quotes, no semicolons, space before function parens):
   - Import `{ resolveWixImageUrl, stripHtml }` from `../utils/helpers`.
   - Export `DEFAULT_HEADER_JEWEL_BOX` with `description`, `heroImage`, `heroImageAlt`, `disciplines` (3 default cards matching Issue #5 copy and local fallback SVGs), and `isFromWix: false`.
   - Add `cleanRichText (value, fallback)` that converts Wix `RICH_TEXT` strings via `stripHtml(value)` and falls back cleanly if blank.
   - Update `normalizeHeaderJewelBox (items)` to select the first `PUBLISHED` (or unversioned) row and map:
     - `heroImage` (`topTileMainImage`), `heroImageAlt` (`topTileImage1AltText`), `description` (`description`)
     - `disciplines[0]` (`01`, `image1`, `image1AltTag`, `image1Text`, `image1Para`, `image1ClientProject`)
     - `disciplines[1]` (`02`, `image2`, `image2AltTag`, `image2Text`, `image2Para`, `image2ClientProject`)
     - `disciplines[2]` (`03`, `image3`, `image3AltTag`, `image3Text`, `image3Para`, `image3ClientProject`)
     - `isFromWix: true`
3. **Create `src/data/homeShowcase.js`** (StandardJS formatting) exporting:
   - `FLOATING_PROVENANCE_CARD` (`kicker`, `commissionNumber`, `image`, `imageAlt`, `swatches`)
   - `COMMISSION_CATEGORIES` (`ALL`, `RESIDENTIAL`, `HISTORIC RESTORATION`, `ARCHITECTURE`, `CURATION`)
   - `SELECTED_COMMISSIONS` (4 projects with `id`, `category`, `meta`, `title`, `subtitle`, `image`, `imageAlt`, `featured`)
   - `ATELIER_MATERIALS` (4 surfaces with `number`, `title`, `description`, `image`, `imageAlt`)
   - `JOURNAL_STUDIES` (featured study + 2 secondary studies with `meta`, `title`, `excerpt`, `image`, `imageAlt`, `to: '/articles'`)

### Phase 2: Global Shell (`src/index.css`, `src/App.jsx`, `src/App.css`)

1. **`src/index.css`**:
   - Retain all 5 official swatches and existing tokens.
   - Add `--color-gold-ink: #7a5c1d;` (WCAG AA gold text on linen/stone) and `--color-surface-linen: #f6f2e7;`.
2. **`src/App.jsx`**:
   - Render `.app-announcement-bar` (`BESPOKE INTERIOR ARCHITECTURE · HISTORIC RESTORATIONS · LONDON & COTSWOLDS`) inside `<header className="app-header">`.
   - Render `.app-header-bar` with:
     - Hamburger button `.nav-toggle` (`aria-expanded`, `aria-controls="primary-nav"`).
     - Left `<nav id="primary-nav" className="app-nav app-nav-left" aria-label="Primary navigation">`: `SectionLink` to `selected-commissions` (`Projects`), `SectionLink` to `our-discipline` (`Services`), `Link` to `/about` (`The Practice`).
     - Center `<Link to="/" className="app-header-brand" aria-label="L'Écrin Studio">`: compact circular monogram emblem (`L'É`, `aria-hidden="true"`) + `<h1 className="brand-wordmark-heading">L'Écrin Studio</h1>` + `<span className="brand-subtitle">Interior Design &amp; Architecture</span>`.
     - Right `<nav className="app-nav app-nav-right" aria-label="Site navigation">`: `Link` to `/articles` (`Journal`), `Link` to `/contact` (`Enquire`), external `<a href="https://www.lecrinmaison.co.uk/" target="_blank" rel="noopener noreferrer" className="nav-accent-link">Visit Maison</a>`.
   - On `/`, avoid rendering empty vertical padding around `<Outlet />` (`HomePage` returns `null`) by conditionally applying a compact class on `.app` or rendering `.app` wrapper cleanly only for inner routes while keeping `<footer className="app-footer">` full-bleed across all routes.
   - Update `<footer className="app-footer">` to render:
     - 3-column studio grid (`.footer-studio-grid`): `L'ÉCRIN STUDIO` blurb + division line; `PRACTICE` links (`Selected Commissions`, `Our Discipline`, `The Atelier Palette`, `The Journal`); `ENQUIRIES` (`studio@lecrinstudio.co.uk`, `By private appointment only`, `Book a Consultation` → `/contact`).
     - Preserved `<nav className="footer-nav" aria-label="Footer navigation">` containing all 4 CMS legal links (`/terms-and-conditions`, `/privacy`, `/returns-policy`, `/contact`).
     - Bottom bar with copyright (`© 2026 L'ÉCRIN STUDIO`) and locations (`LONDON · COTSWOLDS · NORMANDY · PROVENCE`).
3. **`src/App.css`**:
   - Style the two-tier header, linen background, hairline gold border, monogram lockup, accessible gold accent link, responsive breakpoints (`>= 1181px`, `641px–1180px`, `<= 640px`), and full-bleed 3-column deep-navy footer.
   - Follow Stylelint ordering (`no-descending-specificity`, `width <= Npx`, `rgb(r g b / a%)`).

### Phase 3: Homepage Redesign (`src/components/HomeLanding.jsx`, `src/components/HomeLanding.css`)

1. **Section 1 — Hero (`.home-hero`)**:
   - Full-bleed background `<img>` (or `.header-hero-skeleton` when `headerLoading` is `true`) with dark navy scrim overlay.
   - Left column: `01 / THE ATELIER`, `<h2>L'ÉCRIN STUDIO</h2>`, discipline sub-kicker, italic tagline, and button group (`EXPLORE THE PORTFOLIO →` via `SectionLink` to `selected-commissions`, `BOOK A CONSULTATION` via `Link` to `/contact`).
   - Bottom-right overlapping `.provenance-card` (`PROVENANCE & ELEVATION`, `COMMISSION NO. 042`, placeholder elevation `<img>`, and 2×2 swatch grid for `LIMEWASH`, `TRAVERTINE`, `AGED OAK`, `BRASS`).
2. **Section 2 — Our Discipline (`.discipline-section`, `id="our-discipline"`)**:
   - Warm linen canvas (`#f6f2e7`) with top clearance accommodating the overlapping hero card on desktop.
   - Static header row: left `02 / THE PRACTICE` + `<h2>OUR DISCIPLINE</h2>`, right intro blurb.
   - 3-column `.discipline-grid` rendering `content.disciplines` (or 3 `.discipline-card-skeleton` cards when `headerLoading` is `true`), each showing cover image, gold italic index (`01`–`03`), serif heading (`<h3>`), sanitized paragraph, hairline divider, and `CLIENT PROJECT: ...` line.
3. **Section 3 — Selected Commissions (`.commissions-section`, `id="selected-commissions"`)**:
   - Warm stone (`#d8d1c4`) band with header row (`03 / SELECTED COMMISSIONS`, `<h2>SPACES OF QUIET PERMANENCE</h2>`) and interactive category filter pills (`useState('ALL')`, `type="button"`, `aria-pressed`).
   - Asymmetric 2×2 showcase grid (wide featured first card + narrow tall second card on row 1 when unfiltered, balanced 2-column grid on row 2 and filtered states) with `VIEW MONOGRAPH →` links to `/contact`.
4. **Section 4 — Materiality (`.materiality-section`, `id="materiality"`)**:
   - Warm linen (`#f6f2e7`) band with `04 / MATERIALITY`, `<h2>THE ATELIER PALETTE</h2>`, right intro copy, and 4 portrait surface cards (`SURFACE 01`–`04`).
5. **Section 5 — The Journal (`.journal-section`, `id="journal-preview"`)**:
   - Warm stone (`#d8d1c4`) band with `05 / THE JOURNAL`, `<h2>ESSAYS &amp; STUDIES</h2>`, right intro copy, and asymmetric 2-column grid (large featured study card left + 2 stacked horizontal study cards right), all linking to `/articles`.
6. **Section 6 — Private Commissions (`.commissions-cta-section`)**:
   - Full-bleed deep navy (`#122438`) band with centered double gold-bordered `.commissions-cta-frame`, `PRIVATE COMMISSIONS`, `<h2>INITIATE A PRIVATE COMMISSION</h2>`, archive copy, gold CTA `ENQUIRE WITH THE ATELIER →` (`/contact`), and `VISIT L'ÉCRIN MAISON ARCHIVE →` (`https://www.lecrinmaison.co.uk/`).

### Phase 4: Unit, Theme, and E2E Test Updates

1. Update `src/data/headerJewelBox.test.js` for all 3 dynamic discipline cards, `RICH_TEXT` HTML stripping (`<p class="font_8">`), `image*ClientProject`, and field-by-field fallbacks.
2. Update `src/components/HomeLanding.test.jsx` to cover hero rendering, loading skeletons (hero + 3 discipline cards), dynamic Wix disciplines, Section 3 category filter interaction, Section 4 surfaces, Section 5 Journal links, and Section 6 CTAs.
3. Update `src/App.test.jsx` for the two-tier `L'Écrin Studio` header (`Journal` → `/articles`, `The Practice` → `/about`, `Visit Maison`, no cart controls) and 3-column studio footer + preserved legal nav.
4. Update `tests/brand-theme.test.js` for the new header, hero, 3-card `HeaderTile` field mappings, and studio footer tokens/rules.
5. Update Playwright E2E specs (`e2e/home.spec.ts`, `e2e/responsive-shell.spec.ts`, `e2e/articles.spec.ts`, `e2e/about.spec.ts`) and verify `e2e/accessibility.spec.ts` and `e2e/footer-pages.spec.ts` pass cleanly.

## Verification Plan

Run all checks after implementation and before committing:

```powershell
npm run lint
npm run typecheck
npx vitest run --coverage --pool=threads
npm run build:prerender
$env:PLAYWRIGHT_PORT = '5181'; npx playwright test --project=chromium-desktop
```

Verify live visual rendering against the running Vite dev server at `http://localhost:3003/` with live Wix `HeaderTile` data from `L'Ecrin Maison Studio`.

## Risks and Mitigations

- **StandardJS linter in MegaLinter**: `src/data/headerJewelBox.js`, `src/data/homeShowcase.js`, `src/data/headerJewelBox.test.js`, and `tests/brand-theme.test.js` are checked by `JAVASCRIPT_STANDARD`. Format them strictly with 2-space indent, single quotes, no semicolons, and space before function parens.
- **Stylelint rules**: Keep all lower-specificity `a` rules above `:hover`/`:focus-visible` rules (`no-descending-specificity`), use modern media syntax (`width <= 900px`), and use `rgb(r g b / a%)` color notation.
- **Responsive header overlap (`e2e/responsive-shell.spec.ts`)**: Test every intermediate width (`1280`, `1220`, `1181`, `1180`, `1100`, `1024`, `900`, `768`, `641`, `640`, `320`) to guarantee zero overlap between the center brand lockup and left/right nav links.
- **Private repo link checking (`SPELL_LYCHEE`)**: Avoid unignored private GitHub URLs or nonexistent domain links in markdown files.

## Complexity Tracking

No constitution violations. All changes stay within the existing React + Vite + bespoke CSS + Wix layered architecture.
