# Feature Specification: Content Removals and Selected Commissions Live Wire-Up

**Feature Branch**: `006-commissions-and-removals`
**Created**: 2026-12-31
**Status**: Draft (Ready for Review)
**References**: GitHub Issue #6 (Remove sections) and GitHub Issue #7 (Selected commissions live wire-up)

## User Scenarios & Testing

### User Story 1 - Issue #6 Homepage Content Removals (Priority: P1)

Visitors landing on `/` see a cleaner, uncluttered hero and practice section: the floating `Provenance & Elevation` inset tile has been removed from Section 1, and the right-hand introductory paragraph has been removed from Section 2 (`Our Discipline`).

**Why this priority**: Directly requested client copy and layout cleanup that simplifies the top of the homepage before visitors scroll into Selected Commissions.

**Independent Test**: Render `/` across desktop (`1280px`), tablet (`768px`), and mobile (`320px`) viewports; confirm `.provenance-card` and the `"From listed Georgian townhouses..."` paragraph are absent, hero copy aligns cleanly without dead space, and Section 2 retains `02 / The Practice`, `Our Discipline`, and all 3 dynamic Wix discipline cards.

**Acceptance Scenarios**:

1. **Given** a visitor loads `/`, **When** Section 1 (`.home-hero`) renders, **Then** the full-bleed hero image, dark navy scrim, `01 / The Atelier` kicker, `L'Écrin Studio` heading, sub-kicker, tagline, and both CTAs (`Explore the Portfolio →`, `Book a Consultation`) render cleanly with **no** floating `Provenance & Elevation` / `Commission No. 042` card.
2. **Given** a visitor scrolls to Section 2 (`#our-discipline`), **When** the header row renders, **Then** `02 / The Practice` and `Our Discipline` display cleanly above the 3 dynamic Wix `HeaderTile` discipline cards with tightened top padding and **no** `"From listed Georgian townhouses to rural French manoirs, every commission begins with proportion, light, and historical respect."` paragraph.

---

### User Story 2 - Issue #7 Live Wix `SelectedCommissions` Wiring and Filtering (Priority: P1)

Visitors scrolling to Section 3 (`03 / Selected Commissions` — `Spaces of Quiet Permanence`) see the 4 live projects fetched dynamically from the `SelectedCommissions` collection on Wix site `L'Ecrin Maison Studio`, filterable by category (`ALL`, `RESIDENTIAL`, `HISTORIC RESTORATION`, `ARCHITECTURE`, `CURATION`).

**Why this priority**: Replaces static placeholder commission cards with live CMS-managed projects, images, metadata, and descriptions.

**Independent Test**: Query or stub `fetchSelectedCommissions()` with the 4 live-shaped `SelectedCommissions` rows, pass through `normalizeSelectedCommissions`, render `HomeLanding`, and verify card ordering, live image URLs, category filtering, loading skeletons, and offline fallbacks.

**Acceptance Scenarios**:

