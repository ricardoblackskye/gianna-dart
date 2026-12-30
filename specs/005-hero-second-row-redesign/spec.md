# Feature Specification: Hero and Second Row Redesign

**Feature Branch**: `005-hero-second-row-redesign`
**Created**: 2026-12-30
**Status**: Draft (Ready for Review)
**Reference**: GitHub Issue #5 — Hero and Second Row Redesign

## User Scenarios & Testing

### User Story 1 - Two-Tier Editorial Top Bar and Studio Identity (Priority: P1)

Visitors arriving on any page of the site see a refined two-tier studio header matching the L'Écrin Studio editorial identity: a slim deep-navy utility announcement strip above a warm linen navigation bar with a centered `L'É` monogram and `L'ÉCRIN STUDIO` wordmark lockup, flanked by balanced left and right navigation links.

**Why this priority**: The global header anchors brand positioning and primary navigation across every route (`/`, `/about`, `/articles`, `/contact`, and legal pages).

**Independent Test**: Render the application shell across desktop (`1280px`), tablet (`768px`), breakpoint boundaries (`640px` / `641px`), and mobile (`320px`) viewports; verify all links, routes, single `<h1>`, contrast, and zero horizontal overflow or brand/link overlap.

**Acceptance Scenarios**:

1. **Given** a visitor loads any route on desktop (`>= 1181px`), **When** the header renders, **Then** a deep-navy (`#122438`) utility strip displays `BESPOKE INTERIOR ARCHITECTURE · HISTORIC RESTORATIONS · LONDON & COTSWOLDS` in light gold, above a warm linen (`#f6f2e7`) nav bar with a bottom gold hairline.
2. **Given** a visitor views the main nav bar, **When** they inspect left, center, and right slots, **Then** the left nav shows `PROJECTS` (`/#selected-commissions`), `SERVICES` (`/#our-discipline`), and `THE PRACTICE` (`/about`); the center lockup links to `/` with a circular `L'É` monogram, a single `<h1>` reading `L'ÉCRIN STUDIO`, and subtitle `INTERIOR DESIGN & ARCHITECTURE`; the right nav shows `JOURNAL` (routing to `/articles`), `ENQUIRE` (`/contact`), and `VISIT MAISON` (external link to `https://www.lecrinmaison.co.uk/` with `rel="noopener noreferrer"`).
3. **Given** a visitor resizes the viewport between `1180px` and `641px`, **When** the header reflows, **Then** the brand lockup stacks cleanly above a centered inline link row with no overlap or horizontal scrollbar.
4. **Given** a visitor opens the site at `<= 640px`, **When** they activate the hamburger button (`aria-controls="primary-nav"`), **Then** `aria-expanded` toggles and all navigation links become accessible in a vertical menu.

---

### User Story 2 - Full-Bleed Hero and Overlapping Provenance Tile (Priority: P1)

Visitors landing on `/` see a full-bleed architectural hero backed by the live Wix `HeaderTile.topTileMainImage`, overlaid with a dark navy scrim for legibility, left-aligned studio messaging with two clear calls to action, and an overlapping bottom-right `PROVENANCE & ELEVATION` floating card with a placeholder architectural illustration and four material swatches.

**Why this priority**: The hero is the first impression of the studio and drives visitors directly into the portfolio or a consultation enquiry.

**Independent Test**: Load `/` with both live Wix `HeaderTile` data, loading state (`headerLoading: true`), and unconfigured fallback defaults; confirm hero image rendering, scrim legibility, CTA destinations, and floating card layout across desktop and mobile.

**Acceptance Scenarios**:

