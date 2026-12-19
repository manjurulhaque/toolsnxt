# Phase 17 cleanup plan

Inventory baseline `91e2c95`. The [migration plan](MIGRATION_PLAN.md) requires approval before removal. The first batch was approved and implemented.

## First removal batch

| Candidate | Reference check and proposed scope |
| --- | --- |
| Legacy `form-controls.tsx` | All seven exports were confined to the deleted module. The tracked routes, shared components, tests, stories, and scripts had no imports. Current forms use the shared field and workspace controls. See the [Phase 0 audit](AUDIT.md) for the original callers. |
| [Legacy legal layout](../../src/components/legal-page-layout.tsx) | `LegalPageLayout` and `TableOfContentsItem` were confined to the old layout and its props. Contact moved to `LegalPageTemplate` in `69d2a13`. The obsolete layout and its private helpers were removed. Current legal pages use `LegalStat`, `LegalPageFooter`, and the shared legal navigation. |
| [Legacy tool components](../../src/components/tool-page.tsx) | Removed `ToolPage`, `ToolIntro`, `HeroIntro`, `PanelHeaderActions`, `SummaryTile`, `ActionButton`, and `CheckboxOption` after finding no callers in tracked source, stories, or tests. Removing the old stateful actions also removed the need for a client boundary on the shared module. `PanelHeader` still renders `StatusPill` for its badge slot. |
| [Unused global styles](../../src/app/globals.css) | Removed `animate-rise`, `animate-rise-delayed`, and their `rise-in` keyframes after finding no tracked markup consumers. Removed `--accent-sand` with its sole consumer, `ActionButton`. The new production CSS contains none of these definitions. |

## Dependency removal batch

Removed `@types/jszip` and `ts-node` from the [package manifest](../../package.json) and regenerated the [lockfile](../../package-lock.json). npm dropped 15 package records, including the two direct dependencies. Each retained package record matched the baseline `824322d`.

| Candidate | Verified usage |
| --- | --- |
| `@types/jszip@3.4.0` | `npm explain` and the lockfile identify the root project as its only consumer. The stub declares `typings: null`. TypeScript resolved all ten `jszip` import sites across the five ZIP-producing tools and their browser tests to the declarations bundled with `jszip@3.10.2`. The ZIP runtime dependency stays in the manifest. |
| `ts-node@10.9.2` | `npm explain` and the lockfile identify the root project as its only consumer, with no other dependency or peer requirement. Tracked scripts and configs contain no direct references to `ts-node` or its registration variables. Unit tests run through `tsx`, which Vite also declares as an optional peer. Both current Playwright configurations loaded successfully and discovered 14 component tests and 19 focused app tests for the ZIP-producing routes. |

`npm ci --offline` succeeded in fresh verification checkouts. Both removed packages were absent, `jszip@3.10.2` and `tsx@4.23.15` resolved, and Playwright discovered the same tests from both checked-in configurations. Lint, TypeScript with unused-code checks, 25 unit tests, the Storybook build, and 14 component tests passed.

The clean Next.js production build passed with cached Geist and Geist Mono font bytes supplied through a temporary font response fixture because the verification checkout could not reach Google Fonts. The app's font configuration was untouched. All 19 focused browser tests passed across Batch Image Compressor, Image Converter, Image Resizer, Image to Favicon, and Image to PDF, covering archive contents and the offline export cases in those specs.

## Shared code removal batch

Reference checks used TypeScript symbol resolution across tracked app code, scripts, stories, and tests. Text searches also checked event names, storage keys, and window properties. The five privacy and tool registry tests passed on baseline `4d6ec80`.

