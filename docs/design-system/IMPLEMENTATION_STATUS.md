# Implementation status

| Item | Current state |
| --- | --- |
| Last completed phase | Phase 5 · Component documentation and testing |
| Last completed batch | Phase 4, batch 4 · Feedback primitives |
| Current gate | Awaiting explicit approval for Phase 6 · Global application shell |
| Completed phases | Phase 0 audit through Phase 5 component documentation and testing |
| Pending phases | Phases 6–19 |
| Target release | MDS 1.0.0, unreleased |
| Implemented MDS components and tokens | Scoped tokens, base styles, layout primitives, core actions and fields, selection controls, overlays and navigation, Alert, Toast, Progress, and Skeleton. |
| Migrated pages | PageShell and toast feedback are used globally. Core primitive pilots cover keyboard shortcuts, text-size settings, Meta Tag Generator, Markdown Previewer, JSON Formatter, Image Converter, Time Zone Converter, Batch Image Compressor, and PDF Page Organizer. Broader migrations remain pending. |
| Architecture decisions | See [MDS-001 through MDS-019](DECISIONS.md). Theme persistence and new route decisions remain phase gated. |

## Known issues and technical debt

- Legacy visual values span global CSS, shared components, and route-local styles. Some rust text and subtle control boundaries require contrast review.
- The current shell lacks a global skip link. Shortcut help now uses the native MDS dialog. Other legacy overlays, including textarea focus mode and image previews, still need review. Complete focus and forced-colors verification at component and route level remains pending.
- The shared tool module includes static UI and stateful actions. Legacy ActionButton may still display early copy success. Meta Tag Generator now checks the clipboard result. Discovery filtering overlaps in two components.
- The homepage’s declared search-action URL is not wired to the inspected directory code. Verify browser behavior and SEO requirements before changing it.
- Full app-wide accessibility, cross-browser visual coverage, physical-device PWA behavior, and performance baselines remain outstanding. Phase 5 established automated Storybook coverage and initial Windows Chromium visual baselines.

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

### Phase 3

| Check | Result |
| --- | --- |
| Type checking and production build | Passed. Next.js generated all 266 static outputs. |
| Lint | Passed with cache disabled. |
| Automated unit tests | Passed. All 11 existing tests passed. |
| Layout and text scaling | Passed in Chromium for all six primitives at 320px, 390px, 768px, 1024px, and 1280px. Also checked 200% text sizing in the 320px fixture and a saved extra-large text setting on the calculator. |
| Production route and functionality smoke | Passed for home, Percentage Calculator, PDF Page Organizer, privacy, and offline at 375px, 768px, and 1280px. Verified Geist font inheritance, live percentage updates, search keyboard navigation, and four infrastructure endpoints. |
| Keyboard focus and motion | Passed for keyboard buttons, a visible label for a hidden file input, and a number-field-style inset outline. Verified forced colors and reduced-motion CSS in Chromium, plus keyboard scroll behavior in the production search dialog. |
| Standalone safe areas | Passed with simulated nonzero Chromium safe-area insets and the standalone fallback attribute. Verified that the compiled display-mode rule selects the same settings. |
| Responsive finding | Percentage Calculator had pre-existing number-field overflow at 375px, which increased with Geist. The shared number field now shrinks within the grid. Rechecked at 375px and at 390px with extra-large text. |
| Full accessibility, visual regression, installed-device PWA, and performance | Not Run. |

### Phase 4, batch 1

| Check | Result |
| --- | --- |
| Type checking and production build | Passed. Next.js generated all 266 static outputs. |
| Lint | Passed with cache disabled. |
| Automated unit tests | Passed. All 15 tests passed, including native action and field attributes, separator semantics, and clipboard outcomes. |
| Component browser checks | Passed in Chromium for button sizes, keyboard activation states and focus, field labels and errors, read-only and disabled states, light and dark colors, forced colors, reduced motion, and 200% text in the fixture. |
| Production pilot | Passed at 320px, 390px, 768px, and 1280px. Verified Meta Tag Generator's output escaping, accessible labels, preview updates, reset and sample behavior, loading and denied or successful clipboard writes, and canonical URL. Neighboring tool and infrastructure smoke checks passed. |
| Cross-browser accessibility, assistive-technology review, visual regression, and installed PWA | Not Run. |