1. **Given** a published `HeaderTile` item exists in Wix CMS, **When** `/` finishes loading, **Then** the hero background displays `topTileMainImage` with `alt` text from `topTileImage1AltText` beneath a dark navy gradient scrim.
2. **Given** the hero is rendered, **When** the visitor reads the left editorial column, **Then** it displays kicker `01 / THE ATELIER`, display heading `<h2>` `L'ÉCRIN STUDIO`, sub-kicker `BESPOKE INTERIOR ARCHITECTURE · SPATIAL PLANNING · HISTORIC RESTORATIONS & TAILORED RESIDENTIAL DESIGN`, italic tagline `Sculpting light, volume, and provenance into enduring spatial sanctuary.`, a primary button `EXPLORE THE PORTFOLIO →` scrolling smoothly to `#selected-commissions`, and a secondary button `BOOK A CONSULTATION` linking to `/contact`.
3. **Given** the hero is rendered on desktop, **When** the visitor looks at the bottom-right corner, **Then** an overlapping floating card (`PROVENANCE & ELEVATION` / `COMMISSION NO. 042`) straddles the hero/Section 2 seam and displays a local placeholder elevation image alongside four labeled swatches (`LIMEWASH`, `TRAVERTINE`, `AGED OAK`, `BRASS`).
4. **Given** `headerLoading` is `true` while Wix CMS is queried, **When** `/` renders, **Then** a dimension-matched shimmer placeholder renders in place of the hero image so mock artwork does not flash before CMS content arrives.

---

### User Story 3 - Dynamic 3-Card Discipline Row (Section 2) (Priority: P1)

Below the hero, visitors read a static `02 / THE PRACTICE` / `OUR DISCIPLINE` introduction followed by three bordered discipline cards (`01`, `02`, `03`) whose images, alt tags, headings, body paragraphs, and client project credits are driven dynamically from the live Wix `HeaderTile` collection.

**Why this priority**: Section 2 is the core dynamic CMS integration requested in Issue #5 using the newly added third card and rich-text paragraph fields in `HeaderTile`.

**Independent Test**: Pass a live-shaped `HeaderTile` record (including Wix `RICH_TEXT` HTML paragraphs and `wix:image://` URIs) through `normalizeHeaderJewelBox` and render `HomeLanding`; confirm all three cards render sanitized plain text, resolved HTTPS image URLs, and fallback cleanly when fields are omitted.

**Acceptance Scenarios**:

1. **Given** `/` is rendered, **When** the visitor scrolls to `#our-discipline`, **Then** a warm linen band displays static kicker `02 / THE PRACTICE`, heading `OUR DISCIPLINE`, and right-aligned intro text: `From listed Georgian townhouses to rural French manoirs, every commission begins with proportion, light, and historical respect.`
2. **Given** a published `HeaderTile` item contains `image1`–`image3`, `image1Text`–`image3Text`, `image1AltTag`–`image3AltTag`, `image1Para`–`image3Para`, and `image1ClientProject`–`image3ClientProject`, **When** Section 2 renders, **Then** three equal-width bordered cards (`01`, `02`, `03`) display each resolved image, gold italic numeral, serif title, plain-text paragraph (HTML stripped via `stripHtml()`, never `dangerouslySetInnerHTML`), hairline divider, and `CLIENT PROJECT: <value>` line.
3. **Given** `headerLoading` is `true`, **When** Section 2 renders, **Then** three dimension-matched card skeletons render without layout jump.
4. **Given** one or more Wix fields are blank, missing, or invalid, **When** normalized, **Then** each missing field falls back independently to its curated default while preserving all valid CMS fields.

---

### User Story 4 - Static Showcase Bands (Sections 3, 4, and 5) (Priority: P2)

Continuing down the homepage, visitors browse three curated editorial bands built with local SVG mockup artwork and static data structured for future Wix CMS wiring: Selected Commissions with interactive category filters, The Atelier Palette materiality strip, and The Journal editorial preview.

**Why this priority**: Completes the full-page visual rhythm and navigation targets (`#selected-commissions`, `#materiality`, `/articles`) specified in the Issue #5 mockups while keeping dynamic CMS scope focused on `HeaderTile`.

**Independent Test**: Render `/` and interact with Section 3 category filter pills, inspect all 4 Section 4 surface cards, and verify Section 5 Journal links route to `/articles`.

**Acceptance Scenarios**:

