# Implementation status

| Item | Current state |
| --- | --- |
| Last completed phase | Phase 19, MDS 1.0.0 release acceptance |
| Last completed batch | Post-release maintenance, legal and transparency page revision |
| Current gate | Review the revised legal and transparency documents and maintained publication dates. Keep the [post-release follow-up](RELEASE_VALIDATION.md#post-release-follow-up) open. |
| Completed phases | Phase 0 through Phase 19 under the approved release acceptance criteria |
| Post-release follow-up | Phase 15 manual accessibility, physical-device and native high-contrast checks, and Phase 16 deployed field performance and crawl/indexing evidence. |
| Current release | MDS 1.0.0, approved 2026-12-18 |
| Implemented MDS components and tokens | Scoped tokens, base styles, layout and discovery, core actions and fields, overlays and feedback, shared tool workspace and file controls, and calculator, converter, file-processing, text-processing, generator, code-editor, image-editor, comparison, lookup, and multi-step patterns. |
| Migrated pages | Phase 13 migrates Age Calculator, Time Zone Converter, Word / Character Counter, Markdown Previewer, HTML to Markdown, Typing Speed Test, Lorem Ipsum Generator, Barcode Generator, Gradient Generator, UUID Generator, Password Generator, Hash Generator, XML Sitemap Generator, Robots.txt Generator, Meta Tag Generator, Cron Expression Builder, Loan Calculator, BMI Calculator, Body Weight Calculator, Creatinine Clearance Calculator, Blood Pressure Log, Pregnancy Due Date Calculator, Target Heart Rate Calculator, Sleep Calculator, YAML JSON Converter, HTML CSS JS Minifier, CSV to JSON Converter, URL Encoder / Decoder, Base64 Encoder / Decoder, JWT Decoder, JSON to TypeScript, Image to Favicon, Image to ASCII Art, Image Converter, Batch Image Compressor, PDF Merge, PDF Split, the PDF Page Organizer page template, PDF Compress, PDF to Images, Color Converter, Color Contrast Checker, SVG Optimizer, Scientific Calculator, the Unit Converter page template, Screen Reader Simulator, Countdown Timer, Stopwatch, Interval Timer, Pomodoro Timer, the Case Converter, Text Diff Checker, Regex Tester, JSON Formatter, QR Code Generator, Image Resizer, and Image to PDF page templates. Phase 14 moves Contact & Support onto the shared legal page template. Phase 11 redesigns the homepage and its discovery surfaces. Phase 10 templates also cover Percentage Calculator, About, Privacy, Terms, Cookies, Disclaimer, and Offline. All 58 registered tool pages use the shared tool page template and registry-backed related links. Phase 9 pilots cover Percentage Calculator, Unit Converter, PDF Page Organizer, Case Converter, QR Code Generator, JSON Formatter, Image Resizer, Text Diff Checker, Regex Tester, and Image to PDF. |
| Architecture decisions | See [MDS-001 through MDS-106](DECISIONS.md). New route decisions remain phase gated. |

## Known issues and technical debt

- The homepage, all registered tool routes, and all seven secondary pages use the MDS semantic palette in both themes. All nine retired color tokens are prohibited in source and absent from production and Storybook CSS. Directly addressable asset candidates remain recorded in the [cleanup plan](CLEANUP_PLAN.md).
- Representative overlays, including textarea focus mode, have been checked for keyboard operation, focus return, and reflow. Complete native high-contrast and assistive-technology verification remains pending.
- Manual screen-reader and physical-device touch and PWA checks remain open. Phase 19 completed representative WebKit checks. Real-user performance data and live crawl/indexing evidence for the deployed origin remain unavailable.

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

### Phase 6

| Check | Result |
| --- | --- |
| Production build, types, lint, and unit tests | Passed. Next.js generated all 266 static outputs. Lint reported zero warnings and all 22 unit tests passed. |
| Responsive production shell | Passed at 320px, 390px, 768px, and 1280px on home, Percentage Calculator, privacy, and offline. Verified one main landmark per sampled route, skip-link focus, breadcrumbs, and primary navigation with the largest text setting. |
| Search and preferences | Passed. Verified keyboard search and result navigation, Escape focus return, favorites and recents, empty results, shortcut help, text-size persistence, OS theme changes, explicit overrides, reload, and cross-tab theme synchronization. |
| Accessibility | Axe passed on the header, footer, breadcrumbs, and open search at 390px and 1280px in both themes. Reviewed mobile and desktop Chromium captures. At 320px, verified navigation and search bounds with 200% root text, forced colors, and reduced motion. |
| Component regression suite | All 11 Playwright tests passed, including the four existing Windows Chromium visual comparisons. |
| PWA | Chromium served a cached tool route through the production service worker while offline. The connectivity notice followed offline and online transitions. Simulated install acceptance and verified that the update button requested service-worker activation. |
| SEO and routes | Titles, canonical links, and JSON-LD matched the baseline across 68 prerendered documents. Sitemap, robots, manifest, and service-worker endpoints returned 200. |
| Other browsers and manual assistive technology | Not run. Physical-device installation and service-worker update activation remain for broader validation. |

### Phase 7

The registry's slugs drive paths and IDs. Existing favorites and recents continue to store paths. Add an entry in [the registry](../../src/lib/tools.ts) and configure its category in [the category list](../../src/lib/tool-categories.ts) when needed. The published list powers discovery. Publication status applies to registry consumers. Each Next.js page still controls its own public route and rendered metadata. Offline eligibility controls precaching and the offline shortlist. It describes use after initial caching and allows optional network features, such as Markdown remote images.

The directory uses shared `CategoryCard`, `ToolGrid`, and `ToolCard` components. The directory and global modal share matching, categories and search suggestions. The modal retains its favorite-first order before a query. `RelatedTools` reads ordered IDs for Percentage Calculator, Meta Tag Generator, Markdown Previewer, and PDF Page Organizer. Other tool pages still own their editorial related links.

| Check | Result |
| --- | --- |
| Production build, types, and lint | Passed. Next.js generated all 266 static outputs, and lint reported zero warnings. |
| Automated tests | All 25 unit tests and 11 Storybook Playwright tests passed, including the four existing screenshot baselines. |
| Directory and global search | Passed in production Chromium at 320px, 768px, and 1280px. Verified grouped cards, compact mode persistence, aliases, category filters, favorites, recents, keyboard activation, and Escape focus return with a populated query. |
| Accessibility | Axe passed on the sampled category cards, global search, and related navigation. Cross-browser and manual assistive-technology validation remain pending. |
| Registry and SEO parity | All 58 entries, 15 category positions, and 68 prerendered SEO documents matched the Phase 6 baseline. Sitemap entries and service-worker paths matched. Verified the featured link order and all four migrated related-link sections in production. |
| Offline | The production service worker served a cached registry route without network connectivity. The offline directory returned its existing 12 links. |

### Phase 8

Implemented the [shared workspace and file contracts](COMPONENT_SPECIFICATION.md#shared-tool-and-file-components) and exercised them in the development-only Storybook. Production tool migration is reserved for the interaction pattern phases.

| Check | Result |
| --- | --- |
| Build, types, and lint | Passed. Next.js generated all 266 static outputs. |
| Automated tests | All 25 unit tests and 14 Storybook Playwright tests passed, including the four existing Windows Chromium screenshot baselines. |
| Workspace interaction | Verified native keyboard file selection and reset, dropped files, stable identity for repeated filenames, removing a file and returning focus, validation recovery, advanced settings, cancellation, and progress in both modes. |
| Result actions | Verified copy success and failure, repeated activation during a pending copy, matching downloaded bytes, and download error feedback. The production QR Code Generator still downloaded matching SVG and announced success. |
| Accessibility and deployment | Axe passed on both new stories in light and dark themes. Checked stacked and side-by-side workspace bounds at 320px and 1280px. Four Storybook paths returned 404 in production. Manual assistive-technology and cross-browser checks remain pending. |

### Phase 9, calculator pilot

Percentage Calculator is the first representative tool. The [baseline and component contract](TOOL_PATTERNS.md#calculator-pilot) describe each mode and its expected behavior. No other calculator has adopted the pattern in this batch.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs, and all 25 unit tests passed. |
| Component regression suite | All 14 Storybook Playwright tests passed, including the four existing visual baselines. |
| Functional and SEO parity | The same production Playwright workflow passed before and after migration. It checked all four modes, decimals, negative values, zero denominators, rounding, sample reset, and reload. Formulas and formatting matched the original source. All 12 page metadata fields and structured data blocks matched the baseline. |
| Accessibility and responsive behavior | The workspace passed axe in Chromium. Keyboard order, live output, visible focus in forced colors, and layout at 320px, 768px, and 1280px were verified. Responsive checks used the largest app text setting. Cross-browser and manual screen-reader checks remain pending. |
| Offline | The production service worker served the cached calculator and it recalculated without a network connection. |

### Phase 9, converter pilot

Unit Converter uses the [shared converter pattern](TOOL_PATTERNS.md#converter-pilot). Percentage Calculator now imports the common numeric field. Unit Converter retains its existing conversion factors, formulas, rounding, and source value when switching or swapping units.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs, and all 25 unit tests passed. |
| Component regression suite | All 14 Storybook Playwright tests passed, including the four existing visual baselines. |
| Production browser tests and SEO | Both calculator and converter workflows passed. The before-and-after converter test covered all six families, negative and affine temperature conversion, matching units, swap, rounding, empty input, and reload. All 12 metadata fields and structured data blocks matched. |
| Accessibility and responsive behavior | Chromium verified layout at 320px, 768px, and 1280px with the largest app text setting. Axe passed on the workspace. Keyboard order, swap focus, target highlighting, and forced-colors focus were checked. Manual screen-reader and cross-browser checks remain pending. |
| Offline | The production service worker served the cached converter and converted Celsius to Fahrenheit offline. |

### Phase 9, file-processing pilot

PDF Page Organizer uses the [shared single-file workspace](TOOL_PATTERNS.md#file-processing-pilot). Its PDF.js preview rendering and PDF export implementation remain route-local.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs, and all 25 unit tests passed. |
| Before-and-after browser tests and SEO | Verified previews, wrong-type and corrupt-file errors, drag and button reorder, rotation, removal, last-page protection, reset, replacement, and clearing. The exported PDF had the expected order and rotation. All 12 metadata fields and structured data blocks matched. Six production browser tests passed. |
| Component regression suite | All 14 Storybook Playwright tests passed, including the four existing visual baselines. |
| Accessibility and recovery | Axe passed on the loaded workspace in Chromium. Checked layout at 320px, 768px, and 1280px with the largest app text setting. Verified keyboard file selection, focus return after removal, and retry after a simulated download failure. Manual screen-reader and cross-browser checks remain pending. |
| Offline | The cached production route rendered both previews and exported the reordered PDF without a network connection. |

### Phase 9, text-processing pilot

Case Converter uses the [shared text-processing workspace](TOOL_PATTERNS.md#text-processing-pilot). The transformation and word-count rules remain route-local, including ASCII word splitting for word-based styles.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs, and all 25 unit tests passed. |
| Before-and-after browser tests and SEO | All nine transforms, sample and clear actions, focus-mode editing, read-only output, copying, counts, accented-text behavior, and reload passed. The 12 metadata fields and structured data blocks matched the baseline. Nine production browser tests passed. |
| Component regression suite | All 14 Storybook Playwright tests passed, including the four existing visual baselines. |
| Accessibility and recovery | Axe passed on the workspace in Chromium. Verified the layout at 320px, 768px, and 1280px with the largest app text setting, focus entry and return, Escape, forced-colors focus, and denied clipboard writes followed by a successful retry. Cross-browser and manual screen-reader checks remain pending. |
| Offline | The cached production page transformed text without a network connection. |

### Phase 9, generator pilot

QR Code Generator uses the [shared generator workspace](TOOL_PATTERNS.md#generator-pilot). Encoding, color escaping, SVG serialization, and numeric clamping match the baseline source.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Before-and-after browser tests and SEO | Verified all presets, the UTF-8 byte limit, empty input, numeric clamping, color changes, clipboard output, and SVG export. An independent decoder read the generated download. All 12 metadata fields and structured data blocks matched. Eleven production browser tests passed. |
| Component regression suite | All 14 Storybook Playwright tests passed, including the four existing visual baselines. |
| Accessibility and responsive behavior | Axe passed on the Chromium workspace. Verified a single main landmark, labeled color inputs, forced-colors focus, and scaled preview bounds at 320px, 768px, and 1280px with the largest app text setting. Verified retry after simulated copy and download errors. Cross-browser and manual assistive-technology checks remain pending. |
| Offline | The cached production page generated and downloaded SVG without a network connection. |

### Phase 9, code-editor pilot

JSON Formatter uses the [shared code-editor workspace](TOOL_PATTERNS.md#code-editor-pilot). Parsing, recursive sorting, serialization, and statistics match the baseline source.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs, and all 25 unit tests passed. |
| Before-and-after browser tests and SEO | Verified spacing and minification, nested key sorting, counts, valid scalars, invalid input, sample and clear actions, copy, and focus mode. All 12 metadata fields and structured data blocks matched. Fourteen production browser tests passed. |
| Component regression suite | All 14 Storybook Playwright tests passed, including the four existing visual baselines. |
| Accessibility and responsive behavior | Axe passed on the workspace in Chromium. Verified named editor fields, parse-error descriptions, focus return, clipboard retry, and layout at 320px, 768px, and 1280px with the largest app text setting. Other browsers and manual screen-reader checks remain pending. |
| Offline | The cached production formatter validated, sorted, and minified JSON offline. |

### Phase 9, image-editor pilot

Image Resizer uses the [shared image-editor workspace](TOOL_PATTERNS.md#image-editor-pilot). Canvas drawing, fit and crop math, image encoding, and ZIP creation remain route-local.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Before-and-after browser tests and SEO | Verified invalid file guidance, aspect lock, fit and crop pixels, percentage scaling, comparison, individual downloads, ZIP entry names and dimensions, and clearing. All 12 metadata fields and structured data blocks matched. All 16 production browser tests passed. |
| Component regression suite | All 14 Storybook Playwright tests passed, including the four existing visual baselines. |
| Accessibility and responsive behavior | Axe passed on the loaded workspace in Chromium after fixes for WebP controls overflowing and low contrast. Checked reflow at 320px, 768px, and 1280px with the largest app text setting. Verified keyboard file selection, quality control state, comparison focus return, and cancellation with a completed result. Cross-browser and manual screen-reader checks remain pending. |
| Offline | The cached production app imported an 8×4 PNG and downloaded a 4×2 PNG without a network connection. |

### Phase 9, comparison pilot

Text Diff Checker uses the [shared comparison workspace](TOOL_PATTERNS.md#comparison-pilot). Line matching and patch generation remain route-local and match the baseline implementation.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Before-and-after browser tests and SEO | Verified counts, case and whitespace options, copied patch text, clear, sample, and both focus-mode editors. All 12 metadata fields and structured data blocks matched. All 19 production browser tests passed. |
| Component regression suite | All 14 Storybook Playwright tests passed, including the four existing visual baselines. |
| Accessibility and responsive behavior | Axe passed on the workspace in Chromium. Checked semantic row labels, keyboard scrolling, responsive reading order, clipboard failure and retry, and reflow at 320px, 768px, and 1280px with the largest app text setting. Cross-browser and manual screen-reader checks remain pending. |
| Offline | The cached production app accepted new text in both editors and rendered the diff without a network connection. |

### Phase 9, lookup pilot

Regex Tester uses the [shared lookup workspace](TOOL_PATTERNS.md#lookup-pilot). The route owns the JavaScript pattern, flags, preview, match details, and clipboard contents.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Before-and-after browser tests and SEO | Verified match highlights, indices, capture groups, flags, empty and invalid results, clipboard text, clear, and sample. All 12 metadata fields and structured data blocks matched. All 23 production browser tests passed. |
| Component regression suite | All 14 Storybook Playwright tests passed, including the four existing visual baselines. |
| Accessibility and responsive behavior | Axe passed on the workspace in Chromium. Checked associated validation, keyboard scrolling, reading order, clipboard retry, and reflow at 320px, 768px, and 1280px with the largest app text setting. Cross-browser and manual screen-reader checks remain pending. |
| Offline | The cached production app accepted a new pattern and text and displayed the capture group without a network connection. |

### Phase 9, multi-step pilot

Image to PDF uses the [shared multi-step workspace](TOOL_PATTERNS.md#multi-step-pilot). The route owns image manipulation, settings, conversion progress, PDF and ZIP generation, and native PDF preview content.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Before-and-after browser tests and SEO | Verified drag and keyboard reordering, rotation, duplication, removal, preview, merged PDF page order and dimensions, ZIP filenames, and Clear. All 12 metadata fields and structured data blocks matched. All 26 production browser tests passed. |
| Component regression suite | All 14 Storybook Playwright tests passed, including the four existing visual baselines. |
| Accessibility and responsive behavior | Axe passed on the loaded workspace in Chromium. Verified file-picker validation, focus after removal, keyboard preview and focus return, and reflow at 320px, 768px, and 1280px with the largest app text setting. Cross-browser PDF preview and manual screen-reader checks remain pending. |
| Offline | The cached production app imported an 8-by-4-pixel PNG and exported an 8-by-4-point PDF without a network connection. |

### Phase 10, batch 1

Percentage Calculator uses the [shared tool page template](PAGE_TEMPLATES.md#tool-page-pilot). The route still provides the calculator, metadata, structured data, and supporting content.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route, metadata, and static content | Preserved the calculator URL, all 12 metadata and structured data entries, all 21 heading texts, and all 65 sitemap URLs. |
| Production browser suite | All 27 tests passed across the initial run and a serial rerun. Two tests on QR Code Generator and Regex Tester timed out in the parallel run and passed on retry. |
| Component regression suite | All 14 Storybook Playwright tests passed, including the four existing visual baselines. |
| Accessibility and responsive behavior | Axe passed on the full calculator page content in Chromium after the guide and disclaimer contrast correction. Verified skip-link focus, heading order, related links, keyboard controls, FAQ disclosure, and reflow at 320px, 768px, and 1280px with the largest app text setting. Cross-browser and manual screen-reader checks remain pending. |
| Offline | The cached page displayed the template and calculated 20 percent of 200 as 40 without a network connection. |

### Phase 10, batch 2

About uses the [shared content page template](PAGE_TEMPLATES.md#content-page-pilot). Its section data drives both the article and contents navigation. Publishing details, metadata, and structured data stay with the route.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route, metadata, and static content | Matched all 10 metadata and structured data entries, 8 heading texts, 10 article paragraphs, 14 distinct link destinations, and all 65 sitemap URLs. |
| Browser and accessibility tests | All 29 production browser tests passed. Chromium axe passed on About's main landmark. Verified skip-link focus, fragment focus, contact navigation, and reflow at 320px, 768px, and 1280px with the largest app text setting. Cross-browser and manual screen-reader checks remain pending. |
| Component regression suite | All 14 Storybook Playwright tests passed, including the four existing visual baselines. |
| Offline | The cached About page loaded and its contents link focused the publisher contact section without a network connection. |

### Phase 10, batch 3

Privacy, Terms, Cookies, and Disclaimer use the [shared legal page template](PAGE_TEMPLATES.md#legal-page-batch). The routes own their policy text, publication dates, and structured data.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route, metadata, and static content | Matched the original article text, headings, dates, 39 section IDs, link destinations, 40 metadata and structured data entries, and all 65 sitemap URLs. |
| Browser and accessibility tests | All 37 production browser tests passed. Chromium axe passed on the four legal documents. Verified skip-link and fragment focus, scrollable storage tables, and reflow at 320px, 768px, and 1280px with the largest app text setting. Cross-browser and manual screen-reader checks remain pending. |
| Component regression suite | All 14 Storybook Playwright tests passed, including the four existing visual baselines. |
| Offline | All four cached legal documents loaded and their contents links focused the selected sections without a network connection. |

### Phase 10, batch 4

The offline route uses the [shared recovery page template](PAGE_TEMPLATES.md#recovery-page-pilot). The route retains metadata, recovery actions, and the directory of cached tools.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and metadata | Matched the original metadata, `robots.txt`, and all 65 sitemap URLs. The offline page remains `noindex, nofollow` and outside the sitemap. |
| Production browser suite | All 41 tests passed across the final run and retry. The Case Converter test timed out in the full run and passed on its own. |
| Component regression suite | All 14 Storybook Playwright tests passed after retrying a server startup timeout, including the four existing visual baselines. |
| Accessibility and responsive behavior | Chromium axe passed on the main landmark. Verified skip-link focus, action and cached-tool tab order, and reflow at 320px, 768px, and 1280px with the largest app text setting. Cross-browser and manual screen-reader checks remain pending. |
| Offline recovery | The real service worker returned a 503 at an uncached tool URL. Retry loaded that same tool after reconnecting, and a cached tool opened without a connection. All 12 cached tool destinations retained their order. |

### Phase 10, batch 5

The homepage uses the [shared homepage template](PAGE_TEMPLATES.md#homepage-template-pilot). The homepage route supplies the existing directory and supporting content and retains metadata and structured data.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route, metadata, and static content | Matched the original 16 metadata and structured data entries, 89 headings, 72 link destinations in order, and all 65 sitemap URLs. |
| Production browser suite | All 44 tests passed, including the homepage tests for search, category filtering, compact view, favorites, recent history, and FAQ disclosure. |
| Accessibility and responsive behavior | Chromium axe passed on the homepage main landmark after improving introduction-label contrast. Verified skip-link focus and reflow at 320px, 768px, and 1280px with the largest app text setting. Long unbroken queries wrap without horizontal overflow. Cross-browser and manual screen-reader checks remain pending. |
| Offline | The cached homepage loaded and its directory found JSON Formatter without a network connection. |

### Phase 10, batch 6

The homepage directory uses the [directory, category, and search templates](PAGE_TEMPLATES.md#discovery-template-batch). The directory feature retains registry data, search state, and preferences.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route, metadata, and static content | Matched the original 16 metadata and structured data entries, 89 headings, 72 link destinations in order, and all 65 sitemap URLs. |
| Production browser suite | All 45 tests passed, including the four homepage tests for discovery behavior, accessibility, and empty-state recovery. |
| Accessibility and reflow | Chromium axe passed on the homepage and the empty-results state. Verified skip-link focus, named results, match count, focus return after recovery actions, and reflow at 320px, 768px, and 1280px. Cross-browser and manual screen-reader checks remain pending. |
| Offline | The cached homepage reported zero matches, accepted a suggested query, and displayed the JSON Formatter result without a network connection. |

### Phase 11, homepage redesign

The [redesigned homepage](PAGE_TEMPLATES.md#homepage-redesign) uses the shared MDS theme, links, and controls. Curated and recently added tools appear before the full catalog. Directory search, the global search dialog, favorites, browsing recents, the native FAQ disclosures, and the shared footer remain available.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route, metadata, and links | Matched 16 metadata and structured data entries, 61 distinct existing homepage link destinations, and all 65 sitemap URLs. |
| Production browser suite | All 46 tests passed, including five homepage tests for the redesigned sections, search, preferences, and themes. |
| Accessibility and reflow | Chromium axe passed in light and dark themes. Verified skip and search focus, opening and closing global search, empty-result recovery, and reflow at 320px, 768px, and 1280px. Cross-browser and manual screen-reader checks remain pending. |
| Offline | The cached homepage found JSON Formatter through directory search and opened the cached tool with the network disabled. |
| Local performance | Five cold Chromium navigations per build at 1280×900 with the service worker disabled and external requests blocked. Median largest contentful paint was 208 ms before and 144 ms after. Median encoded same-origin JavaScript was 170,607 bytes before and 168,102 bytes after. Prerendered HTML was 277,041 bytes before and 287,483 bytes after. These are local measurements. |

### Phase 12, existing directory and category surfaces

The [directory and category migration](PAGE_TEMPLATES.md#directory-and-category-migration) uses existing homepage fragments for the all-tools directory and all 15 categories. The homepage and global search share registry-derived filters and suggestions. Dedicated public discovery routes require separate approval, and the registry has no populated subcategories.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched all 16 metadata and structured data entries, 83 homepage headings, 77 non-fragment links in order, and all 65 sitemap URLs. |
| Browser and accessibility checks | All 48 production browser tests passed. Chromium axe passed on the open mobile category index and global search dialog. Verified directory navigation from a tool, category focus and reload, tool order, and shared empty-result recovery. Cross-browser and manual screen-reader checks remain pending. |
| Offline | With the network disabled, the header opened the cached directory, the category link focused the PDF heading, and the PDF Merge link opened its cached tool. |

### Phase 13, simple calculators

The [Age Calculator migration](TOOL_PATTERNS.md#age-calculator-migration) adopts the shared tool page template and calculator workspace. Percentage Calculator already uses both.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route parity | Matched 12 metadata and structured data entries, all eight main-landmark link destinations, and all 65 sitemap URLs. |
| Browser workflows and accessibility | Matched the pre-migration calendar outputs. Verified leap-day and month-end dates, empty and reversed ranges, the keyboard Use Today action, and live result recovery. Chromium axe passed on the main landmark, and the page reflowed at 320px, 768px, and 1280px with extra-large text. Cross-browser and manual screen-reader checks remain pending. |
| Browser suite and offline | The 50-test production suite passed. The follow-up run passed all seven Age Calculator and offline tests, including the new check that the service worker serves the cached calculator and it still computes with the network disabled. |

### Phase 13, converters

[Time Zone Converter](TOOL_PATTERNS.md#time-zone-converter-migration) uses the shared tool page and converter workspace. Unit Converter continues to use the shared converter workspace. Both keep their own settings and calculation logic.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched all 12 metadata and structured data entries, nine main-landmark link destinations, and all 65 sitemap URLs. |
| Conversion parity | Preserved the date parsing, UTC offsets, date rollover, seasonal offsets, swap behavior, and city time formatting. |
| Browser, accessibility, and offline | All 54 production Chromium tests passed. Verified keyboard search and dismissal, invalid-time recovery, live output, and reflow at 320px, 768px, and 1280px with extra-large text. Axe passed with the zone picker open at 320px. The cached converter opened and calculated without a network connection. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, text utilities

[Word / Character Counter](TOOL_PATTERNS.md#word--character-counter-migration) uses the shared tool page, editor, and result panels. The route retains its counting and ranking logic.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 14 main-landmark link destinations, and all 65 sitemap URLs. |
| Counting and clipboard parity | Matched the baseline for whitespace, line and paragraph breaks, ASCII word tokens, UTF-16 character counting, keyword ranking, reading time, and the exact copied summary. |
| Chromium accessibility, responsiveness, and offline | All 10 focused Word / Character Counter, Case Converter, and offline tests passed. Verified keyboard focus return, live counts, clipboard denial and retry, keyword table headers, and long-word wrapping at 320px, 768px, and 1280px with extra-large text. Axe passed on the main landmark at 320px. The cached counter still analyzed text with the network disabled. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Markdown Previewer

[Markdown Previewer](TOOL_PATTERNS.md#markdown-previewer-migration) adopts the shared tool page, text editor, and workspace panels. It retains the renderer, the output tabs and copy menu, and the per-edit remote-image opt-in.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed, including the Markdown image privacy test. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 12 main-landmark link destinations, and all 65 sitemap URLs. |
| Rendering and privacy | Preserved the HTML and clipboard outputs, raw HTML escaping, zero image requests before consent, no referrer on opt-in, and opt-in reset after edits. |
| Chromium accessibility, responsiveness, and offline | All 10 focused Markdown Previewer, Case Converter, and offline tests passed. Verified editor focus, tab navigation, keyboard scrolling in the syntax table, clipboard denial and retry, and long-code wrapping at 320px, 768px, and 1280px with extra-large text. Axe passed on the main landmark at 320px. The cached previewer rendered Markdown with the network disabled. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, HTML to Markdown

[HTML to Markdown](TOOL_PATTERNS.md#html-to-markdown-migration) uses the shared tool page and text-processing workspace. The converter keeps its existing HTML parsing and Markdown formatting rules.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 15 main-landmark link destinations, and all 65 sitemap URLs. |
| Conversion and clipboard | Matched the baseline for headings, emphasis, links, lists, quotes, fenced code, table padding and pipe escaping, and exact copied Markdown. |
| Chromium accessibility, responsiveness, and offline | All 13 focused HTML to Markdown, Case Converter, JSON Formatter, and offline tests passed. Verified hydration without the baseline React error, keyboard focus return in both editors, clipboard denial and retry, and reflow at 320px, 768px, and 1280px. Axe passed on the main landmark at 320px with extra-large text. The cached converter processed HTML with the network disabled. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Typing Speed Test

[Typing Speed Test](TOOL_PATTERNS.md#typing-speed-test-migration) uses the shared tool page, workspace controls, metrics, and progress bar. It keeps the existing countdown and score calculations.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 11 main-landmark link destinations, and all 65 sitemap URLs. |
| Timing and scoring | Matched the original defaults, duration changes, timer expiry, early passage completion, scoring, and exact copied results. |
| Chromium accessibility, responsiveness, and offline | All seven focused Typing Speed Test and offline tests passed. Verified focus return, named progress, clipboard denial and retry, forced-colors error marking, keyboard table scrolling, and reflow at 320px, 768px, and 1280px with the largest text setting. Axe passed on the main landmark at 320px. The cached test scored input with the network disabled. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Lorem Ipsum Generator

[Lorem Ipsum Generator](TOOL_PATTERNS.md#lorem-ipsum-generator-migration) adopts the shared tool page and generator workspace. The route retains the word lists and generation rules. QR Code Generator continues to use the workspace's framed preview.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 11 main-landmark link destinations, and all 65 sitemap URLs. |
| Generation and exports | Matched presets, clamping and fractional input, classic opening phrase, vocabulary, sentence and paragraph counts, and exact clipboard and downloaded text. |
| Chromium accessibility, responsiveness, and offline | All nine focused Lorem Ipsum Generator, QR Code Generator, and offline tests passed. Verified hydration without the baseline React error, read-only focus mode and focus return, and copy and download denial recovery. Reflow passed at 320px, 768px, and 1280px, and axe passed at 320px with the largest text setting. The cached generator produced text with the network disabled. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Barcode Generator

[Barcode Generator](TOOL_PATTERNS.md#barcode-generator-migration) uses the shared tool page, generator workspace, and SVG editor. CSS scales the preview while export retains the original serialized SVG.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 14 main-landmark link destinations, and all 65 sitemap URLs. |
| Encoding and exports | Matched the baseline presets, SVG dimensions, colors, label state, escaped text, and invalid-input behavior. The recorded SVG digest, copied markup, and downloaded bytes matched. |
| Chromium accessibility, responsiveness, and offline | All nine focused Barcode Generator, QR Code Generator, and offline tests passed. Verified associated errors, read-only focus mode, and retry after failed copy or download. The long preview scaled at 320px, 768px, and 1280px, and the example URL wraps with extra-large text. Axe passed at 320px. The cached generator rendered a new barcode offline. Cross-browser, manual screen-reader, and physical scanner checks remain pending. |

### Phase 13, Gradient Generator

[Gradient Generator](TOOL_PATTERNS.md#gradient-generator-migration) uses the shared tool page and generator workspace. The route keeps its existing palette, gradient-stop, and CSS logic.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 13 main-landmark link destinations, and all 65 sitemap URLs. |
| CSS and input parity | Matched the baseline defaults, direct controls for all three modes, presets, stop ordering and count limits, randomize behavior, and exact copied CSS. |
| Chromium accessibility, responsiveness, and offline | All nine focused Gradient Generator, QR Code Generator, and offline tests passed. Verified keyboard focus during stop reordering, named sliders, copy retry, and the canvas in forced colors. Reflow passed at 320px, 768px, and 1280px with extra-large text, and axe passed at 320px. The cached generator updated its CSS with the network disabled. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, UUID Generator

[UUID Generator](TOOL_PATTERNS.md#uuid-generator-migration) uses the shared tool page, generator workspace, and read-only text editor. The first batch is generated in the browser, and formatting updates leave the existing IDs intact.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 12 main-landmark link destinations, and all 65 sitemap URLs. |
| Generation and export parity | Matched initial quantity, explicit generation, v4 identifier format, quantity clamping, checkbox behavior, and exact clipboard and downloaded text. |
| Chromium accessibility, responsiveness, and offline | All ten focused UUID Generator, Lorem Ipsum Generator, and offline tests passed. Verified an empty prerendered output, browser generation without page errors, read-only focus mode and focus return, and export failure recovery. Reflow passed at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text. The cached generator produced a fresh ID with the network disabled. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Password Generator

[Password Generator](TOOL_PATTERNS.md#password-generator-migration) uses the shared tool page, generator workspace, and copy control. The route retains password and passphrase generation, strength estimates, and session history.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 10 main-landmark link destinations, and all 65 sitemap URLs. |
| Generation and copy parity | Matched the baseline presets, enabled character classes, ambiguous-character filtering, strength labels and bits, passphrase separators, PIN behavior, and history retention and clearing. |
| Chromium accessibility, responsiveness, and offline | All 12 focused Password Generator, QR Code Generator, UUID Generator, and offline tests passed. Verified keyboard generation, associated strength feedback, copy denial and retry, and 128-character output reflow at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text. The cached generator produced a passphrase with the network disabled. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Hash Generator

[Hash Generator](TOOL_PATTERNS.md#hash-generator-migration) uses the shared tool page, editor, file picker, and result panels. It retains all five hashing algorithms and its text-file decoding behavior.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 13 main-landmark link destinations, and all 65 sitemap URLs. |
| Digest and copy parity | Matched the baseline defaults, algorithm visibility, Unicode text digests, file text decoding, and exact copied hexadecimal output. |
| Chromium accessibility, responsiveness, and offline | All 11 focused Hash Generator, HTML to Markdown, and offline tests passed. Verified editor focus return, copy and digest failure recovery, clearing while a digest is pending, and keyboard table scrolling. Reflow passed at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text. The cached generator hashed a new text value with the network disabled. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, XML Sitemap Generator

[XML Sitemap Generator](TOOL_PATTERNS.md#xml-sitemap-generator-migration) uses the shared tool page, generator workspace, and text editors. It retains URL normalization and XML serialization, and initializes the default date in the browser.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 11 main-landmark link destinations, and all 65 sitemap URLs. |
| Generation and export parity | Matched relative and absolute URL handling, deduplication, XML escaping, metadata options, priority clamping, and exact copied and downloaded XML. |
| Chromium accessibility, responsiveness, and offline | All ten focused XML Sitemap Generator, UUID Generator, and offline tests passed. Verified UTC date initialization without hydration errors, read-only focus mode, clipboard and download retry, and keyboard table scrolling. Reflow passed at 320px, 768px, and 1280px after wrapping two documentation URLs. Axe passed at 320px with extra-large text. The cached generator resolved paths and used the current UTC date offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Robots.txt Generator

[Robots.txt Generator](TOOL_PATTERNS.md#robotstxt-generator-migration) uses the shared tool page, generator workspace, and read-only editor. It retains the current directive rules and text-file format.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 11 main-landmark link destinations, and all 65 sitemap URLs. |
| Generation and export parity | Matched the baseline presets, path trimming and deduplication, crawl-delay handling, sitemap and host directives, and exact copied and downloaded text. |
| Chromium accessibility, responsiveness, and offline | All ten focused Robots.txt Generator, XML Sitemap Generator, and offline tests passed. Verified read-only focus mode, export retry, keyboard table scrolling, and reflow at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text. The cached generator updated crawler rules offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Meta Tag Generator

[Meta Tag Generator](TOOL_PATTERNS.md#meta-tag-generator-migration) adopts the shared page and workspace panels. It retains the pilot fields, both previews, and its markup generation.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 12 main-landmark link destinations, and all 65 sitemap URLs. |
| Generation and clipboard parity | Matched the baseline preview fields, social image handling, robots and Twitter options, escaped markup, reset, sample, and exact copied tags. |
| Chromium accessibility, responsiveness, and offline | All ten focused Meta Tag Generator, Robots.txt Generator, and offline tests passed. Verified copy denial and retry, read-only focus mode, keyboard table scrolling, and long title and URL wrapping. Reflow passed at 320px, 768px, and 1280px, and axe passed at 320px with extra-large text. The cached generator produced new markup offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Cron Expression Builder

[Cron Expression Builder](TOOL_PATTERNS.md#cron-expression-builder-migration) uses the shared page and workspace panels. It retains schedule generation, validation, and preview logic. Upcoming runs initialize in the browser after hydration.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 12 main-landmark link destinations, and all 65 sitemap URLs. |
| Schedule and clipboard parity | Matched the baseline presets, field clamping, custom validation, simple run previews, and exact copied expressions. |
| Chromium accessibility, responsiveness, and offline | All ten focused Cron Expression Builder, Time Zone Converter, and offline tests passed. Verified hydration, input error associations, clipboard retry, diagram focus, and reflow at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text. The cached builder previewed local runs in Asia/Kolkata with the network disabled. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Loan Calculator

[Loan Calculator](TOOL_PATTERNS.md#loan-calculator-migration) uses the shared tool page, calculator workspace, and numeric fields. The required payment updates live and the amortization preview has a focusable scroll region.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs after retrying several pages. All 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 9 main-landmark link destinations, and all 65 sitemap URLs. |
| Calculation parity | Matched the default payment, interest, total paid, and schedule rows. The same regression passed before and after migration and also covered extra principal, preset reset, and zero, blank, and negative rates. |
| Chromium accessibility, responsiveness, and offline | All 13 focused Loan Calculator, Percentage Calculator, Age Calculator, and offline tests passed. Verified accessible units, the live result, keyboard table scrolling, and reflow at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text. The cached calculator recalculated offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, BMI Calculator

[BMI Calculator](TOOL_PATTERNS.md#bmi-calculator-migration) uses the shared tool page, calculator workspace, and numeric fields. The unit controls expose the selected system, and the current category includes a text marker.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs, and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 9 main-landmark link destinations, and all 65 sitemap URLs. |
| Calculation parity | The same regression passed before and after migration. It covered metric and U.S. defaults, both weight ranges, unit switching, category boundaries, and invalid or incomplete input. |
| Chromium accessibility, responsiveness, and offline | All ten focused BMI Calculator, Loan Calculator, and offline tests passed. Verified selected unit, spoken unit descriptions, the live result, current category, keyboard chart scrolling, and reflow at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text. The cached calculator switched units and recalculated offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Body Weight Calculator

[Body Weight Calculator](TOOL_PATTERNS.md#body-weight-calculator-migration) uses the shared tool page, calculator workspace, and number fields. It announces the formula average and keeps the individual results in a comparison panel.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs, and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 8 main-landmark link destinations, and all 65 sitemap URLs. |
| Calculation parity | The same regression passed before and after migration. It covered the metric default, U.S. alternate, all four estimates, BMI-based ranges, retained heights, and invalid inputs. |
| Chromium accessibility, responsiveness, and offline | All ten focused Body Weight Calculator, BMI Calculator, and offline tests passed. Verified selected states, spoken units, the live result, keyboard table scrolling, and reflow at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text. The cached calculator updated the formula results offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Creatinine Clearance Calculator

[Creatinine Clearance Calculator](TOOL_PATTERNS.md#creatinine-clearance-calculator-migration) uses the shared page and calculator workspace. Its unit switches and formula sex expose their selection and the live result announces estimates and validation.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 9 main-landmark link destinations, and all 65 sitemap URLs. |
| Calculation parity | The same regression covered the default estimate, equivalent inputs in alternate units, formula sex, invalid inputs, and example restoration before and after migration. |
| Chromium accessibility, responsiveness, and offline | All ten focused Creatinine Clearance Calculator, Body Weight Calculator, and offline tests passed. Verified selected states, accessible units, live validation, keyboard table scrolling, and reflow at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text. The cached calculator recalculated and restored the example offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Blood Pressure Log

[Blood Pressure Log](TOOL_PATTERNS.md#blood-pressure-log-migration) uses the shared tool page, form, and results. The persisted record shape, trend calculation, and print stylesheet carry forward.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs, and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 9 main-landmark link destinations, and all 65 sitemap URLs. |
| Reading and print parity | The same regression covered validation, persistence, editing, removing, clearing, daily and seven-day averages, optional pulse, and the print report before and after migration. |
| Chromium accessibility, responsiveness, storage, and offline | All 12 focused Blood Pressure Log, Creatinine Clearance Calculator, and offline tests passed. Verified keyboard table scrolling, reflow at 320px, 768px, and 1280px, and axe at 320px with extra-large text. Verified cross-tab edit conflicts, the storage failure fallback, and saving and reloading a reading offline. Print checks used Chromium print media. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Pregnancy Due Date Calculator

[Pregnancy Due Date Calculator](TOOL_PATTERNS.md#pregnancy-due-date-calculator-migration) uses the shared page, numeric field, and calculator panels. The estimated date remains machine-readable, and each validation message is associated with its field.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 8 main-landmark link destinations, and all 65 sitemap URLs. |
| Calculation parity | The same regression covered default and adjusted cycles, the browser's local date, validation, unavailable pregnancy age, reset, and transient inputs before and after migration. |
| Chromium accessibility, responsiveness, and offline | All 12 focused Pregnancy Due Date Calculator, Blood Pressure Log, and offline tests passed. Verified field error descriptions, live results, keyboard table scrolling, and reflow at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text. The cached calculator updated and reset its estimate offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Target Heart Rate Calculator

[Target Heart Rate Calculator](TOOL_PATTERNS.md#target-heart-rate-calculator-migration) uses the shared page, number field, and result panel. The live region includes the estimated maximum and both ranges, and the age field references its validation message.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 7 main-landmark link destinations, and all 65 sitemap URLs. |
| Calculation parity | The same regression covered both rounded ranges, the age limits, invalid ages, and reset and reload before and after migration. |
| Chromium accessibility, responsiveness, and offline | All ten focused Target Heart Rate Calculator, Pregnancy Due Date Calculator, and offline tests passed. Verified the age error description, live ranges, scale label spacing, keyboard table scrolling, and reflow at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text. The cached tool recalculated and reset offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Sleep Calculator

[Sleep Calculator](TOOL_PATTERNS.md#sleep-calculator-migration) uses the shared page, time and number fields, and calculator workspace. The mode buttons expose their selection, and the live result announces the suggested time.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 8 main-landmark link destinations, and all 65 sitemap URLs. |
| Calculation parity | The same regression covered both modes, all four cycle options, midnight rollover, delay handling, empty time, and defaults after reload before and after migration. |
| Chromium accessibility, responsiveness, and offline | All ten focused Sleep Calculator, Target Heart Rate Calculator, and offline tests passed. Verified keyboard mode selection, the live suggestion, the suggested cycle, keyboard table scrolling, and reflow at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text. The cached calculator switched modes and recalculated offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, YAML JSON Converter

[YAML JSON Converter](TOOL_PATTERNS.md#yaml-json-converter-migration) uses the shared page and code editor workspace. It retains conversion on input changes and adds focus mode, accessible errors, and export feedback.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 12 main-landmark link destinations, and all 65 sitemap URLs. |
| Conversion and export parity | The same regression covered both directions, all indentation modes, recursive key sorting, invalid input, sample and clear behavior, exact copied JSON, and both UTF-8 download formats. |
| Chromium accessibility, responsiveness, and offline | All 11 focused YAML JSON Converter, JSON Formatter, and offline tests passed. Verified focus mode and focus restoration, error descriptions, copy and download retry, keyboard table scrolling, and reflow at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text. The cached converter worked in both directions offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, HTML CSS JS Minifier

[HTML CSS JS Minifier](TOOL_PATTERNS.md#html-css-js-minifier-migration) uses the shared page and code editors. It keeps manual execution and its configured minifiers. Editing or switching languages clears the previous output and discards results from pending runs.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 18 main-landmark link destinations, and all 65 sitemap URLs. |
| Minification and export parity | The same regression covered all three minifiers, Ctrl + Enter, invalid and empty source, sample and clear behavior, exact clipboard content, and all three UTF-8 downloads. |
| Chromium accessibility, responsiveness, and offline | All 13 focused HTML CSS JS Minifier, YAML JSON Converter, and offline tests passed. Verified keyboard execution and focus restoration, error descriptions, copy and download retry, and reflow at 320px, 768px, and 1280px. A delayed HTML run preserved a newer CSS result. Axe passed at 320px with extra-large text, and the cached tool loaded its HTML engine offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, CSV to JSON Converter

[CSV to JSON Converter](TOOL_PATTERNS.md#csv-to-json-converter-migration) uses the shared page and code editors. The existing converter handles comma-delimited CSV as its source and JSON as its output. The workspace retains its three output modes and exposes source errors and export feedback.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 13 main-landmark link destinations, and all 65 sitemap URLs. |
| Conversion and export parity | The same regression covered quoting, trimming, header modes, duplicate headers, uneven rows, sample and clear behavior, exact clipboard text, and the UTF-8 JSON download. |
| Chromium accessibility, responsiveness, and offline | All 12 focused CSV to JSON Converter, YAML JSON Converter, and offline tests passed. Verified error descriptions, keyboard mode selection, focus restoration, copy and download retry, and keyboard table scrolling. Reflow passed at 320px, 768px, and 1280px, and axe passed at 320px with extra-large text. The cached tool converted uneven data in Rows mode offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, URL Encoder / Decoder

[URL Encoder / Decoder](TOOL_PATTERNS.md#url-encoder--decoder-migration) uses the shared tool page and code editors. It preserves all five transforms and the query preview, including identical repeated pairs.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 12 main-landmark link destinations, and all 65 sitemap URLs. |
| Transform and clipboard parity | The same regression covered full URL and component transforms, Unicode Base64, preview decoding, invalid input, reset, and exact copied text. |
| Chromium accessibility, responsiveness, and offline | All 12 focused URL Encoder / Decoder, CSV to JSON Converter, and offline tests passed. Verified field errors, focus restoration, clipboard retry, and keyboard scrolling of repeated query parameters. Long examples and expanded FAQs reflowed at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text, and the cached tool encoded a component offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Base64 Encoder / Decoder

[Base64 Encoder / Decoder](TOOL_PATTERNS.md#base64-encoder--decoder-migration) uses the shared tool page, code editors, and file picker. It preserves the text and file workflows and exposes conversion errors and export feedback.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 15 main-landmark link destinations, and all 65 sitemap URLs. |
| Conversion and export parity | The same regression covered exact Unicode and whitespace handling, data URLs, Swap, invalid input, file encoding, clipboard text, and decoded download bytes. |
| Chromium accessibility, responsiveness, and offline | All 12 focused Base64 Encoder / Decoder, URL Encoder / Decoder, and offline tests passed. Verified file and input descriptions, read-only focus mode, clipboard retry, and protection against stale file reads. Reflow passed at 320px, 768px, and 1280px, and axe passed at 320px with extra-large text. The cached tool encoded a file and decoded its data URL offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, JWT Decoder

[JWT Decoder](TOOL_PATTERNS.md#jwt-decoder-migration) uses the shared tool page, workspace, and editors for the source and decoded sections. Timing uses the browser clock and locale after hydration.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 13 main-landmark link destinations, and all 65 sitemap URLs. |
| Decoding and clipboard parity | The same regression covered decoded JSON and claims, timing labels, invalid input, clear, sample loading, and exact copied JSON. The workspace also handles non-object JSON and out-of-range dates. |
| Chromium accessibility, responsiveness, and offline | All 12 focused JWT Decoder, Base64 Encoder / Decoder, and offline tests passed. Verified token error descriptions, read-only focus mode, clipboard retry, local dates and clock refresh, long claims, and reflow at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text, and the cached tool decoded synthetic claims offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, JSON to TypeScript

[JSON to TypeScript](TOOL_PATTERNS.md#json-to-typescript-migration) uses the shared tool page and code editors. It retains live inference and links parser errors to the JSON input.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 14 main-landmark link destinations, and all 65 sitemap URLs. |
| Generation and clipboard parity | The same regression covered nested and mixed values, root name sanitization, declaration mode, readonly fields, exact copied TypeScript, invalid JSON, clear, and sample reset. |
| Chromium accessibility, responsiveness, and offline | All 11 focused JSON to TypeScript, JSON Formatter, and offline tests passed. Verified source error descriptions, read-only focus mode, focus restoration, clipboard retry, keyboard table scrolling, and reflow at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text, and the cached tool generated TypeScript offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Image to Favicon

[Image to Favicon](TOOL_PATTERNS.md#image-to-favicon-migration) uses the shared tool page, file picker, settings, and results. Source framing and pixel diagnostics remain available before generation.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 14 main-landmark link destinations, and all 65 sitemap URLs. |
| Export parity | Verified all six PNG sizes, three ICO entries and their embedded PNG data, manifest values, and ZIP setup files. |
| Chromium accessibility, responsiveness, and offline | All five focused browser tests passed. Verified file error descriptions, keyboard pixel inspection, clipboard retry, cancellation, reflow at 320px, 768px, and 1280px, and offline generation. Axe passed at 320px with extra-large text in the generated iOS preview state. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Image to ASCII Art

[Image to ASCII Art](TOOL_PATTERNS.md#image-to-ascii-art-migration) uses the shared tool page, file picker, settings, and results. It retains its Web Worker, main-thread fallback, sample presets, and five downloadable formats.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 15 main-landmark link destinations, and all 65 sitemap URLs. |
| Conversion and export parity | The same browser fixture exercised the width preset, manual generation, raw output, and TXT, HTML, ANSI, PNG, and SVG downloads. |
| Worker recovery | Clearing the source discarded a pending result. After a simulated worker error, a retry generated Braille on the main thread. |
| Chromium accessibility, responsiveness, and offline | All four focused browser tests passed. Verified unreadable-file recovery, fullscreen focus restoration, keyboard scrolling, clipboard retry, and reflow at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text. The cached tool converted a local image and a Braille sample offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Image Converter

[Image Converter](TOOL_PATTERNS.md#image-converter-migration) uses the shared tool page, settings, results, and comparison dialog. Batch conversion and ZIP export retain the existing encoding and packaging routines.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 16 main-landmark link destinations, and all 65 sitemap URLs. |
| Conversion and export parity | Verified batch resize, PNG alpha, JPEG matte color, duplicate filenames in ZIP, and the comparison slider against the original page. |
| Chromium accessibility, responsiveness, and offline | All four focused tests passed. Verified reflow at 320px, 768px, and 1280px, Axe at 320px with extra-large text in the workspace and comparison dialog, keyboard focus restoration, and an offline PNG download. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Batch Image Compressor

[Batch Image Compressor](TOOL_PATTERNS.md#batch-image-compressor-migration) uses the shared page template, file picker, and results. It retains sequential compression, per-file download and error states, and batch ZIP creation.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 8 main-landmark link destinations, and all 65 sitemap URLs. |
| Compression and export parity | Verified that the mixed batch compresses still PNGs to WebP, preserves dimensions and alpha, keeps an animated PNG byte for byte, and excludes an unreadable file. The ZIP suffixes duplicates. |
| Chromium accessibility, responsiveness, and offline | All three focused tests passed. Verified progress and disabled controls, equal-size fallback, focus return to the picker after removing the last image, and reflow at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text, and the cached tool exported a ZIP offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, PDF Merge

[PDF Merge](TOOL_PATTERNS.md#pdf-merge-migration) uses the shared page, file picker, settings, and ordered results. It keeps the file-by-file merge and the existing download filename.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 15 main-landmark link destinations, and all 65 sitemap URLs. |
| Merge parity | The baseline and migrated builds both passed the fixture for appending, reordering, and removing PDFs. The merged output kept the expected order and dimensions across all three pages. |
| Chromium accessibility, responsiveness, and offline | All three focused tests passed. Verified file-type validation, recovery after removing a damaged PDF, keyboard focus, and reflow at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text, and the cached tool merged and downloaded PDFs offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, PDF Split

[PDF Split](TOOL_PATTERNS.md#pdf-split-migration) uses the shared page, single-file picker, and output settings. It retains range clamping and individual page downloads.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 15 main-landmark link destinations, and all 65 sitemap URLs. |
| Split parity | Both builds passed the fixture for clamped range output, page order and dimensions, and names for all three individual downloads. |
| Chromium accessibility, responsiveness, and offline | All three focused tests passed. Verified unreadable and empty PDF feedback, range field descriptions, keyboard focus, and reflow at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text, and the cached tool extracted and downloaded a PDF offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, PDF Page Organizer

PDF Page Organizer uses the shared tool page template. Its [file-processing workspace](TOOL_PATTERNS.md#file-processing-pilot) continues to handle PDF.js thumbnails, page editing, and export.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 7 main-landmark link destinations, and all 65 sitemap URLs. |
| Editor parity | Both builds passed the thumbnail rendering, drag and keyboard reordering, rotation, removal, reset, export, and export retry checks. |
| Chromium accessibility, responsiveness, and offline | All three focused tests passed. Verified full-page reflow at 320px, 768px, and 1280px, focus restoration, and full-page Axe checks at 320px with extra-large text. The cached tool rendered a PDF.js thumbnail and exported a rotated page offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, PDF Compress

[PDF Compress](TOOL_PATTERNS.md#pdf-compress-migration) uses the shared file picker and size summary. It preserves both optimization modes and downloads an optimized copy even when size savings are zero.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 15 main-landmark link destinations, and all 65 sitemap URLs. |
| Compression parity | Both builds preserved page dimensions and order, retained the title and author in Balanced, cleared those fields in Smallest, and produced a download when there were no savings. |
| Chromium accessibility, responsiveness, and offline | All three focused tests passed. Verified file error descriptions, focus restoration, and reflow at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text. The cached compressor exported a smaller PDF offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, PDF to Images

[PDF to Images](TOOL_PATTERNS.md#pdf-to-images-migration) uses the shared page, source picker, render settings, and full-width results. It retains the PDF.js renderer and both image formats.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 14 main-landmark link destinations, and all 65 sitemap URLs. |
| Render and download parity | Both builds passed the fixture for range clamping, source rotation, scale, PNG and JPEG signatures, dimensions, and generated filenames. |
| Chromium accessibility, responsiveness, and offline | All three focused tests passed. Verified unreadable file and reversed range descriptions, focus restoration, cleanup and retry after a partial render failure, and reflow at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text, and the cached tool rendered and downloaded a PNG offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Color Converter

[Color Converter](TOOL_PATTERNS.md#color-converter-migration) uses shared settings and output panels. The existing parsing, conversion, rounding, and fixed alpha values remain intact.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 15 main-landmark link destinations, and all 65 sitemap URLs. |
| Conversion parity | Both builds passed the fixture for shorthand HEX, RGB and HSL edits, preset and sample values, and exact clipboard output for all six formats. |
| Chromium accessibility, responsiveness, and offline | All three focused tests passed. Verified HEX error descriptions, readable preview text, clipboard retry, and reflow at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text, and the cached tool converted HEX offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Color Contrast Checker

[Color Contrast Checker](TOOL_PATTERNS.md#color-contrast-checker-migration) uses the shared settings, color fields, and results. It keeps its full-precision contrast calculations and threshold table.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 9 main-landmark link destinations, and all 65 sitemap URLs. |
| Calculation parity | Both builds passed the rounded 4.50:1 edge case, all four outcomes, swap, reset, and exact CSS clipboard contents. |
| Chromium accessibility, responsiveness, and offline | All three focused tests passed. Verified field error descriptions, clipboard recovery, keyboard focus on results, and reflow at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text and a passing preview pair. The cached tool calculated contrast offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, SVG Optimizer

[SVG Optimizer](TOOL_PATTERNS.md#svg-optimizer-migration) uses the shared file picker and editors. It keeps the SVGO controls, image preview, and exact SVG and data URI output.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 11 main-landmark link destinations, and all 65 sitemap URLs. |
| Optimization parity | Both builds passed the fixture for ID preservation and prefixing, dimension removal, the image preview, exact clipboard strings, and the downloaded SVG. |
| Chromium accessibility, responsiveness, and offline | All three focused tests passed. Verified linked parse errors, clipboard retry, focus mode, keyboard table scrolling, and reflow at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text, and the cached tool optimized and rendered SVG offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Scientific Calculator

[Scientific Calculator](TOOL_PATTERNS.md#scientific-calculator-migration) uses the shared expression editor and workspace. It keeps the parser, live preview, angle controls, memory, and history.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 10 main-landmark link destinations, and all 65 sitemap URLs. |
| Calculation parity | Both builds passed the fixture for live evaluation, angle modes, right-associative powers, keypad actions, memory recall, and history reuse and clearing. |
| Chromium accessibility, responsiveness, and offline | All three focused tests passed. Verified expression error descriptions, focus mode, keyboard calculation, memory display, and reflow at 320px, 768px, and 1280px. Axe passed at 320px with extra-large text, and the cached calculator evaluated a scientific expression offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Unit Converter

Unit Converter uses the shared tool page template and its existing [converter workspace](TOOL_PATTERNS.md#converter-pilot). The page template carries the title, breadcrumbs, related links, instructions, and FAQ.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. All 25 unit tests passed. |
| Route and indexing parity | Matched all 12 metadata and structured data entries, 11 main-landmark link destinations, and all 65 sitemap URLs. |
| Conversion parity | Both builds verified defaults across all six unit families, unit swapping, same-unit conversion, temperature offsets, rounding, and the empty state. |
| Chromium accessibility, responsiveness, and offline | All three focused tests passed. Verified keyboard focus, forced colors, and reflow at 320px, 768px, and 1280px with extra-large text. Axe passed on the main landmark at 320px, and the cached converter switched unit families and converted temperatures offline. Cross-browser and manual screen-reader checks remain pending. |

### Phase 13, Screen Reader Simulator

Screen Reader Simulator uses the shared tool page, text editors, and result panels. It keeps its client-side HTML analysis, reading order, transcript, and speech actions.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 12 main-landmark link destinations, and all 65 sitemap URLs. |
| Simulator parity | Both builds produced the same transcript and clipboard contents for the HTML fixture. Verified labeled controls, hidden content, missing alt text, clear and sample restore, and Play and Stop with stubbed speech synthesis. |
| Chromium accessibility, responsiveness, and offline | All three focused tests passed. Verified hydration, editor focus restoration, keyboard table scrolling, and reflow at 320px, 768px, and 1280px with extra-large text. Axe passed on the main landmark at 320px, and the cached simulator generated a transcript offline. Native speech output, manual screen-reader checks, and other browsers remain pending. |

### Phase 13, Countdown Timer

Countdown Timer uses the shared page, duration settings, and result panel. Its registry description reflects duration-based countdowns. The workspace announces timer state changes while keeping the remaining time available for inspection.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 14 main-landmark link destinations, and all 65 sitemap URLs. |
| Timer parity | Both builds passed checks for the default duration, presets, custom input, start, pause, resume, completion, document title updates, reset, and zero-duration protection. |
| Chromium accessibility, responsiveness, and offline | All three focused tests passed. Verified keyboard activation, focus retention, timer state, and reflow with a long duration at 320px, 768px, and 1280px with extra-large text. Axe passed on the main landmark at 320px, and the cached timer started and paused offline. Manual screen-reader and other browser checks remain pending. |

### Phase 13, Stopwatch

Stopwatch uses the shared tool page and the same timer display as Countdown Timer. Lap history uses a table with column headers and visible fastest and slowest labels. Reset returns keyboard focus to Start.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 12 main-landmark link destinations, and all 65 sitemap URLs. |
| Stopwatch parity | Both builds verified centisecond display, lap totals and splits, pause, time excluded while paused, resume, document title updates, and reset. |
| Chromium accessibility, responsiveness, and offline | All six Stopwatch and Countdown Timer tests passed. Verified keyboard lap-table scrolling, focus return on reset, and reflow at 320px, 768px, and 1280px with extra-large text. Axe passed at 320px, and the cached stopwatch timed and recorded a lap offline. Manual screen-reader and other browser checks remain pending. |

### Phase 13, Interval Timer

Interval Timer uses the shared tool page, fields, and timer display. The workspace keeps the work and rest phases, round counts, and controls, and the display provides a live phase and round status.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 11 main-landmark link destinations, and all 65 sitemap URLs. |
| Session parity | Both builds verified presets, custom durations, pause, automatic work and rest transitions, skipping to completion, title updates, restart, reset, zero-rest rounds, and the zero-work guard. |
| Chromium accessibility, responsiveness, and offline | All nine Interval Timer, Stopwatch, and Countdown Timer tests passed. Verified keyboard controls, live phase and round text, preset-table scrolling, and reflow at 320px, 768px, and 1280px with extra-large text. Axe passed at 320px, and the cached timer advanced from work to rest offline. Manual screen-reader and other browser checks remain pending. |

### Phase 13, Pomodoro Timer

Pomodoro Timer uses the shared tool page, session controls, and timer display. Mode controls expose their selected state and the current mode is announced as it changes.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, six main-landmark link destinations, and all 65 sitemap URLs. |
| Session parity | Both builds verified mode switching, start, pause, reset, automatic short breaks, return to focus, and the long break after four focus sessions. |
| Chromium accessibility, responsiveness, and offline | All 12 Pomodoro, Interval Timer, Countdown Timer, and Stopwatch tests passed. Verified keyboard mode selection, selected states, and reflow at 320px, 768px, and 1280px with extra-large text. Axe passed at 320px, and the cached Pomodoro timer ran a short break offline. Manual screen-reader and other browser checks remain pending. |

### Phase 13, Case Converter

Case Converter uses the shared tool page template with its existing [text-processing workspace](TOOL_PATTERNS.md#text-processing-pilot). The template owns the title, breadcrumbs, instructions, FAQ, and related links.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 16 main-landmark link destinations, and all 65 sitemap URLs. |
| Conversion parity | Both builds verified all nine case styles, accented text, counts, sample and clear, reload, editable and read-only focus modes, and clipboard behavior. |
| Chromium accessibility, responsiveness, and offline | All seven Case Converter and Word / Character Counter tests passed. Verified focus restoration, forced-colors focus, clipboard retry, and full-page reflow at 320px, 768px, and 1280px with extra-large text. Axe passed on the main landmark at 320px, and the cached Case Converter transformed edited text offline. Manual screen-reader and other browser checks remain pending. |

### Phase 13, Text Diff Checker

Text Diff Checker uses the shared page template and its existing [comparison workspace](TOOL_PATTERNS.md#comparison-pilot). The page template owns the title, breadcrumbs, instructions, FAQ, and related links.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 11 main-landmark link destinations, and all 65 sitemap URLs. |
| Comparison parity | Both builds verified line counts, whitespace and case options, exact copied diffs, empty output, sample restoration, and editing in focus mode. |
| Chromium accessibility, responsiveness, and offline | All eight Text Diff Checker and Case Converter tests passed. Verified keyboard table scrolling, wrapping of long lines, clipboard retry, and full-page reflow at 320px, 768px, and 1280px with extra-large text. Axe passed at 320px, and the cached diff checker compared two edited texts offline. Manual screen-reader and other browser checks remain pending. |

### Phase 13, Regex Tester

Regex Tester uses the shared page template and its existing [lookup workspace](TOOL_PATTERNS.md#lookup-pilot). The guide adds keyboard access and column and row headers to the flags reference table.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, all 10 existing main-landmark link destinations, and all 65 sitemap URLs. The shared breadcrumb adds a Home link. |
| Matching parity | Both builds verified highlighting, indices, numbered captures, flag selection, invalid-pattern recovery, copied matches, and zero-length Unicode matches. |
| Chromium accessibility, responsiveness, and offline | All nine Regex Tester and Text Diff Checker tests passed. Verified keyboard scrolling in the match list and flags table, linked error descriptions, clipboard retry, and full-page reflow at 320px, 768px, and 1280px with extra-large text. Axe passed at 320px, and the cached tester evaluated an edited pattern offline. Manual screen-reader and other browser checks remain pending. |

### Phase 13, JSON Formatter

JSON Formatter uses the shared page template and its existing [code editor workspace](TOOL_PATTERNS.md#code-editor-pilot). The formatting guide adds keyboard access and column and row headers to the mode comparison table.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 13 main-landmark link destinations, and all 65 sitemap URLs. |
| Formatting parity | Both builds verified indentation and minification, recursive key sorting, parse-error feedback, counts, focus mode, and copying. |
| Chromium accessibility, responsiveness, and offline | All eight JSON Formatter and YAML JSON Converter tests passed. Verified keyboard table scrolling, focus restoration, clipboard retry, and full-page reflow at 320px, 768px, and 1280px with extra-large text. Axe passed at 320px, and the cached formatter sorted and minified edited JSON offline. Manual screen-reader and other browser checks remain pending. |

### Phase 13, QR Code Generator

QR Code Generator uses the shared page template with its existing [generator workspace](TOOL_PATTERNS.md#generator-pilot). The visible FAQ and structured data use the same question and answer list.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, nine main-landmark link destinations, and all 65 sitemap URLs. |
| Generator parity | Both builds verified presets, UTF-8 byte limits, output dimensions, SVG copy and download, independent decoding, and retry after clipboard or download failure. |
| Chromium accessibility, responsiveness, and offline | All six QR Code Generator and Barcode Generator tests passed. Verified keyboard controls, forced-colors focus, square preview sizing, and full-page reflow at 320px, 768px, and 1280px with extra-large text. Axe passed at 320px, and the cached QR generator created and downloaded an updated SVG offline. Manual screen-reader and other browser checks remain pending. |

### Phase 13, Image Resizer

Image Resizer uses the shared page template with its existing [image editor workspace](TOOL_PATTERNS.md#image-editor-pilot). The template carries the title, breadcrumbs, instructions, FAQ, and related links.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, 19 main-landmark link destinations, and all 65 sitemap URLs. |
| Resize parity | Both builds verified fit, crop, percentage scaling, aspect-ratio controls, output pixels, ZIP contents, cancellation, and comparison focus. |
| Chromium accessibility, responsiveness, and offline | All seven Image Resizer and Image Converter tests passed. Verified focus restoration, keyboard controls, and full-page reflow at 320px, 768px, and 1280px with extra-large text. Axe passed at 320px, and the cached resizer resized an image and exported a PNG offline. Manual screen-reader and other browser checks remain pending. |

### Phase 13, Image to PDF

Image to PDF uses the shared tool page template with its existing [multi-step workspace](TOOL_PATTERNS.md#multi-step-pilot). The template adds breadcrumbs and carries the instructions, FAQ, and related links.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Route and indexing parity | Matched 12 metadata and structured data entries, all 15 existing main-landmark link destinations, and all 65 sitemap URLs. The shared breadcrumb adds a Home link. |
| Conversion parity | Both builds verified image order, rotation, separate previews, merged PDF dimensions, ZIP contents, conversion recovery, and focus restoration. |
| Chromium accessibility, responsiveness, and offline | All seven Image to PDF and Image Resizer tests passed. Verified error descriptions, keyboard focus restoration, and full-page reflow at 320px, 768px, and 1280px with extra-large text. Axe passed at 320px, and the cached converter exported a PDF with the expected page dimensions offline. Manual screen-reader and other browser checks remain pending. |

### Phase 14, Contact & Support

Contact & Support uses the shared legal page template. Its table of contents is available on smaller screens and its fragment links move focus to the corresponding sections.

| Check | Result |
| --- | --- |
| Production build, TypeScript, lint, and unit tests | Passed. Next.js generated all 266 static outputs and all 25 unit tests passed. |
| Content, route, and indexing parity | Matched the text of all eight sections, 10 metadata and structured data entries, 20 main-landmark link destinations, and all 65 sitemap URLs. Verified the direct email address and all four suggested subjects. |
| Chromium accessibility, responsiveness, and offline | All 14 Contact, legal pages, and About tests passed. Verified reflow at 320px, 768px, and 1280px with extra-large text, keyboard skip and fragment focus, and FAQ expansion. Axe passed at 320px, and the cached Contact page opened the support FAQ offline. Manual screen-reader and other browser checks remain pending. |

### Phase 15, accessibility and responsive audit

| Check | Result |
| --- | --- |
| Chromium route scan | Checked the 65 sitemap URLs and Offline at 320, 375, 390, 768, 1024, 1280, 1440, and 1920 CSS px with normal and extra-large app text. All 1,056 reflow checks passed. Axe reported no violations under the configured WCAG A and AA rules on the 66 initial main landmarks at 320px with extra-large text. Markdown Previewer contains input-derived headings in its separately labeled preview. |
| Zoom, text size, and standalone | Home, Contact, Percentage Calculator, JSON Formatter, Image to PDF, Stopwatch, and Offline reflowed at 200% and 400% Chromium browser zoom. Six representative routes had no horizontal overflow with a doubled root font size at 1280px or with the standalone layout flag at 390px. The latter simulated the layout and scaling. |
| Keyboard, touch, forms, and announcements | At 390px, emulated touch opened Search tools and selected a result in light and dark system themes. The search trigger was 44px tall. Reduced-motion transitions resolved to zero and forced-colors mode restored a visible focus outline after Escape. The Chromium accessibility tree exposed JSON validation descriptions and invalid state, and Interval Timer exposed its phase and polite status. The app suite exercised keyboard and pointer reordering in Image to PDF and PDF Page Organizer. |
| Corrected issues | At 320px with extra-large text the shortcuts dialog previously overflowed by 78px. The shortcut rows now wrap. A checkbox disables both global single-key shortcuts, survives a reload, and leaves the buttons and modifier-key search available. [W3C character-key shortcut guidance](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html) |
| Firefox | Home, Contact, Percentage Calculator, JSON Formatter, Image to PDF, Stopwatch, and Offline passed reflow checks at all eight widths with extra-large text, and Axe reported no violations in their main landmarks at 320px. Verified dialog focus return, shortcut preference persistence, and modifier-key search. |
| Regression suites | Production build, TypeScript, lint, 25 unit tests, and 14 Storybook tests passed. The baseline app run reported 218 passes and two trace teardown errors while the component suite shared its output directory. Both affected tests passed in the 32-test production rerun with an isolated output directory. |
| Manual validation pending | Check announcements and reading order with a screen reader in a live session, including dialogs, validation, progress, and timer changes. Repeat touch and installed-PWA checks on a physical device and verify native operating-system high contrast and WebKit behavior. The automated results do not establish conformance. |

### Phase 16, performance and SEO validation

Measured local production builds before and after the changes. The mobile runs used Chromium at 390px, 4x CPU slowdown, 150 ms network latency, and 1.6 Mbps downstream with fresh browser contexts, same-origin requests, and service workers blocked. Each table entry is the median of three runs. JavaScript sizes are encoded response bytes. Interaction timings are the median of each run's slowest observed Event Timing entry from opening and using global search. They describe that scripted interaction and have no field percentile meaning. [Web Vitals](https://web.dev/articles/vitals)

| Mobile route | JS before to after | LCP before to after | Slowest observed search interaction before to after |
| --- | ---: | ---: | ---: |
| Home | 170,142 to 170,142 B | 1,220 to 1,196 ms | 408 to 432 ms |
| Age Calculator | 174,176 to 174,176 B | 1,256 to 1,336 ms | 416 to 336 ms |
| JSON Formatter | 175,756 to 175,756 B | 1,316 to 1,420 ms | 336 to 368 ms |
| QR Code Generator | 179,618 to 179,618 B | 1,360 to 1,224 ms | 376 to 376 ms |
| Image to PDF | 404,317 to 181,820 B | 1,516 to 1,344 ms | 472 to 424 ms |
| PDF Page Organizer | 210,587 to 210,587 B | 1,280 to 1,216 ms | 376 to 320 ms |
| Image to ASCII Art | 199,306 to 199,306 B | 2,480 to 2,524 ms | 448 to 424 ms |

| Check | Result |
| --- | --- |
| Rendering and fonts | CLS was 0 on all sampled runs. The final desktop homepage median across five runs at 1280px was 172 ms LCP, 170,142 B encoded JavaScript, and 290,833 B prerendered HTML. The recorded pre-redesign Phase 11 values were 208 ms, 170,607 B, and 277,041 B respectively. The final build preloads two self-hosted Latin WOFF2 files and uses `font-display: swap`. Sampled font transfer was 52,396 B, or 58,288 B on Image to ASCII Art. Shared encoded CSS was 24,573 B. |
| Heavy dependencies | Image to PDF removed 222,497 B (55%) of initial JavaScript by loading PDF code at preview or download and ZIP code for separate exports. PDF.js parsing already loads on demand in the organizer. Other route-local static engines and the measured global search latency remain profiling candidates. |
| Offline install and cache | The final local Chromium profile reported zero installability errors. The worker stored 307 assets plus 66 pages, totaling 18,360,533 decoded bytes, compared with 18,384,247 B before. Home, Image to PDF, and PDF Page Organizer opened from the worker with the network disabled. The loader change reduces online route delivery while the first offline installation still downloads the full asset set. The final install check took 13.2 s while browser tests were running, so it is not a controlled install-time comparison. |
| Indexing and structured data | Verified HTTP 200 for all 65 sitemap URLs and Offline. Canonicals, titles, descriptions, robots directives, URL order, and parsed JSON-LD matched the baseline across the 66 routes except for removal of the homepage's unused `SearchAction`. Google retired the sitelinks search box. Sitemap `lastmod` now remains on the four policies with maintained dates. Robots and the offline manifest matched the baseline. [Google Search Central on sitelinks search](https://developers.google.com/search/blog/2024/10/sitelinks-search-box) and [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) |
| Field data and follow-up | The public PageSpeed Insights request returned HTTP 429. No authorized field dashboard or Chrome UX Report measurements were available, and the live site's crawl or indexing status was not verified. All sampled search timings were above 200 ms and the Image to ASCII Art mobile median LCP was 2.524 s in the local lab. Review those observations against real-user p75 data when available. Manual Phase 15 checks remain open. |
| Regression suites | Production build, TypeScript, lint, and all 25 unit tests passed. All 21 focused Chromium tests passed. An additional check exported and opened both a standalone PDF and a ZIP of PDFs while offline. |

### Phase 19, release validation

See the [release acceptance evidence](RELEASE_VALIDATION.md) for the full validation results and the two corrected calculator hydration defects. The scope includes a clean production build, the complete app and component suites, all-route responsive and Axe checks, representative Chromium, Firefox, and WebKit theme and interaction checks, actual browser zoom, local PWA installation and recovery, and metadata and asset parity.

### Post-release maintenance, tool-page theme consistency

Baseline `c703eb0`. The tool template previously retained the cream page background and forced separate light scopes while the homepage followed the site preference. The shared tool template, document canvas, breadcrumbs, related links, and tool interface utilities now use the selected MDS palette. All 58 registered tool routes share the homepage background in light and dark modes. Interface colors in the image workspaces were migrated to semantic surfaces and status roles. Functional image and PDF previews retain their chosen backgrounds and generated file colors. The maintenance change is recorded under Unreleased.

| Check | Result |
| --- | --- |
| Tool theme regression | Passed. Two new registry-backed browser tests checked every published tool's main and body backgrounds, workspace theme, stored preference, and system setting. |
| Responsive and contrast audit | Passed. 1,856 Chromium reflow checks across all 58 tool routes, eight viewport widths, normal and extra-large text, and both site themes. All 116 main-landmark Axe WCAG A/AA scans at 320px with extra-large text reported zero violations. No visible legacy cream background was found in those initial states. |
| Dark-theme functionality | Passed. All 30 targeted image, PDF, JSON, and calculator app tests, including real uploads, previews, exports, keyboard interaction, error recovery, and offline operations. |
| Cross-browser theme review | Passed. Homepage and six representative tool pages in Firefox and WebKit passed 42 reflow checks and 14 Axe scans per browser in both themes with extra-large text. |
| Component and visual checks | Passed. Storybook built and all 14 component tests passed, including the four existing visual baselines. Reviewed representative tool screenshots at 390px and 1280px in light and dark mode. |
| Route, metadata and offline asset parity | Passed. The production build generated 266 static outputs, and all 76 route paths, 65 sitemap URLs, 66 pages, robots, manifest, and parsed metadata and structured data matched the Phase 17 baseline. All 307 cached asset URLs returned HTTP 200. |
| Initial full app regression | 226 passed and one failed of 227 tests. Image Resizer's file-size savings badge had insufficient contrast in light mode because its secondary text was rendered at 80% opacity. The correction removes opacity from both savings and increase text so the theme's feedback foreground remains fully opaque. |
| Corrected production and affected regression | Passed. A fresh production build generated all 266 static outputs with the real Geist fonts. Source and test files matched the working tree by hash. All five targeted light-mode and tool-theme tests passed, including the previously failing Image Resizer test, and all three Image Resizer tests passed with the dark system preference. Every unique app test passed across the initial and corrected runs. The corrected build also repeated the HTTP 200 and metadata, manifest, and cache-asset parity checks successfully. |
| Source and documentation | Passed. Lint, the drift check across 218 source files, TypeScript, all 30 unit tests, and 308 local documentation links across 18 documents passed. The initial browser, component, and cross-browser reports and the final corrected browser reports and screenshots are retained locally in `node_modules/.cache/mds-theme-evidence-FdO2LY/`. |

### Post-release maintenance, recent-tool guide expansion

Expand the six tools in the homepage's recently added order, with independent content and validation batches. Keep the interactive workspace before the guide and use the existing tool template, semantic theme roles, and published calculation or processing contracts.

| Order | Tool | Status |
| --- | --- | --- |
| 1 | Target Heart Rate Calculator | Complete. Expanded definitions, formula and rounding, ten age examples, interpretation of ranges, practical activity and pulse-reading guidance, limitations, safety, eight FAQs, and authoritative references. |
| 2 | Pregnancy Due Date Calculator | Complete. Expanded definitions, cycle-length counting and adjustments, nine calculator-generated examples, pregnancy age and countdown interpretation, prenatal planning, safety, nine FAQs, and maternity-care references. |
| 3 | Blood Pressure Log | Complete. Expanded recording instructions, daily trends and seven-day averages, worked examples, adult reference ranges, measurement and urgent-care guidance, printable reports, local storage, privacy, nine FAQs, and clinical references. |
| 4 | PDF Page Organizer | Complete. Expanded page controls, keyboard operations, page-copy and rotation behavior, a worked five-page example, output verification, recovery, local processing and session handling, and ten FAQs. |
| 5 | Color Contrast Checker | Complete. Expanded HEX and sRGB guidance, relative luminance and contrast formulas, nine computed color pairs, AA and AAA threshold interpretation, CSS copying, practical interface and non-text contrast guidance, and ten FAQs. |
| 6 | Batch Image Compressor | Complete. Expanded encoding and original-file retention behavior, quality-setting guidance, a four-image worked savings example, format and metadata review, individual and ZIP downloads, recovery, local sessions, offline use, and eleven FAQs. |

| Check | Target Heart Rate Calculator result |
| --- | --- |
| Content and sources | Passed. Verified medical guidance against the American Heart Association, CDC and MedlinePlus. Worked examples follow the existing formula, accepted age range and rounding behavior. Preserved the existing calculator and educational disclaimer. |
| Source and production checks | Passed. Lint, design drift across 218 source files, TypeScript, all 30 unit tests, and the normal production build with 266 static outputs. |
| App functionality | Passed. All three existing focused browser tests in light and dark modes, including age validation, precise endpoints, reset, keyboard scrolling, and offline recalculation. |
| Guide layout and accessibility | Passed. 32 reflow checks at eight viewport widths, normal and extra-large text, and both site themes. Both 320px Axe main-landmark scans passed with an expanded FAQ. Verified ten table rows, eight FAQ questions, and mobile warning-panel appearance. |
| Route and metadata parity | Passed. The 76 route paths, 65 sitemap URLs, 66 page metadata and structured data records, robots and manifest matched the release baseline. All 66 pages and 307 offline assets returned HTTP 200. |

| Check | Pregnancy Due Date Calculator result |
| --- | --- |
| Content and sources | Passed. Verified dating, cycle length, prenatal care and safety guidance against NHS, NSW Health, and ACOG/SMFM references. The nine fixed-date comparison rows are generated by the existing calculation. The interactive calculator and educational disclaimer were preserved. |
| Source and production checks | Passed. Lint, design drift across 218 source files, TypeScript, all 30 unit tests, and the normal production build with 266 static outputs. |
| App functionality | Passed. All three focused browser tests in light and dark modes, including date and cycle validation, precise adjustments, keyboard scrolling, and offline recalculation. |
| Guide layout and accessibility | Passed. 32 reflow checks across eight widths, both text sizes and both themes. Both Axe main-landmark scans at 320px with extra-large text and an expanded FAQ passed. Verified nine table rows, five calculated example comparisons, nine FAQ questions, and mobile warning-panel appearance. |
| Route and metadata parity | Passed. All 76 route paths, 65 sitemap URLs, 66 page metadata and structured data records, robots and manifest matched the baseline. All 66 pages and 307 offline assets returned HTTP 200. |

| Check | Blood Pressure Log result |
| --- | --- |
| Content and sources | Passed. Verified home measurement, adult reference ranges, urgent-reading and pregnancy-specific guidance against AHA and CDC references. Worked examples match the existing daily and seven-day averaging behavior. The interactive log and educational disclaimer were preserved. |
| Source and production checks | Passed. Lint, design drift across 218 source files, TypeScript, all 30 unit tests, and the normal production build with 266 static outputs. |
| App functionality | Passed. All five focused browser tests in light and dark modes, including recording and validation, trends, printing, keyboard table scrolling, cross-tab changes, storage failure recovery, and offline saving and reload. The saved-readings test selector was scoped to its named table region. |
| Guide layout and accessibility | Passed. 32 reflow checks across eight widths, both text sizes and both themes. Both Axe main-landmark scans at 320px with extra-large text and an expanded FAQ passed. Verified three illustrative readings, four adult reference categories, nine FAQ questions, and mobile warning-panel appearance in both themes. |
| Route and metadata parity | Passed. All 76 route paths, 65 sitemap URLs, 66 page metadata and structured data records, robots and manifest matched the baseline. All 66 pages and 307 offline assets returned HTTP 200. |

| Check | PDF Page Organizer result |
| --- | --- |
| Content and output | Passed. Verified guidance against the existing file-loading, thumbnail, page ordering, rotation, export and session logic. Reproduced the worked five-page report example in both themes and verified the four exported pages, their order, original dimensions, rotation, and filename using pdf-lib. Preserved the workspace and educational disclaimer. |
| Source and production checks | Passed. Lint, design drift across 218 source files, TypeScript, all 30 unit tests, and the normal production build with 266 static outputs. |
| App functionality | Passed. All three focused browser tests in light and dark modes, including file validation, drag and keyboard ordering, rotation, removal, reset, downloaded PDF inspection, failed replacement and export recovery, focus return, and offline preview and export. |
| Guide layout and accessibility | Passed. 32 reflow checks across eight widths, both text sizes and both themes. Both Axe main-landmark scans at 320px with extra-large text and an expanded FAQ passed. Verified four example rows, keyboard table scrolling, ten FAQ questions, and mobile table and warning-panel appearance in both themes. |
| Route and metadata parity | Passed. All 76 route paths, 65 sitemap URLs, 66 page metadata and structured data records, robots and manifest matched the baseline. All 66 pages and 307 offline assets returned HTTP 200. |

| Check | Color Contrast Checker result |
| --- | --- |
| Content and sources | Passed. Verified WCAG 2.2 minimum, enhanced and non-text contrast, relative luminance, and use-of-color guidance against W3C references. All nine examples use the existing color calculation, including the 4.4983:1 example that displays 4.50:1 and fails AA normal text. Preserved the interactive checker and educational disclaimer. |
| Source and production checks | Passed. Lint, design drift across 218 source files, TypeScript, all 30 unit tests, and the normal production build with 266 static outputs. |
| App functionality | Passed. All three focused browser tests in light and dark modes, including unrounded threshold results, swapping, reset, invalid colors, CSS output, clipboard failure recovery, and offline calculation. Scoped result locators to the interactive workspace. |
| Guide layout and accessibility | Passed. 32 reflow checks across eight widths, both text sizes and both themes. Both Axe main-landmark scans at 320px with extra-large text and an expanded FAQ passed. Verified nine example rows and 18 live workspace comparisons, keyboard table scrolling, ten FAQ questions, and mobile table and information-panel appearance in both themes. |
| Route and metadata parity | Passed. All 76 route paths, 65 sitemap URLs, 66 page metadata and structured data records, robots and manifest matched the baseline. All 66 pages and 307 offline assets returned HTTP 200. |

| Check | Batch Image Compressor result |
| --- | --- |
| Content and sources | Passed. Verified the JPEG, PNG and WebP encoding, animation preservation, smaller-file selection, quality reset, and ZIP naming guidance against the existing implementation and MDN and W3C references. Verified the four illustrative file savings, the 40.8% batch total, and the rounded display sizes. Preserved the interactive compressor and educational disclaimer. |
| Source and production checks | Passed. Lint, design drift across 218 source files, TypeScript, all 30 unit tests, and the normal production build with 266 static outputs. |
| App functionality | Passed. All three focused browser tests in light and dark modes, including still PNG conversion, transparency, animated PNG preservation, failed inputs, duplicate ZIP filenames, equal-size original retention, loading states, quality changes, individual downloads, keyboard focus, and offline ZIP downloads. Scoped file-result locators to the interactive workspace. |
| Guide layout and accessibility | Passed. 32 reflow checks across eight widths, both text sizes and both themes. Both Axe main-landmark scans at 320px with extra-large text and an expanded FAQ passed. Verified four illustrative example rows and their totals, keyboard table scrolling, eleven FAQ questions, and mobile table and warning-panel appearance in both themes. Two further mixed-batch browser runs verified ZIP entries, byte-exact retained originals, and matching displayed totals against extracted file sizes, including exclusion of the failed input. |
| Route and metadata parity | Passed. All 76 route paths, 65 sitemap URLs, 66 page metadata and structured data records, robots and manifest matched the baseline. All 66 pages and 307 offline assets returned HTTP 200. |

### Post-release maintenance, secondary-page theme consistency

Baseline `2ee6c7c`. The content and recovery templates previously forced light mode even under the dark site preference. About, Privacy, Terms, Cookies, Disclaimer, Contact, and Offline now inherit the selected MDS site theme and use the same background as the homepage. The shared content typography scope retains the existing heading and code styling. Five policy and support pages use semantic roles for all previous legacy colors and hardcoded notice, table, and panel colors. The legal template no longer supplies route-local color aliases. All five legacy global declarations remain available with no source `var()` references.

| Check | Result |
| --- | --- |
| Source and production checks | Passed. Lint, MDS drift across 218 source files, TypeScript, all 30 unit tests, and the normal production build with 266 static outputs. |
| Page functionality and indexing | Passed. All 20 focused About, legal, Offline, and site-indexing tests in light mode and all 18 focused secondary-page app tests in dark mode. Verified dates, canonical and indexing rules, section anchors, keyboard focus, table scrolling, contact links and FAQs, cached page access, retry after reconnecting, and offline launch. |
| Theme regression | Passed. All four theme tests, including the existing checks of all 58 registered tools and two new checks of all seven secondary pages with explicit light, dark, and both system preferences. Verified the stored preference, main and body backgrounds, content theme, live theme changes, and reload. |
| Chromium responsive and accessibility audit | Passed. All 224 checks across the seven routes, eight widths, both text sizes and both themes. All 14 main-landmark Axe scans at 320px with extra-large text and expanded Contact FAQs reported zero violations. An initial audit fixture refocused its target before reverse tabbing. After correcting the fixture, all 14 emulated forced-color focus checks verified a solid outline at least 2px wide. |
| Cross-browser audit | Passed. Firefox and WebKit each passed 84 reflow checks across the seven routes, three widths, both text sizes and both themes, and 14 main-landmark Axe scans at 320px with extra-large text. |
| Semantic and visual parity | Passed. All seven routes in both themes matched the baseline main-landmark markup after excluding styling classes and theme attributes. This comparison includes the original legal copy, headings, links, IDs, tables, controls, and accessibility attributes. Captured 28 baseline and 28 updated screenshots at 390px and 1280px. Reviewed representative full-page layouts, storage tables, contact cards, and policy notices in light and dark modes. |
| Route, metadata and offline asset parity | Passed. All 76 route paths, 65 sitemap URLs, 66 page metadata and structured data records, robots and manifest matched the release baseline. All 66 pages and 307 offline assets returned HTTP 200. |
| Manual and deployed follow-up | Native high contrast, live screen-reader verification, physical-device PWA and touch checks, and deployed field performance and indexing evidence remain open under the release follow-up. |

Browser reports, parity records, reflow and contrast measurements, and screenshots are retained locally under `node_modules/.cache/mds-secondary-theme-evidence/` and the associated secondary-theme Playwright reports.

### Post-release maintenance, legacy color token retirement

Baseline `3dd97fb`. The five remaining unused cream, ink and rust aliases have been removed from global CSS. The drift checker rejects all nine retired color tokens in declarations or references across existing and new source files. The historical Phase 17 per-file inventory is preserved and the obsolete runtime allowance mechanism has been removed. The first production comparison identified two unused Tailwind rules emitted from literal test fixtures. The fixtures now construct their retired-token examples without emitting those rules or any new CSS utilities.

| Check | Result |
| --- | --- |
| Source and enforcement | Passed. Lint, MDS drift across 218 source files, TypeScript, and all 30 unit tests. The updated governance regression covers all nine retired names in declarations and references, formerly permitted route files, newly discovered unstaged source, repeated tokens, and valid semantic and longer token names. A temporary CSS probe caused the CLI to exit with two `removed-token` findings. The probe was removed and the check passed again. |
| Production and compiled CSS | Passed. The normal production build generated all 266 static outputs. The three emitted CSS files matched the baseline exactly after removing five declarations and two unused utility rules. Total uncompressed CSS decreased from 127,464 to 127,256 bytes. No retired color token appeared in the production or Storybook CSS. |
| App functionality and site theme | Passed. All 18 homepage, theme, Offline and site-indexing tests passed, including both explicit themes and system preferences across all 58 tool routes and seven secondary routes, keyboard and search interactions, offline routing, and indexing. |
| Component and visual regression | Passed. Storybook built with its existing Vite directive warnings. All 14 component tests passed, including four Windows Chromium visual baselines, light and dark accessibility, keyboard interactions, and feedback. |
| Browser layout, accessibility, and parity | Passed. All 224 reflow checks across seven representative routes, eight widths, both text sizes, and both themes. All 14 main-landmark Axe scans at 320px with extra-large text reported zero violations. All 28 screenshot pairs at 390px and 1280px matched exactly, and the seven routes in both themes matched the baseline semantic main markup. |
| Route, metadata and offline asset parity | Passed. All 76 route paths, 65 sitemap URLs, 66 page metadata and structured data records, robots and manifest matched the release baseline. All 66 pages and 307 offline assets returned HTTP 200. |
| Manual and deployed follow-up | Native high contrast, live screen-reader verification, physical-device PWA and touch checks, and deployed field performance and indexing evidence remain open. |

The CSS comparison, screenshots, browser and component reports, and layout evidence are retained locally in `node_modules/.cache/mds-retired-colors-evidence/` and the associated retired-color Playwright reports.

### Post-release maintenance, legal and transparency page revision

Baseline `5ce3bd6`. About, Privacy, Terms, Cookies, Disclaimer and Contact now use clearer, more approachable language and expanded examples and practical instructions. All six preserve the existing route and section IDs. Privacy and Cookies share one verified inventory of seven application-owned browser storage keys, including saved blood pressure readings. The revisions distinguish local tool processing from hosting, email, analytics, conditional advertising and offline caching. They clarify output ownership, acceptable use, legal limitations, privacy requests and ways to report issues. About describes the design system's WCAG 2.2 AA target and ongoing manual verification. Contact includes two additional FAQs. The shared exact last-modified date is December 20, 2026, with the original effective date retained. Each page uses the same maintained ISO date in its visible semantic date, JSON-LD, and sitemap entry.

| Check | Result |
| --- | --- |
| Content and implementation review | Passed. Reviewed the application's storage keys, recent-tool limit, Blood Pressure Log storage, analytics settings and privacy signals, optional remote Markdown images, service worker, and configured security headers. Consulted official Vercel, Google, European Commission, California Attorney General, FTC, W3C and U.S. Copyright Office guidance for relevant disclosures. The revised documents add approximately 2,000 words across the six pages. Deployment-specific provider settings and legal review remain matters for the site operator. |
| Source and production checks | Passed. Lint, MDS drift across 219 source files, TypeScript, all 30 unit tests, and the normal production build with 266 static outputs. |
| App functionality and indexing | Passed. All 16 focused About, legal-page and indexing tests in light mode and all 14 focused About and legal-page tests in dark mode. Verified exact visible dates, maintained dates in JSON-LD and sitemap, sections, fragment links and focus, all seven storage keys, keyboard table scrolling, the original contact subjects and cached Contact access. |
| Responsive and accessibility audit | Passed. All 192 checks across the six pages, eight widths, normal and extra-large text and both themes. All 12 main-landmark Axe scans at 320px with extra-large text and expanded Contact FAQs reported zero violations. All 12 emulated forced-color focus checks verified visible outlines. Reviewed 24 mobile and desktop screenshots and the revised date badge and storage tables in the production baseline environment. Increased table column widths and corrected badge spacing after the initial visual review. The final build repeated the checks successfully. |
| Route, metadata and offline asset parity | Passed. All 76 route paths, 65 sitemap URLs, 66 pages and 307 offline assets were verified. The six legal-navigation routes now have the correct last-modified date. All remaining sitemap fields, structured data and metadata matched the baseline except the approved About and Cookie Policy descriptions. Robots, manifest, and non-build cached assets matched the baseline. |

The local browser reports, metadata parity results, layout measurements and screenshots are retained under `node_modules/.cache/mds-legal-revision-evidence/` and the associated legal-revision Playwright reports.

## Resume here

MDS 1.0.0 was accepted on 2026-12-18 following Phase 19 local validation of `f6f277a`. The tool and secondary-page palette corrections, six recent-tool guide expansions, legacy color token retirement, and legal-page revisions are recorded under Unreleased. The homepage, tools, and secondary pages use the unified site theme, and the six revised transparency documents have synchronized maintained dates. See the [release decision](RELEASE_VALIDATION.md#release-decision) and [post-release follow-up](RELEASE_VALIDATION.md#post-release-follow-up) for the deferred evidence and verification criteria. Apply the [governance policy](GOVERNANCE.md) to subsequent maintenance and version changes.
