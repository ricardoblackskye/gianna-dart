# Implementation Plan: Content Removals and Selected Commissions Live Wire-Up

**Branch**: `006-commissions-and-removals` | **Date**: 2026-12-31 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `specs/006-commissions-and-removals/spec.md`

## Summary

Deliver GitHub Issues #6 and #7 on a single clean branch off `main`:

- **Issue #6:** Remove the floating `Provenance & Elevation` tile from Section 1 (`.home-hero`), simplify `.home-hero-inner` layout and Section 2 top padding, and remove the right-hand introductory paragraph from Section 2 (`#our-discipline`).
- **Issue #7:** Wire Section 3 (`#selected-commissions`) live to Wix CMS `SelectedCommissions` via `wixContentService.js` → `selectedCommissions.js` → `useWixCommissions.js` → `HomeLanding.jsx`, add subtle card hover lift and image flex/scale transitions, and build an accessible focus-trapped `<CommissionModal />` dialog matching the monograph mockup with `/contact?subject=...` pre-fill support.

## Technical Context

**Language/Version**: JavaScript (ESNext / JSX) + TypeScript utilities/tests (`tsc --noEmit`)
**Primary Dependencies**: React 18, Vite 6, `react-router-dom` v7, `@tanstack/react-query` v5, `@wix/sdk` + `@wix/data`
**Storage / CMS**: Wix Headless CMS (`SelectedCommissions` collection on `L'Ecrin Maison Studio` via `VITE_WIX_CONTENT_CLIENT_ID`, `read: ANYONE`, `DRAFT_ITEMS` plugin enabled)
**Testing**: Vitest + React Testing Library (`npx vitest run --coverage --pool=threads`), Playwright E2E (`e2e/`), ESLint (with StandardJS parity rules), CSS Stylelint guardrails (`tests/lint-config.test.js`)
**Target Platform**: Cloudflare Workers (static SPA + prerendered SSR HTML + API worker)
**Constraints**: Layered architecture (`services/` → `hooks/` → components), bespoke CSS only, SSR-safe, zero `dangerouslySetInnerHTML`, WCAG 2.1 AA modal focus trap & contrast, `prefers-reduced-motion` support

## Constitution Check

*GATE: Verified before implementation.*

| Principle | Status | Verification / Design Guardrail |
| --- | --- | --- |
| I. Layered Architecture | PASS | `fetchSelectedCommissions()` in `src/services/wixContentService.js` → `useWixCommissions()` in `src/hooks/useWixCommissions.js` → `App.jsx` / `HomeLanding.jsx` / `CommissionModal.jsx`. Components never import services directly. |
| II. Wix Backend & Brochure Scope | PASS | Uses primary headless `VITE_WIX_CONTENT_CLIENT_ID` client; dual-site separation unchanged; zero e-commerce code. |
| III. Test Coverage Standards | PASS | Every new/modified service, data module, hook, and component ships with TDD unit tests maintaining Components `>= 80%`, Hooks `>= 85%`, Services `>= 90%`, Utils `= 100%`. |
| IV. SSR Compatibility | PASS | Modal `keydown` listener and `document.body.style.overflow` lock run strictly inside `useEffect` with `typeof document !== 'undefined'` guards; verified by `npm run build:prerender`. |
| V. Security (OWASP) | PASS | Zero `dangerouslySetInnerHTML`; `fullDescription` sanitized via `stripHtml()`; `palette1`–`palette4` validated against `/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i` before styling swatches. |
| VI. Accessibility (WCAG 2.1 AA) | PASS | Modal implements `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, focus trap, `Escape`/backdrop close, and focus restoration to trigger button; hover animations disabled under `prefers-reduced-motion: reduce`; contrast `>= 4.5:1`. |

## Project Structure

### Documentation (this feature)

```text
specs/006-commissions-and-removals/
├── spec.md              # Feature specification
└── plan.md              # This implementation plan
```

### Source Code & Tests Touched

```text
src/
├── services/
│   ├── wixContentService.js              # Add fetchSelectedCommissions()
│   └── wixContentService.test.js         # Test fetchSelectedCommissions()
├── data/
│   ├── selectedCommissions.js            # New (StandardJS): defaults & Wix SelectedCommissions normalizer
│   ├── selectedCommissions.test.js       # New (StandardJS): unit tests for normalization, sorting, palette, fallbacks
│   ├── homeShowcase.js                   # Remove FLOATING_PROVENANCE_CARD; re-export or reference defaults cleanly
│   └── homeShowcase.test.js              # Update for Issue #6 removal
├── hooks/
│   ├── useWixCommissions.js              # New: TanStack Query hook mirroring useWixHeaderContent
│   └── useWixCommissions.test.js         # New: unit tests for loading, live data, unconfigured, error/empty fallbacks
├── components/
│   ├── CommissionModal.jsx               # New: accessible focus-trapped monograph dialog
│   ├── CommissionModal.css               # New: Stylelint-clean modal styling matching mockup
│   ├── CommissionModal.test.jsx          # New: unit tests for content, focus trap, Escape, backdrop, CTA link
│   ├── HomeLanding.jsx                   # Remove provenance card & Sec 2 intro; wire live commissions + modal
│   ├── HomeLanding.css                   # Remove provenance styles; tighten spacing; add card hover lift + image scale
│   └── HomeLanding.test.jsx              # Update for Issue #6 removals & Issue #7 live commissions/modal/skeletons
├── pages/
│   ├── ContactPage.jsx                   # Pre-fill subject from optional ?subject= query param
│   └── ContactPage.test.jsx              # Test ?subject= pre-fill behavior
├── App.jsx                               # Call useWixCommissions({ enabled: isHome }) and pass to HomeLanding
└── App.test.jsx                          # Verify commissions props wired into HomeLanding