1. **Given** the visitor scrolls to `#selected-commissions` (Section 3), **When** they click a category pill (`ALL`, `RESIDENTIAL`, `HISTORIC RESTORATION`, `ARCHITECTURE`, `CURATION`), **Then** the active pill updates `aria-pressed="true"` and filters the asymmetric 2×2 project showcase (`The Manoir Restoration`, `Belgravia Townhouse`, `Cotswolds Stone Orangery`, `Provençal Bastide`) with `VIEW MONOGRAPH →` links.
2. **Given** the visitor scrolls to `#materiality` (Section 4), **When** the warm linen band renders, **Then** it displays `04 / MATERIALITY`, `THE ATELIER PALETTE`, intro copy (`Honest, tactile surfaces chosen for how gracefully they age under shifting northern light.`), and 4 portrait surface cards (`SURFACE 01` Hand-Trowelled Limewash, `SURFACE 02` Honed French Limestone, `SURFACE 03` Reclaimed Smoked Oak, `SURFACE 04` Unlacquered Aged Brass).
3. **Given** the visitor scrolls to `#journal-preview` (Section 5), **When** the warm stone band renders, **Then** it displays `05 / THE JOURNAL`, `ESSAYS & STUDIES`, and an asymmetric 2-column editorial layout (large featured essay `STUDY 01 · MATERIALITY · AUTUMN 2026` left + 2 stacked horizontal study cards `STUDY 02 · RESTORATION` and `STUDY 03 · PROVENANCE` right), with links routing to `/articles`.

---

### User Story 5 - Private Commissions CTA and Studio Footer (Sections 6 and 7) (Priority: P2)

At the bottom of the homepage, visitors encounter a deep-navy double gold-bordered `PRIVATE COMMISSIONS` call-to-action band followed by a three-column studio footer that preserves all existing CMS legal navigation links.

**Why this priority**: Provides a clear conversion path to `/contact` and the sister archive while preserving legal compliance links required across all routes.

**Independent Test**: Render `/` and an inner route (e.g., `/about`); verify Section 6 appears only on `/` and the global `.app-footer` renders the 3 studio columns plus `nav[aria-label="Footer navigation"]` containing `/terms-and-conditions`, `/privacy`, `/returns-policy`, and `/contact`.

**Acceptance Scenarios**:

1. **Given** the visitor reaches Section 6 on `/`, **When** the band renders, **Then** a centered double gold-bordered frame on `#122438` displays `PRIVATE COMMISSIONS`, `INITIATE A PRIVATE COMMISSION`, studio copy referencing L'Écrin Maison, a gold primary CTA `ENQUIRE WITH THE ATELIER →` linking to `/contact`, and an underlined link `VISIT L'ÉCRIN MAISON ARCHIVE →` linking to `https://www.lecrinmaison.co.uk/`.
2. **Given** the visitor views the global footer on any route, **When** `.app-footer` renders, **Then** it displays three columns (`L'ÉCRIN STUDIO` blurb and division line, `PRACTICE` links, and `ENQUIRIES` contact details with `BOOK A CONSULTATION` linking to `/contact`), followed by the preserved `nav[aria-label="Footer navigation"]` with links to `/terms-and-conditions`, `/privacy`, `/returns-policy`, and `/contact`, and the bottom copyright and locations row (`LONDON · COTSWOLDS · NORMANDY · PROVENCE`).

---

### Edge Cases

