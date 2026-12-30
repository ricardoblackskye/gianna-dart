# Hooks Module

## Overview
`src/hooks/` houses custom React hooks managing asynchronous Wix CMS data fetching and caching via TanStack React Query.

## Interface
- `useWixContent(fetchFn)` in [`useWixContent.js`](./useWixContent.js): Generic TanStack Query wrapper hook for querying Wix CMS data collections (`['wix-content', fetchFn.name]`).
- `useWixHeaderContent(options)` in [`useWixHeaderContent.js`](./useWixHeaderContent.js): Fetches and normalizes the `HeaderJewelBox` CMS row for the homepage editorial landing, falling back synchronously to defaults when Wix is unconfigured.

## Invariants
- Hooks own state management and loading/error states without rendering JSX.
- All hooks are SSR-safe and avoid direct browser-only globals during render.

## Verification
- Run: `npm test`