### Phase 4, batch 2

| Check | Result |
| --- | --- |
| Type checking and production build | Passed. Next.js generated all 266 static outputs. |
| Lint | Passed with cache disabled. |
| Automated unit tests | Passed. All 17 tests passed, including native selection markup and the combobox committed value. |
| Production browser checks | Passed in Chromium for four workspaces. Verified meta tag and JSON output, image settings and lossless disabling, time-zone selection and swap, and relevant route reflow from 320px to 1280px. |
| Keyboard and accessibility | Passed Chromium accessibility-tree checks for control names and roles. Verified Space, arrows, Enter, Escape, Tab, and pointer selection, plus dark styling, forced colors, and reduced motion. |
| Cross-browser and screen-reader sessions, image export, visual regression, and installed PWA | Not Run. |

### Phase 4, batch 3

| Check | Result |
| --- | --- |
| Type checking and production build | Passed. Next.js generated all 266 static outputs. |
| Lint | Passed with cache disabled. |
| Automated unit tests | Passed. All 20 tests passed, including disclosure, overlay, and tab semantics. |
| Chromium interaction checks | Passed on the home page, Meta Tag Generator, and Markdown Previewer. Checked tooltip hover and Escape, modal focus and backdrop dismissal, text-size persistence, accordion activation, tab switching, menu keyboard behavior, focus return, and forced colors and reduced motion. |
| Responsive and behavior checks | Passed overlay viewport bounds and Markdown reflow at widths from 320px to 1280px. Verified generated HTML copy, remote-image opt-in safeguards, and unchanged Markdown parsing and Meta Tag Generator FAQ metadata. |
| Cross-browser, screen-reader, visual regression, and installed PWA | Not Run. |

### Phase 4, batch 4

| Check | Result |
| --- | --- |
| Type checking and production build | Passed. Next.js generated all 266 static outputs. |
| Lint | Passed with cache disabled. |
| Automated unit tests | Passed. All 22 tests passed, including announcement markup, native progress values, and skeleton accessibility. |
| Toast behavior | Passed in Chromium. Verified separate polite and urgent regions, wrapping at 320px, pause while focused, automatic expiry, persistent errors, dismissal, and return to the originating control. |
| File workflows | Passed in Chromium. Compressed a real image alongside a corrupt file, checked both progress modes and the ZIP contents, opened a valid PDF after an invalid-file error, compared skeleton and thumbnail dimensions, and verified reordered pages in the exported PDF. |
| Responsive and media settings | Passed PDF reflow at 320px, 390px, 768px, and 1280px. The progress fixture verified native indeterminate semantics and static forced-colors and reduced-motion styling. |
| Cross-browser, screen-reader sessions, visual regression, and installed PWA | Not Run. |

### Phase 5

| Check | Result |
| --- | --- |
| Storybook | Passed. The loopback development server exposed eight stories across five documentation groups. The static showcase built successfully. |
| Production build and type checking | Passed. The existing Geist download required network access after the sandboxed attempt could not reach Google Fonts. The production smoke check returned 404 for four showcase entry points and 200 for app and infrastructure routes. |
| Lint and unit tests | Passed. All 22 existing unit tests passed. |
| Browser component suite | Passed. All 11 Playwright tests passed. Axe scanned eight stories in each of light and dark themes. Keyboard interactions, focus return, feedback timing, and system theme were checked in the pinned Chromium build. |
| Visual comparisons | Passed. Four reviewed Windows Chromium baselines matched on a second run, covering actions and fields at 390px and 1100px in both themes. The showcase uses system font stand-ins. |
| Dependency resolution | Passed. All 569 pre-existing dependency records were preserved. Storybook, Vite, Playwright, and axe are development dependencies. |
| Other browsers and manual assistive technology | Not Run. Commands and scope are recorded in [Component testing](COMPONENT_TESTING.md). |

## Resume here

Read [Decisions](DECISIONS.md), the [component testing guide](COMPONENT_TESTING.md), and the Phase 6 gate in the [migration plan](MIGRATION_PLAN.md). After explicit approval, inspect desktop and mobile navigation, breadcrumbs, global search, text-size preferences, and the PWA shell. Record baseline routes and keyboard behavior before changing the shell.
