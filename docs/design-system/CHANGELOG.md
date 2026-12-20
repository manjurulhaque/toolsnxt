# Changelog

## Unreleased

- Revised About, Privacy, Terms, Cookies, Disclaimer and Contact in plain language, expanded practical guidance, corrected browser storage and analytics disclosures, and synchronized their exact last-modified date with structured data and sitemap entries.
- Retired the five remaining unused legacy cream, ink, and rust color declarations. Updated design drift enforcement to reject all nine retired color tokens in source, including former consumers and new files, and retained the Phase 17 inventory as historical evidence.
- Unified About, Privacy, Terms, Cookies, Disclaimer, Contact, and Offline with the homepage light, dark, and system themes. Replaced remaining secondary-page cream, ink, rust, and literal feedback colors with semantic MDS surfaces, borders, foregrounds, and status roles. Preserved article and recovery typography, content, navigation, and offline behavior.
- Expanded the Batch Image Compressor guide with encoding and original-file retention behavior, quality-setting guidance, a four-image savings example, format and metadata review, ZIP naming, recovery, local processing and offline sessions, and eleven FAQs. Completed the six recently added tool guide expansions.
- Expanded the Color Contrast Checker guide with nine calculated color combinations, sRGB and contrast formulas, unrounded threshold interpretation, CSS copying, real-interface and non-text contrast guidance, WCAG references, and ten FAQs.
- Expanded the PDF Page Organizer guide with page controls and keyboard instructions, a five-page worked organization example, rotation and page-copy behavior, output review, recovery, local processing and offline editing, and ten FAQs.
- Expanded the Blood Pressure Log guide with measurement and recording examples, separate pressure and pulse averages, chart interpretation, home-monitoring guidance, adult reference ranges, urgent-reading and pregnancy-specific safety guidance, printing, storage, and nine FAQs.
- Expanded the Pregnancy Due Date Calculator guide with nine formula-backed cycle examples, a worked cycle adjustment, pregnancy age and countdown interpretation, prenatal planning, safety guidance, nine FAQs, and verified maternity-care references.
- Expanded the Target Heart Rate Calculator guide with additional age examples, rounding steps, result interpretation, workout and pulse-measurement guidance, limitations, exercise safety, FAQs, and authoritative medical references.
- Unified the background and light, dark, and system theme across the homepage and all 58 registered tool pages. Migrated retained cream, ink, and rust interface colors to MDS semantic roles, including the controls and guidance within image tools. Kept functional output and preview colors.

## 1.0.0 (2026-12-18)