- **Draft vs. Published Wix rows**: If `HeaderTile` contains both `DRAFT` and `PUBLISHED` rows, `normalizeHeaderJewelBox` selects the first `PUBLISHED` row (or unversioned row with no `_publishStatus`). If only `DRAFT` rows exist, it returns `null` so defaults apply.
- **Rich-text HTML in `image*Para`**: Wix `RICH_TEXT` strings (e.g., `<p class="font_8">...</p>`) or unexpected markup/entities MUST be converted to plain text using `stripHtml()` and rendered strictly via JSX interpolation.
- **Sparse or invalid CMS fields**: Blank strings, whitespace-only values, or malformed media URIs fall back field-by-field to curated defaults without broken `<img>` tags.
- **Unconfigured Wix client**: When `VITE_WIX_CONTENT_CLIENT_ID` is unset (CI, SSR prerender, offline local runs), `useWixHeaderContent` returns defaults immediately with `headerLoading: false`.
- **Responsive narrow viewports (`320px`–`640px`)**: The floating hero provenance card stacks below the hero CTAs without horizontal overflow or overlapping interactive buttons; filter pills wrap cleanly.
- **Dark OS color scheme (`prefers-color-scheme: dark`)**: Homepage linen, stone, and navy bands explicitly set both background and text tokens so dark-mode overrides never create unreadable low-contrast text.

## Requirements

### Functional Requirements

- **FR-001**: The global header MUST render a deep-navy (`#122438`) utility strip above a warm linen (`#f6f2e7`) navigation bar with left nav (`PROJECTS`, `SERVICES`, `THE PRACTICE`), center `L'É` monogram + `<h1>L'ÉCRIN STUDIO</h1>` + subtitle `INTERIOR DESIGN & ARCHITECTURE`, and right nav (`JOURNAL`, `ENQUIRE`, `VISIT MAISON`).
- **FR-002**: The header `JOURNAL` link and Section 5 (`05 / THE JOURNAL`) MUST retain the visible label `Journal` while routing to `/articles`.
- **FR-003**: The site MUST remain a brochure site with zero e-commerce, cart, basket, or product controls.
- **FR-004**: Section 1 (Hero) MUST display `HeaderTile.topTileMainImage` as a full-bleed background with a dark navy scrim, left-aligned studio copy, `EXPLORE THE PORTFOLIO →` scrolling to `#selected-commissions`, and `BOOK A CONSULTATION` linking to `/contact`.
- **FR-005**: Section 1 MUST display the bottom-right overlapping `PROVENANCE & ELEVATION` / `COMMISSION NO. 042` floating tile using a local placeholder SVG and four labeled CSS material swatches (`LIMEWASH`, `TRAVERTINE`, `AGED OAK`, `BRASS`).
- **FR-006**: Section 2 (`#our-discipline`) MUST render static headings (`02 / THE PRACTICE`, `OUR DISCIPLINE`, intro copy) and 3 dynamic cards populated from `HeaderTile` fields `image1`–`3`, `image1Text`–`3Text`, `image1AltTag`–`3AltTag`, `image1Para`–`3Para`, and `image1ClientProject`–`3ClientProject`.
- **FR-007**: `image1Para`, `image2Para`, and `image3Para` MUST be sanitized to plain text via `stripHtml()` and MUST NOT use `dangerouslySetInnerHTML`.
- **FR-008**: Section 3 (`#selected-commissions`) MUST render static mockup commissions with working client-side category filter pills (`ALL`, `RESIDENTIAL`, `HISTORIC RESTORATION`, `ARCHITECTURE`, `CURATION`) using accessible `aria-pressed` state.
- **FR-009**: Section 4 (`#materiality`) MUST render 4 static portrait materiality cards (`SURFACE 01`–`04`) with local SVG artwork.
- **FR-010**: Section 5 (`#journal-preview`) MUST render 3 static study cards (1 featured + 2 stacked horizontal) with local SVG artwork linking to `/articles`.
- **FR-011**: Section 6 MUST render the deep-navy double gold-bordered `PRIVATE COMMISSIONS` band with `ENQUIRE WITH THE ATELIER →` (`/contact`) and `VISIT L'ÉCRIN MAISON ARCHIVE →` (`https://www.lecrinmaison.co.uk/`).
- **FR-012**: The global footer (`.app-footer`) MUST render the 3-column studio layout while preserving `nav[aria-label="Footer navigation"]` with `/terms-and-conditions`, `/privacy`, `/returns-policy`, and `/contact`.
- **FR-013**: All external links (`https://www.lecrinmaison.co.uk/`) MUST include `target="_blank"` and `rel="noopener noreferrer"`.
- **FR-014**: Every page route MUST maintain exactly one `<h1>` element, keyboard-focusable controls, meaningful `alt` attributes on content images, and WCAG 2.1 AA contrast (`>= 4.5:1` for normal text, `>= 3:1` for large text).
- **FR-015**: All homepage sections and data modules MUST be SSR-safe so `npm run build:prerender` succeeds without browser globals.