tests/
└── brand-theme.test.js                   # Update contracts (no provenance-card; SelectedCommissions wiring)

e2e/
└── home.spec.ts                          # Verify Issue #6 removals + Issue #7 modal open, metadata, Escape, CTA
```

## Detailed Implementation Phases (Superpowers TDD + Subagents)

### Task 1: Service, Normalizer, and Hook Layer (TDD)
1. **`src/services/wixContentService.js` + `.test.js`**:
   - Add `fetchSelectedCommissions()` calling `fetchCollection('SelectedCommissions')`.
2. **`src/data/selectedCommissions.js` + `.test.js`** (StandardJS!):
   - Define `DEFAULT_SELECTED_COMMISSIONS` (4 full records with curated fallback images, metadata, `fullDescription`, and material palette swatches).
   - Implement `normalizeSelectedCommissions (items)`:
     - Filter to published or unversioned items (skip `DRAFT`).
     - Sort ascending by `_createdDate` (handling `{ $date: string }` or ISO string) so `The Manoir Restoration` is first, followed by `Belgravia Townhouse`, `Cotswolds Stone Orangery`, and `Provencal Bastile`.
     - Parse `year` from `title` (4-digit year after `·`, fallback `'—'`).
     - Normalize `scope` → filter `category` (`RESIDENTIAL`, `HISTORIC RESTORATION` for both `historic restoration` and `historical restoration`, `ARCHITECTURE`, `CURATION`).
     - Strip HTML from `fullDescription` via `stripHtml()`.
     - Extract valid hex colors from `palette1`–`palette4` (and optional `palette1Label`–`palette4Label`, defaulting label to uppercase hex code).
     - Resolve `mainImage` via `resolveWixImageUrl()` with per-slot local SVG fallback.
     - Build `subtitle` as `${location} — ${smallDescription}` when both exist.
     - Mark index 0 as `featured: true`.
3. **`src/hooks/useWixCommissions.js` + `.test.js`**:
   - Mirror `useWixHeaderContent.js`: return `DEFAULT_SELECTED_COMMISSIONS` synchronously when `VITE_WIX_CONTENT_CLIENT_ID` is unset or `enabled` is false; return `{ commissions: null, commissionsLoading: true, commissionsError: null }` while pending; fall back to `DEFAULT_SELECTED_COMMISSIONS` on error or empty/draft-only rows.
4. **`src/data/homeShowcase.js` + `.test.js`**:
   - Remove `FLOATING_PROVENANCE_CARD` (Issue #6). Keep `COMMISSION_CATEGORIES`, `ATELIER_MATERIALS`, and `JOURNAL_STUDIES`.

### Task 2: Accessible Monograph Modal (`CommissionModal`) & Contact Subject Pre-Fill (TDD)
1. **`src/components/CommissionModal.jsx` + `CommissionModal.css` + `CommissionModal.test.jsx`**:
   - Renders only when `commission` is truthy.
   - Implements `role="dialog"`, `aria-modal="true"`, `aria-labelledby="commission-modal-title"`.
   - Focuses close button on open, traps `Tab` / `Shift+Tab` inside modal focusables, closes on `Escape` or backdrop click, locks `document.body.style.overflow = 'hidden'` (restoring prior value on unmount/close), and calls `onClose()`.
   - Layout matches the Issue #7 mockup: full-width top image with top-right square close button, warm linen body, gold-ink kicker (`commission.meta`), serif `<h2>` (`commission.title`), hairline-bordered 4-column metadata strip (`LOCATION`, `YEAR`, `AREA`, `SCOPE`), sanitized `fullDescription` paragraph, `MATERIAL PALETTE` 4-chip grid, bottom hairline divider, and deep-navy CTA `<Link to={/contact?subject=...}>Enquire About a Similar Commission</Link>`.
   - Strictly Stylelint-clean (shorthand properties, `rgb(r g b / a%)`, modern `@media (width <= 640px)`, ascending selector specificity).
2. **`src/pages/ContactPage.jsx` + `ContactPage.test.jsx`**:
   - Read `useSearchParams()` and initialize `values.subject` from `searchParams.get('subject') || ''` so clicking `Enquire About a Similar Commission` pre-populates the Subject input cleanly.

### Task 3: Issue #6 Removals & Issue #7 Homepage Wiring (`App.jsx`, `HomeLanding.jsx`, `HomeLanding.css`) (TDD)
1. **`src/App.jsx` + `src/App.test.jsx`**:
   - Call `useWixCommissions({ enabled: isHome })` and pass `commissions` and `commissionsLoading` into `<HomeLanding />`.
2. **`src/components/HomeLanding.jsx` + `HomeLanding.css` + `HomeLanding.test.jsx`**:
   - **Issue #6:** Remove `<aside className="provenance-card">` and its CSS rules; simplify `.home-hero-inner` to single-column editorial layout; tighten `.discipline-section` top padding; remove Section 2's `.section-intro` paragraph.
   - **Issue #7:** Wire Section 3 to `commissions` and `commissionsLoading` (rendering 4 shimmer skeleton cards while loading); add hover lift (`transform: translateY(-6px)`, elevated shadow) on `.commission-card` and gentle image flex (`transform: scale(1.04)`) on `.commission-card:hover .commission-card-media img` (disabled under `@media (prefers-reduced-motion: reduce)`); change `View Monograph →` to `<button type="button" className="commission-link">` opening `<CommissionModal />`, storing the triggering button ref and restoring focus to it on close.
   - Keep `HomeLanding.css` 100% compliant with `tests/lint-config.test.js` Stylelint guardrails (`no-descending-specificity`, shorthand `gap`, `rgb(r g b / a%)`, `width <= Npx`).

### Task 4: Contract Tests, Playwright E2E, Whole-Branch Review & Full Verification
1. Update `tests/brand-theme.test.js` (StandardJS!) to assert `.provenance-card` is removed, `SelectedCommissions` wiring exists (`fetchSelectedCommissions`, `mainImage`, `fullDescription`, `stripHtml`, zero `dangerouslySetInnerHTML`), and `CommissionModal` is wired.
2. Update `e2e/home.spec.ts` to verify `.provenance-card` and the removed Section 2 paragraph are absent, Section 3 category filtering works, clicking `View Monograph` opens the monograph modal with metadata and palette swatches, `Escape` closes it, and `Enquire About a Similar Commission` navigates to `/contact?subject=...` with pre-filled subject.
3. Run whole-branch code review (`pro`) and full verification gate:
   - `npm run lint`
   - `npm run typecheck`
   - `npx vitest run --coverage --pool=threads`
   - `npm run build:prerender`
   - `$env:PLAYWRIGHT_PORT = '5181'; npx playwright test --project=chromium-desktop`

## Risks and Mitigations

- **Stylelint `no-descending-specificity` on hover `img` rule**: `.commission-card:hover .commission-card-media img` has higher specificity `(0, 3, 1)` than `.material-card-media img` `(0, 1, 1)` and `.journal-study-media img` `(0, 1, 1)`. Place `.commission-card:hover .commission-card-media img` **after** `.journal-study-featured .journal-study-media img` alongside the existing `(0, 4, 1)` rule so Stylelint and `tests/lint-config.test.js` stay 100% green.
- **StandardJS enforcement**: `src/data/selectedCommissions.js`, `src/data/selectedCommissions.test.js`, `src/data/homeShowcase.js`, `src/data/homeShowcase.test.js`, and `tests/brand-theme.test.js` are all linted locally by `eslint.config.js` and in CI by `JAVASCRIPT_STANDARD`.
- **Hex color safety**: Validate every `palette1`–`palette4` string with a strict hex regex before passing to `style={{ backgroundColor }}`.

## Complexity Tracking

No constitution violations. All changes adhere to the three-layer architecture, WCAG 2.1 AA modal requirements, SSR safety, and brochure-only scope.