1. **Given** `VITE_WIX_CONTENT_CLIENT_ID` is configured and `SelectedCommissions` contains 4 published rows, **When** `/` finishes loading, **Then** Section 3 renders all 4 live commissions sorted by `_createdDate` ascending (`The Manoir Restoration` as wide featured card #1, followed by `Belgravia Townhouse`, `Cotswolds Stone Orangery`, and `Provencal Bastile`), each showing its resolved `mainImage`, `title` kicker, `largeName` heading, and `${location} — ${smallDescription}` subtitle.
2. **Given** a visitor clicks any category filter pill (`ALL`, `RESIDENTIAL`, `HISTORIC RESTORATION`, `ARCHITECTURE`, `CURATION`), **When** the filter activates, **Then** `aria-pressed="true"` updates on the active pill and matching commissions filter case-insensitively by `scope` (matching both `"Historic Restoration"` and `"Historical Restoration"`).
3. **Given** `commissionsLoading` is `true` while Wix CMS is fetched, **When** Section 3 renders, **Then** 4 dimension-matched shimmer skeleton cards render so static fallback artwork does not flash before CMS content arrives.
4. **Given** `VITE_WIX_CONTENT_CLIENT_ID` is unset, `SelectedCommissions` returns empty/draft-only rows, or the query errors, **When** Section 3 renders, **Then** it gracefully falls back to 4 curated default commissions with full monograph details.

---

### User Story 3 - Issue #7 Hover Motion and Accessible Monograph Modal Dialog (Priority: P1)

Hovering over a commission tile creates a refined editorial lift and subtle image flex; clicking `View Monograph →` opens a full monograph modal dialog displaying the project's live Wix details, sanitized editorial narrative, material palette swatches, and an enquiry call to action.

**Why this priority**: Delivers the core interactive showcase and conversion path specified in Issue #7 and its modal design mockup.

**Independent Test**: Hover a commission card, click `View Monograph →`, verify all modal fields (`mainImage`, `title`, `largeName`, `location`, `year`, `area`, `scope`, `fullDescription`, `palette1`–`palette4`), test keyboard focus trapping, `Escape` dismissal, focus restoration, and clicking `Enquire About a Similar Commission` to navigate to `/contact?subject=...`.

**Acceptance Scenarios**:

1. **Given** a visitor hovers over a `.commission-card` (without `prefers-reduced-motion: reduce`), **When** the pointer enters the tile, **Then** the card lifts smoothly (`translateY(-6px)` with elevated shadow) and its image scales gently (`scale(1.04)`) inside the clipped media container.
2. **Given** a visitor clicks `View Monograph →` on any commission card, **When** the modal dialog opens, **Then** a centered warm-linen (`#f6f2e7`) modal over a dark navy backdrop displays:
   - Top hero photograph (`mainImage`) with top-right square close button (`×`, `aria-label="Close monograph"`)
   - Kicker (`title`) and display serif `<h2>` (`largeName`)
   - Four-column metadata strip (`LOCATION`, `YEAR` parsed from `title`, `AREA`, `SCOPE`) bounded by hairline rules
   - Sanitized `fullDescription` plain-text paragraph (stripped via `stripHtml()`, never `dangerouslySetInnerHTML`)
   - `MATERIAL PALETTE` section with up to 4 bordered swatch chips (`palette1`–`palette4` validated hex colors, showing optional `palette1Label`–`palette4Label` when present or clean uppercase hex value / curated default label)
   - Bottom deep-navy CTA button `ENQUIRE ABOUT A SIMILAR COMMISSION` linking to `/contact?subject=Enquiry:%20<largeName>`
3. **Given** the modal dialog is open, **When** the visitor presses `Tab` / `Shift+Tab`, presses `Escape`, clicks the close button, or clicks the backdrop, **Then** keyboard focus stays trapped inside the modal while open, closing dismisses the dialog and restores background scroll, and focus returns to the `View Monograph` button that opened it.
4. **Given** a visitor clicks `ENQUIRE ABOUT A SIMILAR COMMISSION`, **When** `/contact?subject=...` loads, **Then** the Contact Us form pre-fills its `Subject` input with the enquiry subject while keeping all other form behaviors unchanged.

---

### Edge Cases

- **Draft vs. Published rows in `SelectedCommissions`**: Collection uses the `DRAFT_ITEMS` plugin (`read: ANYONE`); only published (or unversioned) rows are rendered.
- **Rich-text HTML in `fullDescription`**: Wix `RICH_TEXT` strings (e.g., `<p class="font_8">...</p>`) MUST be stripped to plain text via `stripHtml()` and rendered with JSX interpolation only.
- **Invalid or missing hex colors in `palette1`–`palette4`**: Only valid `#RGB` / `#RRGGBB` hex strings are rendered; malformed or blank palette entries are omitted cleanly without rendering broken chips.
- **Scope naming variants**: Issue #7 notes `'historical restoration'` while live Wix rows and the UI pill use `'Historic Restoration'`; category matching normalizes both to `'HISTORIC RESTORATION'` case-insensitively.
- **Missing year in `title`**: If `title` has no `·` separator or 4-digit year, the `YEAR` metadata cell falls back cleanly to `'—'` (or the default item's year) without crashing.
- **Reduced motion**: `@media (prefers-reduced-motion: reduce)` disables card lift and image scale transitions.
- **SSR compatibility**: Modal scroll lock and `keydown` listeners run inside `useEffect` / guarded by `typeof document !== 'undefined'` so `npm run build:prerender` succeeds cleanly.

## Requirements

### Functional Requirements

- **FR-001**: Remove `.provenance-card` (`Provenance & Elevation` / `Commission No. 042`) from Section 1 (`src/components/HomeLanding.jsx`) and its unused styles/data (`FLOATING_PROVENANCE_CARD`).
- **FR-002**: Remove the right-hand introductory paragraph from Section 2 (`#our-discipline`) and tighten `.discipline-section` top padding.
- **FR-003**: Add `fetchSelectedCommissions()` to `src/services/wixContentService.js` querying `SelectedCommissions` on the primary headless Wix site (`VITE_WIX_CONTENT_CLIENT_ID`).
- **FR-004**: Add `src/data/selectedCommissions.js` (StandardJS-compliant) exporting `DEFAULT_SELECTED_COMMISSIONS` and `normalizeSelectedCommissions(items)` with `_createdDate` ascending sort, `resolveWixImageUrl(row.mainImage)`, `stripHtml(row.fullDescription)`, year parsing from `title`, case-insensitive `scope` category normalization, and validated `palette1`–`palette4` extraction.
- **FR-005**: Add `useWixCommissions({ enabled })` hook in `src/hooks/useWixCommissions.js` using TanStack Query with synchronous fallback when `VITE_WIX_CONTENT_CLIENT_ID` is unset and `commissionsLoading: true` while pending.
- **FR-006**: Wire `App.jsx` to call `useWixCommissions({ enabled: isHome })` and pass `commissions` and `commissionsLoading` into `HomeLanding`.
- **FR-007**: Render 4 dimension-matched shimmer skeleton cards in Section 3 while `commissionsLoading` is `true`.
- **FR-008**: Add hover lift (`translateY`) and subtle image flex (`scale`) animations to `.commission-card` / `.commission-card-media img`, disabled under `prefers-reduced-motion: reduce`.
- **FR-009**: Replace `View Monograph` links in Section 3 with accessible `<button type="button">` controls that open `<CommissionModal />`.
- **FR-010**: Build `<CommissionModal />` (`src/components/CommissionModal.jsx` + `CommissionModal.css`) displaying `mainImage`, `title`, `largeName`, `location`, `year`, `area`, `scope`, sanitized `fullDescription`, `palette1`–`palette4` chips, and `Enquire About a Similar Commission` CTA linking to `/contact?subject=Enquiry:%20<largeName>`.
- **FR-011**: `<CommissionModal />` MUST implement WCAG 2.1 AA dialog accessibility (`role="dialog"`, `aria-modal="true"`, `aria-labelledby`, focus trap, `Escape` & backdrop dismiss, focus restoration, SSR-safe scroll lock).
- **FR-012**: Update `ContactPage.jsx` to initialize its `subject` field from the optional `?subject=` search parameter when present.
- **FR-013**: Maintain zero `dangerouslySetInnerHTML` in all new/modified code, StandardJS compliance on non-wix `.js` files, and Stylelint compliance across all CSS files.

### Key Entities

- **`SelectedCommissions` (Wix CMS Collection on `L'Ecrin Maison Studio`)**:
  - `mainImage` (`IMAGE`), `title` (`TEXT`), `largeName` (`TEXT`), `location` (`TEXT`), `smallDescription` (`TEXT`), `area` (`TEXT`), `scope` (`TEXT`), `fullDescription` (`RICH_TEXT`), `palette1`–`palette4` (`LEGACY_COLOR`), `_createdDate` (`DATETIME`), optional `palette1Label`–`palette4Label` (`TEXT`).
- **`SelectedCommission` (Normalized Frontend Model)**:
  - `{ id, category, meta, title, location, year, area, scope, smallDescription, subtitle, fullDescription, image, imageAlt, palette: [{ color, label }], featured, isFromWix }`.

## Success Criteria

### Measurable Outcomes

- **SC-001**: `npm run lint` (including StandardJS parity rules) and `npm run typecheck` pass with 0 errors.
- **SC-002**: `npx vitest run --coverage --pool=threads` passes 100% of unit, theme, and CSS Stylelint guardrail tests while meeting constitution coverage floors (Components `>= 80%`, Hooks `>= 85%`, Services `>= 90%`, Utils `= 100%`).
- **SC-003**: `npm run build:prerender` builds client and SSR bundles and prerenders all 7 brochure routes cleanly.
- **SC-004**: Playwright E2E suite (`chromium-desktop`) passes with zero failures, confirming Issue #6 removals, Section 3 category filtering, monograph modal open/close/`Escape`, and `/contact?subject=...` pre-fill.
- **SC-005**: Live preview at `http://localhost:3003/` renders the 4 live Wix `SelectedCommissions` items with real photography, hover lift/flex animation, and interactive monograph modals.

## Assumptions

- `SelectedCommissions` already contains 4 published rows with populated `mainImage`, `title`, `largeName`, `location`, `smallDescription`, `area`, `scope`, `fullDescription`, and `palette1`–`palette4` hex values.
- Because `palette1`–`palette4` currently store hex colors without separate label fields in Wix, live palette chips will display each color swatch paired with its uppercase hex code (and automatically prefer `palette1Label`–`palette4Label` if added to Wix later), while offline defaults display curated material names.
- Sorting published rows by `_createdDate` ascending preserves the intended 1–4 featured layout order (`The Manoir Restoration` first).