### Key Entities

- **`HeaderTile` (Wix CMS Collection on `L'Ecrin Maison Studio`)**:
  - `topTileMainImage` (IMAGE), `topTileImage1AltText` (TEXT), `description` (TEXT)
  - Card 1: `image1` (IMAGE), `image1Text` (TEXT), `image1AltTag` (TEXT), `image1Para` (RICH_TEXT), `image1ClientProject` (TEXT)
  - Card 2: `image2` (IMAGE), `image2Text` (TEXT), `image2AltTag` (TEXT), `image2Para` (RICH_TEXT), `image2ClientProject` (TEXT)
  - Card 3: `image3` (IMAGE), `image3Text` (TEXT), `image3AltTag` (TEXT), `image3Para` (RICH_TEXT), `image3ClientProject` (TEXT)
- **`HeaderJewelBoxContent` (Normalized Frontend Model)**:
  - `heroImage`, `heroImageAlt`, `description`, `disciplines` (3 normalized card objects `{ number, image, imageAlt, title, description, clientProject }`), `isFromWix`.
- **Static Showcase Collections (`src/data/homeShowcase.js`)**:
  - `FLOATING_PROVENANCE_CARD`, `COMMISSION_CATEGORIES`, `SELECTED_COMMISSIONS`, `ATELIER_MATERIALS`, `JOURNAL_STUDIES`.

## Success Criteria

### Measurable Outcomes

- **SC-001**: `npm run lint` (ESLint + Stylelint) and `npm run typecheck` exit with 0 errors and 0 warnings.
- **SC-002**: `npx vitest run --coverage --pool=threads` passes 100% of unit and theme tests while meeting constitution coverage floors (Components `>= 80%`, Hooks `>= 85%`, Services `>= 90%`, Utils `= 100%`).
- **SC-003**: `npm run build:prerender` builds client and SSR bundles and prerenders all routes without error.
- **SC-004**: Playwright E2E suite passes on `chromium-desktop` across home, accessibility, responsive shell (`320px` to `1280px`), articles, about, and footer pages with zero horizontal scrollbars and zero header overlap.
- **SC-005**: Every text/background pair across header, hero, floating card, Sections 2–6, and footer meets WCAG 2.1 AA contrast (`>= 4.5:1` normal text, `>= 3:1` large display text).
- **SC-006**: All `.js` files subject to MegaLinter `JAVASCRIPT_STANDARD` follow StandardJS formatting, and all `.md` files pass link checks with zero broken or private-repo links.
- **SC-007**: Live preview at `http://localhost:3003/` renders live Wix `HeaderTile` photography and all 3 dynamic discipline cards from `L'Ecrin Maison Studio`.

## Assumptions

- Sections 3, 4, and 5 remain static with local SVG mockups in this issue; dynamic Wix collections for projects, materiality, and journal previews will be wired in follow-up issues.
- Section 2 headings (`02 / THE PRACTICE`, `OUR DISCIPLINE`, and intro blurb) remain static in code for now rather than pulling from `AboutLEcrinMaison`.
- The floating hero card (`PROVENANCE & ELEVATION` / `COMMISSION NO. 042`) uses a local placeholder SVG and CSS swatches for now.
- Dual Wix site separation (`VITE_WIX_CONTENT_CLIENT_ID` for `L'Ecrin Maison Studio`, `VITE_WIX_GIANNADART_CLIENT_ID` for `Gianna D'Art` `/articles`) remains unchanged.
- Existing legal pages (`/terms-and-conditions`, `/privacy`, `/returns-policy`, `/contact`) and developer routes (`/architecture`, `/releasenotes`) remain intact.