- Approved the first MANJURUL Design System release following the completed Phase 19 validation of `f6f277a`. Manual assistive-technology, physical-device, native high-contrast, and deployed field checks are approved post-release follow-up items with their verification status recorded in [Release validation](RELEASE_VALIDATION.md#release-decision).

### Phase 19, release validation

- Corrected Age Calculator's initial local date and calendar-date formatting and Loan Calculator's locale-dependent currency rendering to prevent hydration errors and preserve the selected theme. Added browser regression checks for time-zone and locale differences.
- Recorded the release acceptance results, browser coverage, and remaining manual accessibility and deployed field evidence in [Release validation](RELEASE_VALIDATION.md).

### Phase 18, governance and enforcement

- Added contribution and review guidance, dependency boundary rules in ESLint, and a baseline-based design drift check.
- Added local type-check and app browser-test commands and appended MDS development guidance to AGENTS.md.

### Phase 17, design drift cleanup

- Removed obsolete form controls, tool and legal layouts, unused icons and utility exports, legacy animation styles, and four unused global color tokens.
- Removed the unused `@types/jszip` stub and `ts-node` development dependency.
- Migrated the shared legal footer, guide panels, information boxes, and educational disclaimers to MDS tokens. All 807 guide panels fit at 320px with extra-large text.
- Updated the Image Resizer comparison dialog with MDS controls, accessible selected-mode states, nonoverlapping split labels, and short-viewport touch support.

### Phase 16, performance and indexing

- Deferred the Image to PDF export libraries until preview or download. Separate PDF exports load the ZIP library when needed.
- Removed the unused homepage search action from structured data and kept sitemap modification dates for pages with maintained dates.

### Phase 15, accessibility and responsive audit

- Added an opt-out for global single-key shortcuts and fixed the shortcuts dialog layout at narrow widths with enlarged text.

### Phase 14, secondary pages

- Moved Contact & Support onto the shared legal page template. The table of contents now works on narrow screens and moves keyboard focus to the selected section.

### Phase 13, image tools

- Moved Image to PDF onto the shared page template, added breadcrumbs, and registered its existing related tools.
- Moved Image Resizer onto the shared page template and registered its existing related tools. Long reference names wrap on narrow screens.

### Phase 13, generators

- Moved QR Code Generator onto the shared page template and registered its existing related tools. The visible FAQ and its structured data share the same content.

### Phase 13, text tools

- Moved JSON Formatter onto the shared page template, registered its related tools, and made the formatting comparison table keyboard-scrollable.
- Moved Regex Tester onto the shared page template. Added breadcrumbs, registered the existing related tools, and made the flags reference table keyboard-scrollable.
- Moved Text Diff Checker onto the shared page template and registered its existing related tools.
- Moved Case Converter onto the shared page template and registered its existing related tools.

### Phase 13, time tools

- Migrated Pomodoro Timer to the shared page, session controls, and timer display. Mode buttons expose their selected state, and the display announces mode changes.
- Migrated Interval Timer to the shared page, settings, and timer display. Work, rest, and round changes have a live status, and the preset comparison table supports keyboard scrolling.
- Migrated Stopwatch to the shared page and timer display. Lap records now have table headers, labeled fastest and slowest splits, and keyboard scrolling.
- Migrated Countdown Timer to the shared page, duration controls, and result panel. Timer state changes have a live status, and the countdown digits remain available without per-second announcements.

### Phase 13, accessibility tools

- Migrated Screen Reader Simulator to the shared page, editors, and result panels. Added keyboard access to the guide table and a live status for simulator actions.

### Phase 13, math tools

- Moved Unit Converter onto the shared page template and registered its existing related tools.
- Migrated Scientific Calculator to the shared page, expression editor, keypad, and history panels. Added keyboard calculation from the editor and fixed the displayed memory value.

### Phase 13, design tools

- Migrated SVG Optimizer to the shared page, editors, and file picker. Linked optimization errors to the source and added focus mode and export failure feedback.
- Migrated Color Contrast Checker to the shared page and workspace. Kept full-precision threshold comparisons and added a selectable CSS fallback when clipboard access fails.
- Migrated Color Converter to the shared workspace, with labeled channel groups, a readable swatch preview, and clipboard feedback beside the output values.

### Phase 13, PDF tools

- Migrated PDF to Images to the shared page, render settings, and image gallery. Linked range errors to both fields and released partial previews after failed renders.
- Migrated PDF Compress to the shared page, source picker, and size summary. Balanced and Smallest retain their existing metadata and download behavior.
- Moved PDF Page Organizer onto the shared page template, including its instructions, FAQ, and existing related links.
- Migrated PDF Split to the shared page and workspace. Range errors now point to both page fields, and empty or unreadable documents show an error at the file picker.
- Migrated PDF Merge to the shared page template and multi-file picker. The merge order list announces moves and shows when a page count is unavailable.

### Phase 13, image tools

- Migrated Batch Image Compressor to the shared page template, with registry-backed related links, a multi-file picker, batch progress, and results. Original-file fallback, per-file errors, and ZIP exports are preserved.
- Migrated Image Converter to the shared page template, with registry-backed related tools and shared settings and result panels. The comparison now uses the shared dialog, which restores keyboard focus on dismissal.
- Migrated Image to ASCII Art to the shared tool page, image picker, settings, and results. Preserved live conversion, sample presets, terminal controls, and five download formats.
- Added keyboard access to the fullscreen terminal and scrollable preview. Linked unreadable-image errors to the picker, discarded obsolete conversion results, and reported clipboard failures.
- Migrated Image to Favicon to the shared tool page, file picker, settings, and results. Preserved cropping, live previews, all six PNG sizes, multi-resolution ICO, and ZIP packaging.
- Linked image load errors to the picker, discarded stale renders, added arrow-key pixel inspection, and reported failed integration code copies.

### Phase 13, developer tools

- Migrated JSON to TypeScript to the shared tool page and code editors. Preserved inference, declaration settings, and exact copied TypeScript.
- Linked parser errors to the source, added read-only focus mode and clipboard retry, and made the comparison table keyboard-scrollable.
- Migrated JWT Decoder to the shared tool page, workspace, and editors. Preserved decoded claims, signature presence, timing labels, and exact copied JSON.
- Linked decode errors to the token field, added read-only focus mode and clipboard retry, and handled non-object sections and out-of-range timestamps.
- Migrated Base64 Encoder / Decoder to the shared tool page, code editors, and file picker. Preserved UTF-8 conversion, data URLs, file uploads, and exact decoded-byte downloads.
- Added focus mode, linked validation to the relevant input, and reported failed copies and downloads.
- Migrated URL Encoder / Decoder to the shared tool page and code editors. Preserved all five transforms and the query preview.
- Added read-only result focus mode, linked transform errors to the input, and made the query preview keyboard-scrollable.
- Migrated CSV to JSON Converter to the shared tool page and code editors. Preserved comma parsing, output modes, header and trim controls, and exact JSON exports.
- Linked conversion errors to the source and added editor focus mode, keyboard table scrolling, and export failure feedback.
- Migrated HTML CSS JS Minifier to the shared tool page and code editors. Preserved all three engines, keyboard execution, statistics, and exact exports.
- Linked errors to the source, reported failed exports, and discarded outdated output when source code changed during editing or minification.
- Migrated YAML JSON Converter to the shared tool page and code editors. Preserved both directions, indentation options, key sorting, and exact file exports.
- Added editor focus mode, linked parser feedback to the input, and reported copy and download failures with retry.

### Phase 13, health trackers

- Migrated Blood Pressure Log to the shared tool page, form, and results. Preserved local storage, the seven-day trend, and print output.
- Added keyboard scrolling for saved readings and used shared alerts for validation and storage failures.

### Phase 13, health calculators

- Migrated Sleep Calculator to the shared tool page and workspace. Preserved both planning modes, delay handling, and cycle options.
- Added a live suggested time, exposed the selected mode and suggested cycle, and made the reference table keyboard-scrollable.
- Migrated Target Heart Rate Calculator to the shared tool page and workspace. Preserved maximum estimates, rounded zone endpoints, and reset.
- Associated age validation with the input, spaced the scale labels on narrow screens, and made the examples table keyboard-scrollable.
- Migrated Pregnancy Due Date Calculator to the shared tool page and workspace. Preserved local-date calculations, cycle adjustments, and reset behavior.
- Linked validation messages to the relevant field, kept the due date in a live result, and made the examples table keyboard-scrollable.
- Migrated Creatinine Clearance Calculator to the shared tool page and workspace. Preserved the calculation, unit conversions, validation, and example reset.
- Exposed the selected units and formula sex, announced result and validation updates, and made the reference table keyboard-scrollable.
- Migrated Body Weight Calculator to the shared tool page and workspace. Preserved all four formulas, both unit systems, and invalid-height behavior.
- Labeled the unit and formula sex controls, added a live average, and made the formula reference table keyboard-scrollable.
- Migrated BMI Calculator to the shared tool page and workspace. Preserved metric and U.S. inputs, calculations, category boundaries, and range formatting.
- Added accessible unit selection, a live BMI result, a text marker for the current category, and keyboard scrolling for the reference chart.

### Phase 13, financial calculators

- Migrated Loan Calculator to the shared tool page and calculator workspace. Preserved presets, payment and payoff calculations, and amortization rows.
- Added spoken units to the number fields, a live monthly payment result, and keyboard scrolling for the amortization preview.

### Phase 13, generators

- Migrated Cron Expression Builder to the shared tool page and workspace. Preserved presets, validation rules, expressions, and upcoming-run calculations.
- Calculate the run preview after hydration using the browser clock and time zone. Associate custom-expression errors with the input and report failed clipboard writes.
- Migrated Meta Tag Generator to the shared tool page and workspace panels. Preserved its fields, search and social previews, and escaped HTML output.
- Added read-only focus mode for generated markup and keyboard scrolling to the reference table.
- Migrated Robots.txt Generator to the shared tool page and generator workspace. Preserved its presets, directive formatting, and exact UTF-8 exports.
- Added the directive count, a labeled read-only output, keyboard access to the directives table, and export failure feedback.
- Migrated XML Sitemap Generator to the shared tool page, generator workspace, and editors. Preserved URL handling, XML output, and the sitemap file format.
- Initialize the default Last modified date in the browser, show the number of unique URLs, and report copy and download failures.
- Migrated Hash Generator to the shared tool page, editor, file picker, and result panels. Preserved digest algorithms, text-file decoding, and per-algorithm copy actions.
- Added keyboard scrolling to the comparison table and feedback for failed hashing or clipboard writes. Clearing or editing the source discards pending results.
- Migrated Password Generator to the shared tool page and generator workspace. Preserved password and passphrase generation, presets, strength estimates, and in-memory session history.
- Made generated values selectable in a read-only field. Live feedback reports generation and clipboard outcomes without reading the generated value automatically.
- Migrated UUID Generator to the shared tool page and generator workspace. The first batch now generates in the browser, and formatting keeps the existing IDs.
- Added read-only focus mode and feedback for failed clipboard writes and downloads.
- Migrated Gradient Generator to the shared tool page and generator workspace. Preserved all three modes, palette shortcuts, randomization, and copied CSS.
- Added distinct labels and values for each color stop and feedback when copying fails.
- Migrated Barcode Generator to the shared tool page and generator workspace. Preserved Code 128 encoding, color and sizing controls, and exact SVG exports.
- Scaled the preview to fit narrow screens, linked invalid values to the input, and added copy and download failure recovery.
- Migrated Lorem Ipsum Generator to the shared tool page and generator workspace. Preserved its presets, vocabulary, quantity rules, and text exports.
- Fixed first-load hydration and added copy and download failure feedback with retry.

### Phase 13, text utilities

- Migrated Typing Speed Test to the shared page, workspace, and controls. Preserved its passages, countdown, scoring, and copied results.
- Fixed the correct-character count, added a named progress bar and keyboard access to the benchmark table, and made clipboard feedback follow the write result.
- Migrated HTML to Markdown to the shared tool page and text-processing workspace. Preserved its conversion, statistics, and copy format.
- Delayed sample conversion until browser hydration completes and made Copy Markdown report clipboard denial and support retry.
- Migrated Markdown Previewer to the shared tool page, text editors, and result panel. Preserved the renderer, both copy actions, and remote-image consent on each edit.
- Added native focus mode to the generated HTML editor and keyboard scrolling to the syntax reference table.
- Migrated Word / Character Counter to the shared tool page, text editor, and result panels. Kept the sample, whitespace toggle, counting rules, reading time, and copied summary.
- Added a keyword table with count and share headers. Copy Stats now reports denied clipboard writes and allows a retry.

### Phase 13, converters

- Migrated Time Zone Converter to the shared tool page and converter workspace. Kept its keyboard-searchable zone pickers, conversion and swap behavior, offsets, city comparison, and related destinations.
- Made Kolkata available in the picker when browsers list its older IANA identifier. Associated date and time errors with the source field and exposed the converted time as a live result.

### Phase 13, simple calculators

- Migrated Age Calculator to the shared tool page and calculator workspace. Kept its native date inputs, age and birthday calculations, related destinations, and metadata.
- Associated date errors with their fields and added a live age result and a separate time summary.

### Phase 12

- Linked the site navigation directly to the all-tools directory and added a keyboard-accessible index for its 15 category sections.
- Shared category filters and suggested searches between the homepage directory and global search. Suggestions search all categories and return focus to the search field.

### Phase 11

- Redesigned the homepage with MDS tokens and shared controls. The hero leads to search and browsing, and discovery surfaces appear ahead of platform guidance and FAQs.
- Carried the existing curated links into Popular and Featured groups. Added six recent releases separately from browsing history.

### Phase 10, batch 6

- Added directory, category, and search templates and adopted them in the homepage directory. Preserved registry order, filters, favorites, recent visits, and saved display preferences.
- Added a live match count and returned focus to search after clear, reset, or suggestion actions.

### Phase 10, batch 5

- Added a homepage template for the introduction, directory, and supporting content. The homepage keeps its section order, discovery behavior, and metadata.

### Phase 10, batch 4

- Added a recovery page template and adopted it on `/offline`. It keeps Retry and the cached tool links available in keyboard order. The service-worker fallback, original request URL, and indexing rules are preserved.

### Phase 10, batch 3

- Added a legal page template for Privacy, Terms, Cookies, and Disclaimer. It shares the article layout, brings the contents navigation to mobile, and preserves document text, dates, and links.
- Labeled the Privacy and Cookies storage tables and made their scroll regions keyboard accessible.

### Phase 10, batch 2

- Added a server-rendered content page template and adopted it on About. Its contents navigation works at mobile and desktop widths and keeps the existing section links, publishing dates, and contact destinations.

### Phase 10, batch 1

- Added a server-rendered tool page template and adopted it on Percentage Calculator. It places the workspace before related links, instructions, reference content, and FAQ, with one page H1 and one primary main landmark.

### Phase 9, multi-step pilot

- Added a reusable multi-step workspace and adopted it on Image to PDF. The ordered stages cover selecting and arranging images, configuring the PDF, and previewing or downloading the output.
- Reused the shared file picker, fields, actions, and native dialog. Preserved merged PDF and separate ZIP output, including page order, dimensions, and entry names.

### Phase 9, lookup pilot

- Added a reusable lookup workspace and adopted it on Regex Tester. It announces match counts and errors, supports keyboard scrolling through results, and reports the clipboard outcome.
- Fixed a freeze after zero-length Unicode matches at the start of a surrogate pair. Preserved match indices, capture groups, and copied values.

### Phase 9, comparison pilot

- Added a reusable comparison workspace and semantic diff table. Adopted them on Text Diff Checker.
- Preserved matching and patch output. Added visible row labels, keyboard scrolling, long-line wrapping, and accurate clipboard feedback.

### Phase 9, image-editor pilot

- Added reusable image settings and gallery layouts and adopted them on Image Resizer.
- Adopted native comparison-dialog focus and browser progress semantics. Verified resized pixels and ZIP contents before and after migration.

### Phase 9, code-editor pilot

- Added a shared code-editor workspace using the existing native text editors and focus dialogs. Adopted it on JSON Formatter.
- Associated parser errors with the source editor and made copy feedback follow the clipboard result.

### Phase 9, generator pilot

- Added a shared generator workspace with settings, preview, result actions, and output details. Adopted it on QR Code Generator.
- Preserved the QR encoder and SVG output. Made the preview scale on narrow screens and added accurate copy and download feedback.

### Phase 9, text-processing pilot

- Added a shared workspace with editable source text, read-only output, counts, and native focus dialogs. Adopted it on Case Converter.
- Preserved all nine transforms and made inline copy feedback follow the clipboard result.

### Phase 9, file-processing pilot

- Added a shared single-file workspace and adopted it on PDF Page Organizer.
- Verified keyboard and drag reordering, replacement, removal, rotation, and exported PDF contents before and after migration.

### Phase 9, converter pilot

- Added the reusable converter workspace, native unit selectors, and live result with a comparison list. Adopted them on Unit Converter.
- Shared the numeric input with Percentage Calculator and corrected the conversion title and base unit display.

### Phase 9, calculator pilot

- Added a shared calculator workspace, numeric inputs, and live result presentation. Adopted them on Percentage Calculator.
- Established before-and-after browser coverage for input and output behavior, keyboard operation, and responsive layout.

### Phase 8

- Added shared tool workspace, settings, action, result, feedback, and file-selection components.
- Added independent Storybook and Playwright coverage for validation, keyboard file selection, cancellation, reset, copy, and download.

### Phase 7

- Extended the registry with typed tool identities, category configuration, interaction patterns, aliases, publication status, featured order, and offline eligibility.
- Unified matching across the directory and global search. Added shared tool cards, category sections, and grid and compact views.
- Wired four related-tool sections to ordered registry IDs and derived homepage featured links, sitemap entries, and offline eligibility from the registry.

### Phase 6

- Adopted MDS styles for the responsive header, footer, global search, and shell notices. Kept the existing tool, legal, and offline destinations.
- Added a skip link and shared tool and legal breadcrumbs with a current-page marker.
- Added persistent system, light, and dark choices for the shell. Text-size settings, search shortcuts, favorites, and recents retain their existing behavior.

### Phase 5

- Added local Storybook stories and generated component documentation with light, dark, and system theme previews.
- Added Playwright keyboard and interaction checks, axe scans, and reviewed Windows Chromium screenshot baselines.
- Kept the showcase separate from the production Next.js application.

### Phase 4, batch 4

- Added Alert, Toast, Progress, and Skeleton and completed the Phase 4 core primitive batches.
- Adopted persistent inline errors and progress in Batch Image Compressor and stable thumbnail placeholders in PDF Page Organizer.
- Kept the existing toast API and added dismissal, live-region announcements, and longer reading time that pauses during hover or focus.

### Phase 4, batch 3

- Added Accordion, Tooltip, Popover, Dialog, DropdownMenu, and Tabs.
- Adopted native modal focus handling for shortcut help and anchored dismissal for text-size settings.
- Adopted the accordion in Meta Tag Generator and added preview and source tabs with a copy menu in Markdown Previewer.

### Phase 4, batch 2

- Added Checkbox, RadioGroup, Switch, Select, Combobox, and Slider. Adopted them in four existing workspaces.
- Added searchable time-zone selection. Filtering and dismissal preserve the last committed time zone, and conversion and swap keep their existing behavior.

### Phase 4, batch 1

- Added Button, IconButton, Input, Textarea, FormLabel, FormField, Card, Badge, and Separator.
- Adopted first-batch primitives in the Meta Tag Generator workspace while preserving output, presets, previews, and metadata.
- Bound the copy action's pending and result feedback to the clipboard operation and added regression tests.

### Phase 3

- Added Container, Stack, Inline, Grid, Section, and PageShell. The root layout now uses PageShell with the existing header, route content, and footer.
- Standardized Geist inheritance, scoped responsive typography, keyboard focus indicators, and reduced motion. Search keyboard navigation follows the motion preference.
- Preserved browser text-size settings and combined standalone safe-area padding with shell height. Shared number fields can shrink within narrow grids.

### Phase 2

- Added scoped primitive, semantic, and category tokens, including explicit light and dark palettes and system preference support.
- Exposed prefixed Tailwind utilities and added reduced-motion and forced-colors token handling.
- Verified 180 light and dark contrast pairings and documented the input border and warning text adjustments.

### Phase 1

- Established the MDS architecture, naming conventions, dependency boundaries, and visual direction.
- Recorded the Phase 0 audit and defined token, component, pattern, template, accessibility, and migration contracts.
- Added a persistent project status, decision log, and approval gates for implementation.

### Phase 0

- Audited 66 pages, 58 tool routes, the application shell, and PWA infrastructure.
- Established the baseline for types, lint, unit tests, and registry route alignment.
