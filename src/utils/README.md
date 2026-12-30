# Utilities Module

## Overview
`src/utils/` contains pure utility functions and TypeScript interfaces for article normalization, formatting, text sanitization, and SEO JSON-LD schema generation.

## Interface
- [`articlePosts.js`](./articlePosts.js): `normalizeArticlePosts`, `filterArticlePostsByCategory`, `findArticlePostBySlug`, `formatArticleDate`, `richContentContainsImage`.
- [`helpers.ts`](./helpers.ts): `formatPrice`, `isValidEmail`, `generateId`, `stripHtml`, `generateSlug`, `truncateWords`, `resolveWixImageUrl`.
- [`structuredData.ts`](./structuredData.ts): `SITE_NAME`, `SITE_URL`, `generateOrganizationSchema`, `generateWebSiteSchema`, `generateBreadcrumbSchema`.

## Invariants
- All helper functions safely handle `null` and `undefined` arguments without throwing runtime errors.
- `stripHtml` detects environment and avoids `document` references when executed under Node.js SSR.

## Side Effects
- None. All functions in this module are pure.

## Verification
- Run: `npm test`
