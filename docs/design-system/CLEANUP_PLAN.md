# Phase 17 cleanup plan

Inventory baseline `91e2c95`. The [migration plan](MIGRATION_PLAN.md) requires approval before removal. The first batch was approved and implemented.

## First removal batch

| Candidate | Reference check and proposed scope |
| --- | --- |
| Legacy `form-controls.tsx` | All seven exports were confined to the deleted module. The tracked routes, shared components, tests, stories, and scripts had no imports. Current forms use the shared field and workspace controls. See the [Phase 0 audit](AUDIT.md) for the original callers. |
| [Legacy legal layout](../../src/components/legal-page-layout.tsx) | `LegalPageLayout` and `TableOfContentsItem` were confined to the old layout and its props. Contact moved to `LegalPageTemplate` in `69d2a13`. The obsolete layout and its private helpers were removed. Current legal pages use `LegalStat`, `LegalPageFooter`, and the shared legal navigation. |
| [Legacy tool components](../../src/components/tool-page.tsx) | Removed `ToolPage`, `ToolIntro`, `HeroIntro`, `PanelHeaderActions`, `SummaryTile`, `ActionButton`, and `CheckboxOption` after finding no callers in tracked source, stories, or tests. Removing the old stateful actions also removed the need for a client boundary on the shared module. `PanelHeader` still renders `StatusPill` for its badge slot. |
| [Unused global styles](../../src/app/globals.css) | Removed `animate-rise`, `animate-rise-delayed`, and their `rise-in` keyframes after finding no tracked markup consumers. Removed `--accent-sand` with its sole consumer, `ActionButton`. The new production CSS contains none of these definitions. |

## Further cleanup candidates

| Candidate | Evidence and validation needed |
| --- | --- |
| [Shared icons](../../src/components/icons.tsx) | `CompassIcon`, `LockIcon`, `MegaphoneIcon`, `ActivityIcon`, `HandStopIcon`, `LayersIcon`, and `CornerDownLeftIcon` have no callers of their shared definitions. The Favicon mockup has its own `LockIcon`. `TargetIcon` is used by `CategoryIcon`. Check category icon rendering in a later removal batch. |
| Shared utility exports | The `clampNumber` export in [numbers.ts](../../src/lib/numbers.ts) and `getStoredTextSize` in [user-preferences.ts](../../src/lib/user-preferences.ts) have no resolved callers. Other `clampNumber` definitions belong to individual tools. In [analytics.ts](../../src/lib/analytics.ts), `trackToolInteraction` is unused and its event-dispatch helpers are confined to that module. Keep the privacy checks and active analytics integrations. |
| `@types/jszip` | The direct dependency is a stub with `typings: null`. Installed `jszip` ships `index.d.ts` and remains a runtime dependency. Verify type resolution after removing the stub and retest tool exports that produce ZIP archives. See the [package manifest](../../package.json). |
| `ts-node` | `npm explain` lists it as a direct development dependency. No tracked configuration or script references it, and unit tests use `tsx`. Before accepting removal, verify a clean install, the production build, Storybook, Playwright configuration loading, and unit tests with the revised dependency tree. See the [package manifest](../../package.json). |
| [Public assets](../../public) | The starter `file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, and `window.svg` have no tracked route or precache links. They are still directly addressable URLs. Check deployed request data before proposing removal. Preserve the active install icons. References to `/apple-touch-icon.png` in the favicon generator are part of its generated examples and do not establish use of the public asset by the app. |

## Active visual drift

Legacy `--page-cream`, `--ink-*`, `--accent-rust`, and `--accent-gold` references occur in 72 tracked files under `src/app`. Shared `ToolPanel` and `InfoBox` still use literal colors, arbitrary corner radii, and legacy spacing or shadows. Use a representative guide and workspace to compare light and dark themes, narrow layouts, and tool-specific styles before adopting MDS tokens in these shared components. [Tool page components](../../src/components/tool-page.tsx)

The legal footer still uses legacy borders and spacing. The Image Resizer comparison interface has active legacy color and sizing rules. Review these in focused visual batches that cover the legal navigation state and the comparison controls. Keep the global compact text adjustments for narrow and standalone layouts until their callers are verified. Timer ring geometry and colors embedded in generated images and documents serve functional purposes and need to be evaluated against their output contracts. [Legal footer](../../src/components/legal-page-layout.tsx) · [Image Resizer](../../src/app/image-resizer/image-resizer-tool.tsx) · [Global styles](../../src/app/globals.css)

## Verification

- The inventory used TypeScript symbol resolution over tracked code and text searches for direct imports, local callers, CSS selectors, assets, and configuration references. The installed dependency tree and package metadata were checked for the two dependency candidates. TypeScript passed with `--noUnusedLocals` and `--noUnusedParameters`, and all 25 unit tests passed.
- Compared with the [Phase 16 baseline](IMPLEMENTATION_STATUS.md#phase-16-performance-and-seo-validation), emitted CSS dropped from 148,181 to 140,096 bytes before compression. Measured browser CSS transfer fell from 24,573 to 23,637 bytes on Privacy, Percentage Calculator, and JSON Formatter. At 390px, measured JavaScript fell by 18, 1,116, and 1,118 bytes respectively.
- All 76 distinct paths in the route manifest matched the baseline. All 65 sitemap URLs and Offline returned HTTP 200, and the 66 pages matched in canonical, metadata, and parsed structured data. Sitemap, robots, and web app manifest output matched. The offline list retained 66 pages and 307 assets, with new build fingerprints and the same public and PDF assets.
- Compared the main content of Privacy, Percentage Calculator, and JSON Formatter at 390px and 1280px in light and dark mode. All 12 screenshot pairs had equal dimensions, nine matched pixel for pixel, and each remaining pair differed by at most five intensity levels per color channel in up to 231 pixels.
- Production build, lint, TypeScript with unused-code checks, and all 25 unit tests passed after the removals. The initial Playwright runs reported every test passing and stalled during web-server shutdown on Windows. A rerun against the already-started production and Storybook servers exited cleanly with 28 app tests and 14 component tests passing, including offline and visual checks.

The remaining candidates need separate review and approval before removal.