| Removed | Verified scope |
| --- | --- |
| Seven [shared icons](../../src/components/icons.tsx) | `CompassIcon`, `LockIcon`, `MegaphoneIcon`, `ActivityIcon`, `HandStopIcon`, `LayersIcon`, and `CornerDownLeftIcon` resolve only to their own definitions. `CategoryIcon` uses `TargetIcon` internally. The Favicon mockup has an active local `LockIcon`. |
| `clampNumber` in [numbers.ts](../../src/lib/numbers.ts) | The shared export appears only at its declaration. Five tools use their own `clampNumber` functions. BMI and Body Weight Calculator use `formatNumber`, and file tools use `formatBytes`. |
| `getStoredTextSize` in [user-preferences.ts](../../src/lib/user-preferences.ts) | The standalone getter appears only at its declaration. The preference hook reads the stored size through its snapshot and exposes the active `setTextSize` function. The root layout reads the same storage key before hydration. |
| Unused custom event dispatch in [analytics.ts](../../src/lib/analytics.ts) | `trackToolInteraction` had no callers, and its `tool_interaction` event name appeared only in its body. The removal also covered `trackEvent`, `isGAEnabled`, the `sendGAEvent` import and re-export, their now-unused `GA_MEASUREMENT_ID` import, and the unused `Window.gtag` type declaration. `SiteAnalytics` uses `analyticsAllowed`, Google Analytics, and Vercel Analytics independently. The privacy tests call `analyticsAllowed` and `hasPrivacyOptOut`. |

The production build, TypeScript with unused-code checks, lint, and all 25 unit tests passed. The homepage, BMI Calculator, and Image to Favicon browser specs passed all 16 tests on a single-worker rerun. The initial two-worker run timed out once while waiting for the keyboard shortcuts dialog.

Browser smoke checks verified that the Focus category icon renders and that text size persists across reloads after choosing Extra Large and after restoring Normal. The checks verified that both analytics providers start when allowed and that Global Privacy Control and Do Not Track each suppress provider requests. Analytics requests were intercepted locally during verification.

## Further cleanup candidates

