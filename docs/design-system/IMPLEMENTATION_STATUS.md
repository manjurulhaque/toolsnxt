# Implementation status

| Item | Current state |
| --- | --- |
| Last completed phase | Phase 2 · Design token foundation |
| Current gate | Awaiting explicit Phase 3 approval |
| Completed phases | Phase 0 read-only audit, Phase 1 documentation, and Phase 2 tokens |
| Pending phases | Phase 3 global styles and layout primitives through Phase 19 release |
| Target release | MDS 1.0.0, unreleased |
| Implemented MDS components and tokens | Scoped color and theme roles, category palettes, primitive scales, and prefixed Tailwind utilities. MDS components are pending. |
| Migrated pages | None. All 66 pages remain pending where applicable to the approved roadmap. |
| Architecture decisions | See [MDS-001 through MDS-009](DECISIONS.md). Theme persistence, dependency choices, and new route decisions remain phase gated. |

## Known issues and technical debt

- Legacy visual values span global CSS, shared components, and route-local styles. Some rust text and subtle control boundaries require contrast review.
- The current shell lacks a global skip link. Reduced-motion and forced-colors tokens are available within MDS scopes, and legacy surfaces still need to adopt the relevant behavior. Dialog focus behavior varies. Some fields suppress native focus outlines.
- The shared tool module includes static UI and stateful actions. Copy UI may display early success, and discovery filtering overlaps in two components.
- The homepage’s declared search-action URL is not wired to the inspected directory code. Verify browser behavior and SEO requirements before changing it.
- Full browser accessibility, visual regression, installed PWA behavior, and performance baselines remain outstanding. Phase 2 verified an isolated browser token fixture and production route smoke checks.

## Validation record

| Check | Phase 0 | Phase 1 |
| --- | --- | --- |
| Registry-to-page alignment | Passed · 58 unique tool paths matched | Not Applicable · documentation-only |
| Type checking | Passed · no incremental writes | Passed · no incremental writes |
| Lint | Passed · cache disabled | Passed · cache disabled |
| Automated unit tests | Passed · 11 of 11 | Passed · 11 of 11 |
| Documentation inventory, local links, and change scope | Not Applicable | Passed · 13 documents, 42 local links, documentation-only changes |
| Production build, browser route and regression checks, responsive and visual checks, browser accessibility, and PWA | Not Run | Not Run · documentation-only phase |

### Phase 2

| Check | Result |
| --- | --- |
| Type checking | Passed during the production build. |
| Lint | Passed with cache disabled. |
| Automated unit tests | Passed. All 11 existing tests passed. |
| Production build | Passed. Next.js generated all 266 static outputs. |
| Production route regression smoke | Passed for home, Percentage Calculator, PDF Page Organizer, offline, sitemap, and the service-worker endpoint. The rendered pages did not opt in to MDS and their compiled CSS retained the legacy palette. |
| Tailwind and theme fixture | Passed in Chromium at 390px and 1280px. Verified generated utilities, explicit and nested scopes, system preference, reduced motion, and forced-colors token values. |
| Token contrast | Passed. Compiled CSS and Chromium measurements agreed for 180 pairings. See the [contrast matrix](DESIGN_TOKENS.md). |
| Full browser accessibility, responsive route coverage, visual regression, and installed PWA | Not Run. The live pages have yet to adopt MDS components. |

## Resume here

Read [Decisions](DECISIONS.md), the [implemented token contracts](DESIGN_TOKENS.md), and the Phase 3 gate in the [migration plan](MIGRATION_PLAN.md). After explicit Phase 3 approval, inspect the current tree and installed Next.js guidance. Plan the base styles and layout primitives, including a responsive validation path for existing typography preferences and PWA safe areas.
