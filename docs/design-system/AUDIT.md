# Phase 0 audit

Phase 0 was read-only. This document records the findings accepted as the Phase 1 starting point. The reference branch was `feature/manjurul-design-system`, with a clean working tree at the beginning and end of the audit.

## Architecture and inventory

- The application uses Next.js App Router **16.5.1**, React and React DOM **19.3.1**, TypeScript **6.0.3** in strict mode, Tailwind CSS and its PostCSS plugin **4.3.3**, ESLint **9.39.5**, and Next.js lint config **16.5.1**. Geist and Geist Mono already load through `next/font`.
- Page modules own metadata and content. Client workspaces own local interactions and browser processing. Browser storage holds favorites, recents, text size, directory view, and blood-pressure readings. The repository has no application authentication, database, account routes, or admin routes.
- The tool registry contains 58 unique paths across 15 categories. Every path has a page module. The homepage is the directory. Global search and home filtering provide discovery. See the [registry](../../src/lib/tools.ts), [homepage](../../src/app/page.tsx), and [root layout](../../src/app/layout.tsx).

| Registered category | Tools |
| --- | ---: |
| Image | 6 |
| PDF | 5 |
| Utility | 2 |
| Design | 4 |
| Security | 2 |
| Developer | 11 |
| Text | 7 |
| Math | 3 |
| Finance | 1 |
| Time | 4 |
| Date | 1 |
| Health | 7 |
| SEO | 3 |
| Accessibility | 1 |
| Focus | 1 |

Eight other pages bring the total to 66. They are `/`, `/about`, `/contact`, `/privacy`, `/terms`, `/cookies`, `/disclaimer`, and `/offline`. Infrastructure serves `/sw.js`, `/pdf-assets/[...asset]`, `/manifest.webmanifest`, `/robots.txt`, `/sitemap.xml`, and icons. All 66 page modules declare metadata. The 65 pages other than `/offline` declare canonicals and JSON-LD. Offline is excluded from the sitemap and opts out of indexing. Home JSON-LD advertises `/?search=…`, while the audited search code does not initialize from that query parameter. Verify the public behavior during SEO validation. [Sitemap](../../src/app/sitemap.ts), [robots](../../src/app/robots.ts), [offline metadata](../../src/app/offline/page.tsx), [Next configuration](../../next.config.ts).

## Reuse and risks

| Area | Findings |
| --- | --- |
| Shared UI | The tool page module supplies components to 59 page modules and mixes static layout with client actions. Another 42 non-page App Router modules import shared form controls. Keep their working roles and migrate callers incrementally. |
| Controls and discovery | Native fields, selects, file input, and the search dialog are good starting points. ActionButton guesses intent from its label and can display copy success before the clipboard operation resolves. Search and directory have overlapping filtering and card presentation. |
| Visual drift | Cream, charcoal, rust, gold, hardcoded white, and arbitrary radii and shadows coexist. Rust on cream measures 3.28:1. A global palette flip risks mixed surfaces and unreadable states. |
| Accessibility | Native modal search handles focus placement and return. Shortcuts and textarea focus mode lack equivalent containment and return. Some fields suppress outlines. The source has no global skip link or explicit reduced-motion or forced-colors rules. Existing drag alternatives in Image to PDF and PDF Page Organizer should be retained. |
| Responsive behavior | Existing mobile-first layouts rely on an 18px mobile root size, stored text scale, and standalone safe-area rules. Measure the effect of any change to those foundations. |
| Performance | PDF.js loads on demand and ASCII conversion uses a worker. Some route-local engines load at the tool entry point. The header imports search and registry code. The production PWA precaches build chunks, registry paths, and PDF.js assets, so install and update behavior need production checks. |
| Dependencies | Direct versions match the lockfile. Inspected peer ranges match the installed stack. Node 24.21.0 meets Next.js and PDF.js requirements. Local dependency listing reported extraneous `@emnapi/runtime` and `@img/sharp-wasm32`. Use `npm.cmd` on this machine because PowerShell blocks `npm.ps1`. |
| Testing | Four Node test files cover selected conversions, QR output, privacy behavior, and two health calculators. No checked-in Storybook, browser E2E, visual regression, axe, or CI workflow was found. |

[Shared tool UI](../../src/components/tool-page.tsx), [legacy form controls inventory](CLEANUP_PLAN.md#first-removal-batch), [global styles](../../src/app/globals.css), [search dialog](../../src/components/tool-search-dialog.tsx), [service-worker route](../../src/app/sw.js/route.ts), [package manifest](../../package.json).

## Baseline

Type checking with incremental output disabled, lint with cache disabled, and all 11 unit tests passed. The registry-to-page check passed for all 58 tools. Browser routes, responsive layouts, accessibility, visual regression, production build, installed PWA behavior, bundle sizes, and field Core Web Vitals were not run or measured during Phase 0. Findings from source inspection are candidates for verification during implementation. The [migration plan](MIGRATION_PLAN.md) defines the phase-specific gates.