| Candidate | Evidence and validation needed |
| --- | --- |
| [Public assets](../../public) | The starter `file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, and `window.svg` have no tracked route or precache links. They are still directly addressable URLs. Check deployed request data before proposing removal. Preserve the active install icons. References to `/apple-touch-icon.png` in the favicon generator are part of its generated examples and do not establish use of the public asset by the app. |

## Legal footer styling batch

The [shared footer](../../src/components/legal-page-layout.tsx) serves About directly and Privacy, Terms, Cookies, Disclaimer, and Contact through the [legal template](../../src/templates/legal-page-template.tsx). The [content template](../../src/templates/content-page-template.tsx) sets the article area to light under either site theme.

On baseline `3f83eee`, all six footers rendered their six links in order, identified the current page, and fit at 320px with extra-large text. The About and Privacy footers had no reported Axe color-contrast violations in eight samples combining 320px and 1280px with both site theme settings. Captured screenshots, route metadata, structured data, and emitted page script baselines for comparison.

The contact panel and document navigation now use MDS surface, border, spacing, radius, typography, and link tokens. The document links use the shared minimum target size, and the selected document uses the primary color and semibold weight with `aria-current="page"`. The [About page](../../src/app/about/page.tsx) now renders the footer directly. Policy content, including Contact, still uses the article-level legacy color aliases.

The six footers matched the baseline for heading, destinations, navigation order, and current-page state. At 320px with extra-large text, all six fit without horizontal overflow and showed visible keyboard focus as users tabbed through the contact and legal links. Keyboard activation opened Contact from Privacy. All eight focused contrast checks passed on About and Privacy at 320px and 1280px with both site theme settings. Metadata, structured data, initial script counts, and emitted initial JavaScript bytes matched the baseline on all six routes.

The production build, lint, TypeScript with unused-code checks, 25 unit tests, and all 14 About and legal-page browser tests passed, including cached Contact.

## Image Resizer comparison styling batch

The [Image Resizer comparison dialog](../../src/app/image-resizer/image-resizer-tool.tsx) uses the shared native `Dialog` inside the workspace's light theme scope. The baseline split labels overlapped at 320px with extra-large text. The separate result gallery provides the comparison entry points.

The dialog now uses MDS surfaces, borders, type, spacing, buttons, and badges. The comparison buttons expose the selected mode with `aria-pressed`. The Before and After labels sit above the split image, where they can wrap outside the divider's path. The viewer scrolls to reach the stacked comparison panels on narrow screens. Touch cancellation releases the split drag or the momentary peek. The three views still use the native dialog, native range input, and transparency checkerboard.

The baseline at `0bbb38a` passed all three Image Resizer browser tests, including pixel checks, focus return, cancellation, and offline PNG export. A separate browser check captured all three modes at 320px and 1280px under both site theme settings. It verified range keyboard and pointer input, momentary peek and toggle, image navigation, a dialog download, and focus return, and recorded the downloaded PNG hashes. It also captured route metadata, structured data, and emitted initial script sizes.

All four dialog download hashes, route metadata, and structured data matched the baseline. The production route references 14 initial scripts totaling 933,843 bytes before compression, down 3,538 bytes. The production build, lint, TypeScript with unused-code checks, 25 unit tests, and all three Image Resizer browser tests passed. The narrow browser test now checks the split labels against the image bounds and verifies the pressed state when changing view. All 12 focused Axe contrast checks passed across the three modes, both widths, and both site theme settings.

An emulated 320 × 568 touch viewport with extra-large text passed split dragging, scrolling to the resized comparison panel, holding and releasing Peek, and closing the dialog by touch. Peek gets additional minimum viewport space so the short-screen controls and preview can be reached together.

## InfoBox styling batch

The [shared `InfoBox`](../../src/components/tool-page.tsx) appears in 33 tool guide modules and in the [Image Converter workspace](../../src/app/image-converter/image-converter-tool.tsx), where it displays changing messages. Cron Expression Builder, Pomodoro Timer, and Image Converter pass extra top margin through `className`. The guide and workspace containers both supply a light MDS scope under either site theme setting.

`InfoBox` now uses the MDS secondary surface, decorative border, muted foreground, body-small type, spacing, and extra-large radius. It continues to render a neutral container with the same children and caller-supplied classes.

On baseline `12a4069`, the Percentage Calculator example, Cron Expression Builder note, and Image Converter workspace box fit at 320px with extra-large text and at 1280px under both site theme settings. The 12 focused Axe contrast checks reported no violations. Image Converter showed the initial prompt, rejected a non-image file with the existing message, and reported when a PNG was added. Captured these layouts and the three routes' metadata, structured data, and initial script baselines for comparison.

All 12 repeated layout and contrast checks passed. Content, font size, padding, and the Image Converter messages matched the baseline. Extra margins in Cron Expression Builder, Pomodoro Timer, and Image Converter applied at both widths. Route metadata, structured data, and the initial script counts matched on all three sampled routes. Initial emitted JavaScript sizes matched on Percentage Calculator and Cron Expression Builder and dropped by five bytes on Image Converter.

The production build, lint, TypeScript with unused-code checks, all 25 unit tests, and all 10 focused browser tests passed, including the cached Image Converter export.

## Shared guide panel styling batch

The [shared guide module](../../src/components/tool-page.tsx) defines `ToolPanel`, `PanelHeader`, and the optional `StatusPill`. A JSX inventory of tracked modules found 807 `ToolPanel` and 807 `PanelHeader` instances in the 58 tool pages. Every header supplies its eyebrow and title. None of the current callers supplies a panel class override or optional header badge, and `StatusPill` is only referenced by the header. The [tool template](../../src/templates/tool-page-template.tsx) supplies the light MDS scope for guide content under either site theme setting.

`ToolPanel` now reuses the MDS `Card` primitive for spacing, radius, border, surface, and elevation. Guide cards allow long references and URLs to wrap. `PanelHeader` uses MDS label and card-heading typography with its existing `h2` element. The optional badge uses neutral MDS colors and caption typography. A server-rendered smoke check verified that panel, header, title, and badge class overrides still apply.

On baseline `2e742c7`, all 58 routes loaded and their guide containers fit at 320px with extra-large text. Three of the 807 panels had local overflow, involving long text or URLs in Image to ASCII Art's References, Screen Reader Simulator's Key Features & Inspection Tools, and XML Sitemap Generator's Step-by-Step Deployment Guide. The 16 focused contrast checks on Percentage Calculator, QR Code Generator, PDF Page Organizer, and Pomodoro Timer reported no violations. Captured the 58 guides' content and build signatures, and the four representative routes' screenshots for comparison.

All 58 prerendered guides matched the baseline for text, headings, and link destinations. All 807 panels fit at 320px with extra-large text, including the three previously overflowing panels. The 16 focused contrast samples reported no violations at 320px and 1280px under both site theme settings. Lint, TypeScript with unused-code checks, 25 unit tests, and all 12 focused browser tests passed, including cached QR Code Generator, PDF Page Organizer, and Pomodoro Timer.

The production build passed with a temporary response fixture using the 11 cached Geist and Geist Mono font subsets because Google Fonts was unreachable. All 58 metadata and structured-data signatures matched the baseline after accounting for Next.js's generated `next-size-adjust` font meta tag, which was absent in the fixture build. Initial script counts matched, and initial emitted JavaScript measured ten additional bytes on each route. The baseline and verification builds used different font delivery paths, so the measured size change includes that difference.

## Educational disclaimer styling batch

The [shared EducationalDisclaimerCard](../../src/components/educational-disclaimer.tsx) is used once on every registered tool page. A JSX inventory found 40 educational, seven medical, seven technical, three security, and one financial disclaimer. All 58 callers request an `h2` heading. Blood Pressure Log supplies the custom badge “Reading log.”

On baseline `262c824`, all 58 disclaimer cards loaded with the expected heading level and legal link and fit at 320px with extra-large text. All 24 focused Axe contrast checks on Age Calculator, BMI Calculator, Loan Calculator, Hash Generator, Cron Expression Builder, and Blood Pressure Log reported no violations across both widths and site theme settings. Captured the disclaimer content and link signatures for all 58 pages and six representative visual baselines, using the existing cached-font production build.

The shared disclaimer now uses the MDS Card, neutral Badge, heading and body type, accent icon surface, and primary link roles. Text wraps in the icon and title row, and the legal link uses the shared minimum target size. A server-rendered check verified the default and custom headings, badge, body, and class override. All 58 guide, heading, link, metadata, and structured-data signatures matched the baseline, as did the counts and bytes of the initial scripts on all 58 routes. The production build passed using the same cached Geist font fixture as the baseline.

All 58 disclaimer cards matched the baseline content and link signatures and fit at 320px with extra-large text. All 24 focused contrast checks passed across the five notice types and the custom Blood Pressure Log badge at 320px and 1280px under both site theme settings. The first Age Calculator reflow sample was repeated after its stylesheet loaded to confirm its computed light theme and fit.

Lint, TypeScript with unused-code checks, all 25 unit tests, and 24 focused browser tests passed across Age Calculator, Blood Pressure Log, BMI Calculator, Cron Expression Builder, Hash Generator, Loan Calculator, and Percentage Calculator, including the cached tool workflows.

## Final legacy token removal batch

The completed shared-component migrations removed the last consumer of `--accent-gold`. At baseline `dbbe34f`, that variable and `--color-background` and `--color-foreground` occur only as declarations in [globals.css](../../src/app/globals.css) within tracked application code, stories, tests, and scripts. Each also occurs once in the production CSS. No tracked class uses the corresponding unprefixed background, foreground, border, or ring utility and no tracked code reads those custom properties dynamically.

Removed all three declarations and verified their absence from the tracked application source and emitted CSS. The production build, lint, TypeScript with unused-code checks, all 25 unit tests, and six browser tests for offline recovery and site indexing passed.

Both production builds used the same cached Geist font fixture. Emitted CSS dropped from 334,468 to 334,372 bytes before compression. All 76 route-manifest paths, sitemap, robots, web app manifest, and the metadata and structured data of 66 pages matched the baseline. All 65 sitemap URLs plus Offline returned HTTP 200. The offline list retained 66 pages and 297 assets with new build fingerprints and identical non-build asset paths.

Compared Home, Percentage Calculator, and Privacy at 390px and 1280px under both site theme settings. Eleven of the 12 screenshot pairs matched pixel for pixel. The desktop dark homepage had three differing pixels, with a maximum difference of one intensity level per color channel.

## Active visual drift

The remaining five legacy color roles are active across 72 tracked files under `src/app`: `--page-cream`, `--ink-900`, `--ink-800`, `--ink-700`, and `--accent-rust`. Across tracked source, the respective `var()` reference counts are 171, 894, 43, 819, and 133. Continue to review route-local aliases, hardcoded colors, arbitrary sizes, and typography within their existing feature contracts. Directly addressable public assets are pending evidence about deployed URL usage before removal.

Keep the global compact text adjustments for narrow and standalone layouts until their callers are verified. Timer ring geometry and colors embedded in generated images and documents serve functional purposes and need to be evaluated against their output contracts. [Global styles](../../src/app/globals.css)

## Verification

- The inventory used TypeScript symbol resolution over tracked code and text searches for direct imports, local callers, CSS selectors, assets, and configuration references. The installed dependency tree and package metadata were checked for the two dependency candidates. TypeScript passed with `--noUnusedLocals` and `--noUnusedParameters`, and all 25 unit tests passed.
- Compared with the [Phase 16 baseline](IMPLEMENTATION_STATUS.md#phase-16-performance-and-seo-validation), emitted CSS dropped from 148,181 to 140,096 bytes before compression. Measured browser CSS transfer fell from 24,573 to 23,637 bytes on Privacy, Percentage Calculator, and JSON Formatter. At 390px, measured JavaScript fell by 18, 1,116, and 1,118 bytes respectively.
- All 76 distinct paths in the route manifest matched the baseline. All 65 sitemap URLs and Offline returned HTTP 200, and the 66 pages matched in canonical, metadata, and parsed structured data. Sitemap, robots, and web app manifest output matched. The offline list retained 66 pages and 307 assets, with new build fingerprints and the same public and PDF assets.
- Compared the main content of Privacy, Percentage Calculator, and JSON Formatter at 390px and 1280px in light and dark mode. All 12 screenshot pairs had equal dimensions, nine matched pixel for pixel, and each remaining pair differed by at most five intensity levels per color channel in up to 231 pixels.
- Production build, lint, TypeScript with unused-code checks, and all 25 unit tests passed after the removals. The initial Playwright runs reported every test passing and stalled during web-server shutdown on Windows. A rerun against the already-started production and Storybook servers exited cleanly with 28 app tests and 14 component tests passing, including offline and visual checks.

Phase 17 is complete for the verified and approved batches. Carry the active route-local visual values and externally addressable asset candidates forward as documented debt. Further deletions require verified references and approval.

### Post-release tool palette correction

All registered tool routes now use semantic MDS backgrounds, foregrounds, control colors, and theme inheritance from the homepage. The tool-route references to the five legacy aliases listed above have been replaced. Existing secondary-page references remain in the inventory, and explicitly chosen image and document preview colors are part of their functional contracts. The maintenance validation is recorded in [Implementation status](IMPLEMENTATION_STATUS.md).

### Post-release secondary-page palette correction

The content, legal and recovery templates and the five policy and support pages now use the selected site theme. Article panels, table headers and borders, code examples, links, icons, and status notices use semantic roles. The seven secondary routes share the homepage background in light and dark modes. The five legacy alias declarations remain in `globals.css` with no source `var()` references. The directly addressable public assets remain pending deployed usage evidence. See the [secondary-page validation](IMPLEMENTATION_STATUS.md#post-release-maintenance-secondary-page-theme-consistency).

### Post-release legacy color token retirement

After the tool and secondary-page palette corrections, the remaining cream, ink and rust aliases had no application consumers. The five declarations have been removed from `globals.css`. Tailwind had also generated two unused utilities from literal governance test fixtures, which now construct their test inputs without emitting those utilities. The production CSS is identical to the baseline after removing the five declarations and two unused rules, reducing total CSS by 208 bytes. The drift checker rejects all nine retired color tokens across existing and new source files. The Phase 17 baseline is retained as the historical inventory. See the [retirement validation](IMPLEMENTATION_STATUS.md#post-release-maintenance-legacy-color-token-retirement).
