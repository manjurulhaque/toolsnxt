# Tool interaction patterns

A pattern composes a tool workspace. Feature code owns inputs, validation rules, calculations or processing, persistence, and outputs. Each pattern keeps the main task above explanatory content and adapts from a stacked mobile layout to side-by-side panels where the content supports it.

## Common anatomy and behavior

Use a tool heading, labeled input group, optional settings, explicit actions, feedback, and a result area. Use field descriptions for constraints and place validation next to the offending input. Announce significant result or error changes and retain user edits after a recoverable error. Disclose advanced settings only when they help the task.

Match the existing tool's trigger, including live updates where applicable. During asynchronous work, expose progress when meaningful and protect against stale or duplicate results. Define what reset clears and whether examples or preferences persist. Offer copy or download only where useful and surface the outcome. Use a meaningful initial or empty state. Preserve keyboard use, response to text scaling, and mobile access to primary actions.

| Pattern | Pilot candidate | Behavior to capture |
| --- | --- | --- |
| Calculator | Percentage Calculator | Live calculation, mode-specific fields, examples, blank and invalid values, result formatting, and copy where present |
| Converter | Unit Converter | Unit families, which field is edited, precision, affine temperature conversion, and invalid or equivalent units |
| File processor | PDF Page Organizer | File load, thumbnails, validation, ordering, rotation, removal, processing errors, and saved output |
| Text processor | Case Converter | Text entry, empty input, selected transform, Unicode behavior, reset, and copy |
| Code editor | JSON Formatter | Input and result, parse errors, format and minify behavior, focus mode, and shortcuts |
| Generator | QR Code Generator | Content modes, constraints, preview, settings, and exported output |
| Image editor | Image Resizer | File selection, aspect ratio, fit and crop, responsive preview, quality, and output |
| Comparison | Text Diff Checker | Two inputs, comparison output, empty inputs, long lines, and mobile reading order |
| Lookup | Regex Tester | Live pattern search, flag configuration, match highlighting, indices, capture groups, empty and invalid queries, and copy |
| Multi-step | Image to PDF | File selection, ordering, settings, preview, merged PDF, and separate PDFs in a ZIP |

Before each pilot, capture representative input/output cases and user-visible defaults. Compare after migration and check reflow, keyboard operation, labels, errors, copy or download, and displayed feedback. For file tools, compare the generated artifact and test recovery from invalid input and relevant offline states. [Accessibility checks](ACCESSIBILITY.md) and [migration gates](MIGRATION_PLAN.md).

## Calculator pilot

Percentage Calculator runs locally and recalculates as inputs change. Selecting a mode or an example restores that mode's sample values. Reload restores Percent Of. The tool has no copy or download action and stores no calculation inputs.

| Case | Baseline |
| --- | --- |
| Percent Of | 15% of 200 gives 30. Decimal and negative operands work. Clearing an operand uses zero. |
| Percent Change | 80 to 100 gives 25%. A zero starting value shows an unavailable result. The formula uses the absolute starting value for negative bases. |
| What Percent | 25 of 200 gives 12.5%. A zero whole value shows an unavailable result. 1 of 3 displays 33.333333%. |
| Increase or decrease | Adjusting 120 by 10% gives 132 or 108. Selecting the example restores increase. |
| Result detail | Each mode displays a summary, difference, multiplier, and formula. |

[CalculatorWorkspace](../../src/components/tools/calculator.tsx) and [ToolNumberField](../../src/components/tools/number-field.tsx) compose the shared settings and result regions. Numeric fields keep native spinbutton semantics, accept caller-supplied limits and precision, and let this pilot enter signed decimals. A native output exposes the live result. The Percentage Calculator still owns its mode state, formulas, examples, and formatting. Its workspace uses the light MDS palette during this pilot.

Run the [production browser tests](../../tests/app/percentage-calculator.spec.ts) against an application build.

```sh
npm run build
npx playwright test --config playwright.app.config.ts
```

## Age Calculator migration

Age Calculator uses native date fields for Date of birth and Age on. It defaults to January 1, 2000 and the current date. Use Today resets the second field to the browser's current date. The shared calculator workspace displays the live exact age and next birthday, followed by year, month, and day values and a Time Summary for the existing totals and countdown.

| Case | Baseline |
| --- | --- |
| Leap-day anniversary | February 29, 2000 through February 28, 2023 gives 23 years, 0 months, and 0 days. The next birthday is February 28, 2023. The totals are 8,400 days and 1,200 weeks. |
| Month end | January 31, 2024 through March 1, 2024 gives 0 years, 1 month, and 1 day. |
| Invalid or missing date | A reversed range shows the existing warning. A blank date clears the result. Correcting the input updates the result immediately. |

The [production browser tests](../../tests/app/age-calculator.spec.ts) cover those scenarios, keyboard activation of Use Today, field error associations, and page reflow and axe at the largest app text setting. The route keeps its URL, metadata, structured data, and related link destinations.

## Loan Calculator migration

Loan Calculator recalculates locally as the amount, annual interest rate, term, or extra monthly principal changes. Each preset supplies a new amount, rate, and term and clears the extra payment. The shared calculator workspace displays the required monthly payment as a live result, followed by total interest, total paid, payoff time, and interest saved. The schedule preview keeps the original first 12 months and final payoff row in a labeled, keyboard-scrollable region.

| Case | Baseline |
| --- | --- |
| Default loan | $250,000 at 6.5% for 30 years displays $1,580 monthly, $318,861 interest, and $568,861 total paid. |
| Extra principal | $200 extra per month keeps the required payment at $1,580, saves $97,618 in interest, and reduces payoff to 22 years and 1 month. |
| Zero interest | $12,000 over one year displays a $1,000 required payment. With $500 extra per month, payoff takes 8 months. |
| Missing or invalid rate | A blank rate is treated as zero. A negative rate clears the current result and schedule. |

The [production browser tests](../../tests/app/loan-calculator.spec.ts) check payment and payoff parity, keyboard scrolling, accessible unit descriptions, large-text reflow, and offline recalculation.

## BMI Calculator migration

BMI Calculator recalculates locally as height or weight changes. The unit buttons expose their selected state, and each unit system retains its own inputs until reload. The shared calculator workspace announces the BMI score and summary and displays the category and weight range. The category list marks the current result in text and uses `aria-current` to expose it. The article's classification table has a named keyboard-scrollable region.

| Case | Calculator baseline |
| --- | --- |
| Metric defaults | 170 cm and 70 kg display 24.2 and a range of 53.5–72.0 kg. |
| U.S. defaults | 5 ft 9 in and 165 lb display 24.4 and a range of 125–169 lb. |
| Category boundary | At 200 cm, both 73.96 kg and 74 kg round to a displayed score of 18.5. The underlying score determines the category. |
| Incomplete or invalid input | An invalid weight clears the score and category, while a valid height still supplies the range. A blank inches field contributes zero in U.S. units. |

The [production browser tests](../../tests/app/bmi-calculator.spec.ts) cover these fixtures, unit switching, large-text reflow, keyboard scrolling, and offline recalculation.

## Body Weight Calculator migration

Body Weight Calculator recalculates locally as the height, unit system, or formula sex changes. The unit controls retain independent metric and U.S. height values. Both control groups expose the pressed button. The shared calculator workspace announces the formula average and keeps all four named estimates and descriptions in a comparison panel. The article's formula table has a named keyboard-scrollable region with row and column headers.

| Case | Calculator baseline |
| --- | --- |
| Metric default | The female setting at 170 cm displays an average of 62.2 kg and estimates of 61.4, 60.8, 62.5, and 64.2 kg. |
| U.S. alternate | The male setting at 5 ft 7 in displays an average of 145 lb and estimates of 146, 141, 145, and 147 lb. |
| Height below 5 ft | The male setting at 4 ft 11 in displays the same formula estimates as 5 ft because the existing calculation floors the height adjustment at zero. |
| Invalid height | A blank or negative metric height clears the average and estimates. Switching units restores the height last entered in that system. |

The [production browser tests](../../tests/app/body-weight-calculator.spec.ts) cover formula parity, keyboard selection and table scrolling, large-text reflow, and offline recalculation.

## Creatinine Clearance Calculator migration

Creatinine Clearance Calculator uses the shared tool page, numeric fields, and calculator workspace. Unit switches retain the input text and recalculate using the selected units. The result shows the estimate and the converted values, and the native output announces updates and validation messages. The reference table has a named keyboard-scrollable region and associates its ranges with row headers.

| Case | Calculator baseline |
| --- | --- |
| Default example | The built-in example displays 85.86 mL/min. |
| Alternate units | The equivalent pound and micromole-per-liter input displays the same estimate and converted values. |
| Formula sex | Changing the formula sex to Female with equivalent inputs displays 72.98 mL/min. |
| Invalid input | Under-minimum age, zero weight, blank creatinine, and an age producing a zero estimate show the existing messages. |
| Load Example | Restores all default values, units, and formula sex. |

The [production browser tests](../../tests/app/creatinine-clearance-calculator.spec.ts) cover those fixtures, selected states, accessible units, keyboard table scrolling, large-text reflow, and offline recalculation.

## Blood Pressure Log migration

Blood Pressure Log uses shared settings and result panels for reading entry, the seven-day trend, and saved history. It retains the browser storage key and record shape, cross-tab updates, and the in-tab fallback when writes fail. Form status reports successful changes, and alerts surface validation and storage failures.

| Case | Log baseline |
| --- | --- |
| Entry and edit | A future reading is rejected. Saving trims surrounding note whitespace. Edit focuses the timestamp, and Cancel edit preserves the saved record. |
| Trend | The summary averages readings in seven local calendar days. The chart displays daily means and gaps, and pulse averages use entries with a pulse. |
| History and print | Older readings stay in the history and printout. Printing shows the time zone, summary, and all readings without controls. |
| Multiple tabs | Changes appear in other tabs. Saving an edit to a reading removed elsewhere reports the conflict. |
| Storage and offline | A failed write keeps new readings in the tab. The cached page can save to available browser storage and reload without a connection. |

The [production browser tests](../../tests/app/blood-pressure-log.spec.ts) use synthetic readings and check these workflows, large-text reflow, keyboard table scrolling, and print media.

## Pregnancy Due Date Calculator migration

Pregnancy Due Date Calculator uses a native date field, shared number field, and calculator panels. It retains the browser's local date for the comparison, and entered dates remain in the tab until reset or reload. The live output contains the due date or validation message. Validation identifies the affected field, and the available due and comparison dates use semantic time elements.

| Case | Calculator baseline |
| --- | --- |
| Default cycle | May 1, 2026 with a blank cycle field displays February 5, 2027. On July 3 the calculator displays 9 completed weeks and 0 extra days. |
| Cycle adjustment | A 31-day cycle moves the result three days later and displays 8 weeks and 4 days for the same inputs. A 25-day cycle moves the result three days earlier. |
| Validation | A future start date or fractional cycle shows its existing validation message. The message is associated with the relevant field. |
| Unavailable pregnancy age | The due date remains visible when the adjustment puts the estimated start after today or the estimated age exceeds the supported range. |

The [production browser tests](../../tests/app/pregnancy-due-date-calculator.spec.ts) cover those fixtures, the browser's local date, reset, large-text reflow, keyboard scrolling, and offline recalculation.

## Target Heart Rate Calculator migration

Target Heart Rate Calculator uses shared numeric input and result panels. It recalculates as the age changes and keeps the maximum, both zone ranges, and their percentages together in one live region. The visual scale staggers the 85% label on narrow screens. The examples table has a named keyboard-scrollable region.

| Case | Calculator baseline |
| --- | --- |
| Shared rounded boundary | Age 55 displays a maximum of 165 bpm, with 83–116 bpm and 116–140 bpm as the two ranges. |
| Upper endpoint rounding | Age 70 displays 105–128 bpm for the second range. |
| Minimum and maximum inputs | Age 18 displays a maximum of 202 bpm, and age 120 displays 100 bpm. |
| Invalid input and reset | Under-range, over-range, fractional, and exponential input shows the existing validation message. Reset or reload returns to the empty state. |

The [production browser tests](../../tests/app/target-heart-rate-calculator.spec.ts) cover these fixtures, accessible validation, large-text reflow, scale labels, keyboard table scrolling, and offline recalculation.

## Sleep Calculator migration

Sleep Calculator uses the shared tool page, native time field, and calculator workspace. Switching modes keeps the same clock time and delay. The suggested time updates in a live output, and the comparison panel lists the original three- to six-cycle options and exposes the suggested option.

| Case | Calculator baseline |
| --- | --- |
| Default wake-up target | At 07:00 with a 15-minute delay, the four bedtimes are 02:15, 00:45, 23:15, and 21:45. The five-cycle result is suggested. |
| Midnight rollover | A bedtime of 23:30 with a 15-minute delay gives a suggested wake time of 07:15. |
| Delay entry | A positive fractional delay is rounded down. A blank or negative delay uses zero. |
| Empty target | Clearing the clock field uses midnight for the calculation and displays a placeholder in the target summary. |

The [production browser tests](../../tests/app/sleep-time-calculator.spec.ts) cover these fixtures, mode selection, accessible results, large-text reflow, keyboard table scrolling, and offline calculation.

## YAML JSON Converter migration

YAML JSON Converter uses the shared code editor workspace with editable source and read-only result fields. Switching direction uses the current result as the next source. Users can choose JSON indentation, sort keys in either direction, and open either editor in focus mode. Parser errors are associated with the source field and export feedback reports successful or failed attempts.

| Case | Converter baseline |
| --- | --- |
| YAML to JSON | Nested mappings, arrays, booleans, and non-ASCII text convert in each of the four indentation modes. |
| Key sorting and direction change | Sorting applies to nested objects. Switching direction transfers the converted text and keeps formatting settings. |
| Invalid or empty source | Invalid input clears the result and displays the parser message. Switching direction from invalid input starts with an empty source. |
| Export | Copy transfers the exact result. Downloads retain UTF-8 content and use `converted.json` or `converted.yaml` according to the active direction. |

The [production browser tests](../../tests/app/yaml-json-converter.spec.ts) cover these fixtures, export retry, keyboard focus mode, large-text reflow, comparison table scrolling, and offline conversion.

## HTML CSS JS Minifier migration

The minifier uses the shared tool page and code editors. It still runs on demand from the Minify button or Ctrl or Command + Enter in the source editor, including focus mode. Source changes clear the previous result and prevent a pending run from publishing outdated output. The workspace keeps byte savings and parser messages visible and reports whether copying or downloading succeeded.

| Case | Minifier baseline |
| --- | --- |
| HTML | A paragraph sample retains the original text while removing redundant whitespace and a comment. |
| CSS | The sample shortens a six-digit color and removes the unit from a zero value. |
| JavaScript | The sample keeps its function name and shortens the parameter using the existing Terser settings. |
| Invalid or empty source | The result stays empty and the workspace shows the existing input message. |
| Export | Copy transfers the exact result. Downloads preserve UTF-8 content and the `minified.html`, `minified.css`, and `minified.js` filenames. |

The [production browser tests](../../tests/app/html-css-js-minifier.spec.ts) cover these fixtures, keyboard execution, editor focus, export retry, delayed runs, large-text reflow, and offline HTML minification.

## CSV to JSON Converter migration

CSV to JSON Converter uses the shared code editor for live, one-way conversion of comma-delimited CSV. Objects, Rows, and Minify retain their existing behavior. Rows hides the header option, Load Sample restores the default settings, and the result is read-only. Export failures leave the generated JSON available for retry.

| Case | Converter baseline |
| --- | --- |
| Quoted fields | Quoted commas, line breaks, and doubled quotes are retained in the output text. The trim control applies to the decoded field values. |
| Objects with headers | Missing cells become empty strings. Duplicate headers and rows wider than the header display an error and clear the result. |
| Rows and Minify | Rows retains all cells, including duplicate header cells and extra fields. Minify uses the header setting and emits compact JSON. |
| Export | Copy transfers the exact result. The UTF-8 download uses the filename `data.json`. |

The [production browser tests](../../tests/app/csv-to-json.spec.ts) cover these fixtures, export retry, focus mode, keyboard table scrolling, large-text reflow, and offline conversion.

## URL Encoder / Decoder migration

URL Encoder / Decoder uses the shared code editor workspace. The selected mode transforms the source as it changes, and the read-only result supports focus mode. A named scroll region lists query pairs from the source, including repeated names and identical pairs.

| Case | Transform baseline |
| --- | --- |
| Full URL and component encoding | Full URL encoding preserves URL separators. Component encoding encodes those separators when they occur in the input value. |
| URL decoding | Decodes percent-encoded Unicode and spaces while retaining encoded reserved characters under the existing full-URL decoding behavior. |
| Base64 | Encodes and decodes Unicode text and trims surrounding whitespace on decode. |
| Query preview | Retains order and repeated names, decodes query values, and excludes the fragment. |
| Invalid input and copy | The result clears on invalid input, with the error associated with the source. Copy reports failure and leaves the result available for retry. |

The [production browser tests](../../tests/app/url-encoder-decoder.spec.ts) cover these fixtures, focus mode, keyboard scrolling, large-text reflow, and offline transformation.

## Base64 Encoder / Decoder migration

Base64 Encoder / Decoder uses the shared code editors and file picker. It still encodes UTF-8 text as entered, accepts plain Base64 and data URLs for decoding, and uses Swap to move the current result into the other mode. Uploads retain the file MIME type for data URLs and the original filename for decoded downloads. Edits or newer uploads take precedence over pending file reads.

| Case | Converter baseline |
| --- | --- |
| Text | Unicode, spaces, and line breaks survive a round trip. Surrounding and embedded whitespace in the encoded input is ignored on decode. |
| Uploaded bytes | The plain result contains one Base64 encoding of the file. Data URL output adds the file MIME type. |
| Decoded export | The download contains the original bytes, including non-UTF-8 bytes. |
| Errors and retry | The editor describes invalid Base64. File read errors are associated with the picker, and failed copies and downloads can be retried. |

The [production browser tests](../../tests/app/base64-encoder-decoder.spec.ts) cover these workflows, large-text reflow, read-only focus mode, clipboard retry, and offline conversion.

## JWT Decoder migration

JWT Decoder uses shared workspace panels and code editors for the token and the decoded header and payload. The claim summary displays signature presence, selected claim values, and local dates. Timing labels refresh periodically and when the window receives focus. Header and payload copy actions transfer their formatted JSON independently.

| Case | Decoder behavior |
| --- | --- |
| Compact input | Trims the source, reads three segments, and displays decoded JSON objects and signature presence. |
| Timing | Preserves expired, not active, not expired, and no expiry labels. An out-of-range date displays a placeholder. |
| Invalid sections | Wrong part counts, malformed Base64URL or JSON, and non-object sections produce source feedback and clear the JSON outputs. |
| Clipboard | A denied clipboard write leaves the decoded JSON available and can be retried. |

The [production browser tests](../../tests/app/jwt-decoder.spec.ts) use synthetic fixtures and cover timing, invalid input, long claims, focus mode, large-text reflow, and offline decoding.

## JSON to TypeScript migration

JSON to TypeScript uses the shared code editor workspace for live inference. The native declaration selector, root name field, and readonly checkbox retain their behavior. Clear keeps these settings, and Load Sample restores their defaults. Generated TypeScript is read-only and can be opened in focus mode.

The [production browser tests](../../tests/app/json-to-typescript.spec.ts) check exact output for nested and mixed values, root name sanitization, readonly fields, invalid JSON, clipboard retry, keyboard table scrolling, and offline generation.

## Converter pilot

Unit Converter recalculates locally as its single value and two unit selectors change. The initial pair is 1 meter to feet. Choosing a family selects its first two units and retains the entered value. Swap reverses the pair and retains the value. Reload restores the initial state.

| Case | Baseline |
| --- | --- |
| Length and swap | 1 meter gives 3.2808399 feet. Swapping gives 0.3048 meters from 1 foot. The same unit on both sides retains the value. |
| Other linear families | At 12.5, the default pairs for Weight, Volume, Area, and Speed display 0.0125, 0.0125, 1.250000e-5, and 45 respectively. |
| Temperature | -40 Celsius gives -40 Fahrenheit. 0 Celsius gives 32 Fahrenheit or 273.15 Kelvin. The comparison shows all three units. |
| Empty input | The result asks for a number and the comparison rows clear. |

[ConverterWorkspace and ConverterUnitFields](../../src/components/tools/converter.tsx) compose a conversion result, native unit selectors, an explicit swap action, and a comparison list. The tool supplies the unit options, state, conversion math, and formatted values. The comparison highlights and names the selected target. The result heading and base badge now show the current family and base unit. The pilot uses the light MDS palette.

The [production browser tests](../../tests/app/unit-converter.spec.ts) cover the baseline and the migrated workspace. Run them using the application test configuration above.

## Time Zone Converter migration

Time Zone Converter uses the shared page template and converter result. Its native date and time field and searchable zone pickers remain route-owned. The browser's supported time zone initializes From, and the tool initializes To to UTC or to Kolkata when From is UTC. Kolkata remains available when the browser lists the older Calcutta identifier. Swap preserves the instant and rewrites the source wall time in the new source zone.

| Case | Baseline |
| --- | --- |
| Midnight rollover | July 15, 2024 at 23:45 UTC gives July 16 at 05:15 in Kolkata. Swap sets that Kolkata wall time as the source and displays the reverse offset difference. |
| Seasonal offsets | New York is UTC−04:00 for the July fixture and UTC−05:00 for the January fixture. January 15 at 12:00 UTC gives 07:00 in New York. |
| Input recovery | Clearing the source time prompts for a valid time. Use Current Time restores the time in the selected source zone. |

The [production browser tests](../../tests/app/timezone-converter.spec.ts) exercise time conversion, keyboard search and dismissal, the live result, the selected city, responsive layout, and operation from the service-worker cache.

## File-processing pilot

PDF Page Organizer opens one local PDF. It preserves an open document and its edits if a replacement fails. Opening a valid replacement starts a new page list, and removing the source clears the workspace.

| Case | Baseline |
| --- | --- |
| File validation | Non-PDF files and unreadable PDFs have separate messages. A valid PDF can be opened after either error. |
| Page previews | A local PDF.js preview represents each original page. The organizer keeps page numbers and editing controls available if preview rendering fails. |
| Editing | Drag and arrow controls reorder pages. Rotation buttons adjust the original orientation in quarter turns. Removal keeps at least one page. Reset restores the source order, rotations, and removed pages. |
| Export | The browser downloads a new PDF with the displayed order and rotations. The source file stays intact, and a failed download leaves edits available for retry. |

[FileProcessingWorkspace](../../src/components/tools/file-processing.tsx) composes native file selection and drop, a selected-file list, and pending and error feedback. The route owns validation, preview lifetime, editing, and download creation. Its gallery uses the shared result and action controls. Focus returns to the page list after removing a page and to the picker after removing the source. The pilot uses the light MDS palette.

The [production browser tests](../../tests/app/pdf-page-organizer.spec.ts) create a PDF fixture in memory, exercise pointer and keyboard controls, and inspect the downloaded pages and rotation. Run them with the application test configuration above.

## Text-processing pilot

Case Converter starts with a sample in Title Case. It converts as either the source or case style changes, and the result stays read-only. Clear and Load Sample keep the selected style. Reload restores the original sample and Title Case.

| Case | Baseline |
| --- | --- |
| Transforms | Sentence, lowercase, uppercase, title, camel, Pascal, snake, kebab, and constant case run locally. |
| Accented text and counts | Uppercase maps `Café Æon Straße` to `CAFÉ ÆON STRASSE`. Title Case yields `Caf On Stra E` because word-based styles and the word counter retain ASCII tokenization. The counter also splits camel-case boundaries. |
| Focus mode | The source stays editable in focus mode and the result stays read-only. Closing the editor retains the current values. |
| Copy and empty input | Copy writes the displayed result. Clear blanks both editors. An empty copy shows guidance to add text. |

[TextProcessingWorkspace](../../src/components/tools/text-processing.tsx) composes an editable source, read-only output, counts, mode actions, and status feedback. The expanded editors reuse the native dialog and return focus to their triggers. Case Converter owns its text, selected mode, transformations, and counts. Copy feedback follows the clipboard result, including denied writes. The pilot uses the light MDS palette.

The [production browser tests](../../tests/app/case-converter.spec.ts) exercise the baseline, native modal focus, responsive layout, and clipboard failure and retry.

## Word / Character Counter migration

Word / Character Counter uses the shared page template, text editor, and statistic tiles. Its focus dialog edits the same text as the main editor. Counts update as text or the whitespace checkbox changes, and the keyword table identifies each row and its count and share. Copy Stats writes the existing five-line summary and reports the clipboard outcome.

| Case | Baseline |
| --- | --- |
| Mixed case, punctuation, and emoji | The Alpha and Beta fixture gives five words, 29 UTF-16 code units, 23 after whitespace removal, two sentences, two paragraphs, and three lines. Alpha and Beta tie at 40.0% and are sorted alphabetically. |
| Accented text | Café and naïve use the existing ASCII word matching. The fixture with those two words and a waving emoji gives three word tokens and 13 UTF-16 code units. |
| Defaults and recovery | Clear empties the editor and keeps the whitespace setting. Load Sample restores the bundled text and resets the checkbox. Reading time stays at one minute for empty input and rounds 201 words to two minutes. |

The [production browser tests](../../tests/app/word-character-counter.spec.ts) cover counting and copied text, clipboard denial and retry, focus return, long-word wrapping, and offline analysis.

## Markdown Previewer migration

Markdown Previewer uses the shared page template, text editors, statistics, and workspace panels. Its tabs switch between the rendered document and read-only generated HTML. Both editors support native focus mode, and the Copy menu preserves the two output formats.

| Case | Baseline |
| --- | --- |
| Render and copy | The release-notes fixture renders a heading and strong text, escapes raw HTML, and copies the exact Markdown or generated HTML. |
| Remote images | Preview starts with a placeholder. Load remote images permits the image request with no referrer. Any source edit resets the preview to placeholders. Generated HTML keeps its image markup throughout. |
| Defaults and recovery | Clear empties the source and displays the preview placeholder. Load Sample restores the bundled notes. A denied clipboard write leaves the result available for retry. |

The [production browser tests](../../tests/app/markdown-previewer.spec.ts) cover the baseline, image request interception, keyboard focus and navigation, narrow-layout reflow, and offline preview.

## HTML to Markdown migration

HTML to Markdown uses the shared tool page and text-processing workspace. Both editors support native focus mode and the Markdown output stays read-only. The converter starts in the browser after the prerendered page hydrates. Clear and Load Sample retain their existing behavior, and Copy Markdown reports the clipboard outcome.

| Case | Baseline |
| --- | --- |
| Mixed HTML | The release-notes fixture preserves heading levels, emphasis, relative links, quotes, and ordered list numbering. The table escapes a literal pipe and pads a short row. Existing leading spaces between source blocks carry through to the copied Markdown. |
| Fenced code | Entity decoding and indentation in a code block carry through to its fenced Markdown. |
| Defaults and recovery | The initial sample produces Markdown after hydration. Clear empties both fields and copying an empty result prompts for HTML. Load Sample restores both the input and the converted output. |

The [production browser tests](../../tests/app/html-to-markdown.spec.ts) cover the baseline, clipboard denial and retry, focus return, responsive layout, and offline conversion.

## Typing Speed Test migration

Typing Speed Test uses the shared tool page, workspace, controls, metrics, and progress bar. The passage is available as the input's accessible description. Incorrect characters retain a visual underline in forced colors, and the passage badge shows the current correct-character count.

| Case | Baseline |
| --- | --- |
| Defaults and countdown | The test starts at 60 seconds and begins when the user types. The duration controls offer 30, 60, and 120 seconds. The input disables at zero. |
| Scoring and copy | Typing Smaxl against the first passage counts four correct characters, one mistake, and 80% accuracy. The 30-second run begins at 48 WPM and ends at 2 WPM. Copy Results writes the exact five-line summary. |
| Passage and reset | Completing a passage ends the test and reaches 100% progress. Restart and New Text clear the input, keep the selected duration, and return focus to the typing field. New Text cycles through the existing four passages. |

The [production browser tests](../../tests/app/typing-speed-test.spec.ts) cover timed results, passage completion, keyboard focus, clipboard retry, responsive layout, and scoring offline.

## Generator pilot

QR Code Generator starts with the site URL. Choosing a preset replaces the content, and editing content or appearance regenerates the preview immediately. Reload restores the original URL and appearance settings.

| Case | Baseline |
| --- | --- |
| Content | URL, text, email, phone, and Wi-Fi presets produce editable payloads. |
| Limits | A 232-byte UTF-8 payload is accepted. Empty content or a payload over 232 bytes clears the preview and source and shows guidance. |
| Appearance | Quiet zone clamps to 0–10 modules and module size to 4–24 pixels using integer values. The foreground and background inputs change the SVG colors. |
| Output | The SVG preview and read-only source represent the same QR code. Copy writes the source and download saves it as `qr-code.svg`. An independent decoder reads the downloaded image. |

[GeneratorWorkspace](../../src/components/tools/generator.tsx) composes settings, preview, result actions, optional source details, and feedback. QR encoding, input constraints, and SVG serialization stay with the tool. The preview scales to the available width. The source and download retain the generated dimensions. Copy and download report failures beside their actions. The pilot uses the light MDS palette.

The [production browser tests](../../tests/app/qr-code-generator.spec.ts) exercise the baseline, decode the downloaded SVG, and verify responsive preview bounds and retry behavior.

## Lorem Ipsum Generator migration

Lorem Ipsum Generator uses the shared tool page and generator workspace with a read-only editor. The default is four paragraphs of Classic lorem. Presets, quantity, vocabulary, and the opening-phrase checkbox update the output locally. Copy Text and Download use the current text. The random sample initializes after hydration.

| Case | Baseline |
| --- | --- |
| Modes and quantities | Four paragraphs contain 3, 4, 5, and 3 sentences. Sentences have 8–15 words. Quantities clamp to 1–50 for paragraphs or sentences and 1–500 for words. A fractional quantity rounds down. |
| Vocabulary and presets | The 50 Words preset switches to Classic lorem and selects 50 words. A quantity of 4.9 produces four words. The Product UI preset produces three paragraphs and keeps the opening-phrase checkbox setting. |
| Exports | Copy Text writes the current text exactly. Download starts a UTF-8 plain-text file named `lorem-ipsum.txt` with the same content. |

The [production browser tests](../../tests/app/lorem-ipsum-generator.spec.ts) cover the baseline, hydration, export failure and retry, read-only focus mode, responsive layout, and offline generation.

## Barcode Generator migration

Barcode Generator uses the shared page template, generator workspace, and read-only SVG editor. The preview scales with the available space and the SVG retains its generated size in the clipboard and download. The input exposes errors for empty or unsupported values.

| Case | Baseline |
| --- | --- |
| Presets and encoding | Product, URL, Asset, and Ticket load the existing values. The default product SVG is 322 × 186. The single-character A fixture matches the original serialized SVG byte for byte. |
| Appearance | Bar width, height, quiet zone, foreground, background, and the readable-label checkbox keep their existing behavior. The clamped fixture with its label hidden renders a 292 × 76 SVG. |
| Error and export | Non-ASCII and blank values clear the preview and SVG. Valid input restores both. Copy SVG and Download SVG use the exact displayed markup, and the download is named `barcode.svg`. |

The [production browser tests](../../tests/app/barcode-generator.spec.ts) cover the baseline, input errors, narrow preview scaling, copy and download failure recovery, and generation offline.

## Gradient Generator migration

Gradient Generator uses the shared tool page, canvas, controls, and read-only CSS output. The browser renders the generated gradient locally. Copy CSS writes the full background declaration and reports the clipboard outcome.

| Case | Baseline |
| --- | --- |
| Modes and direction | Starts at a 135-degree linear gradient with stops at 0%, 52%, and 100%. Radial output stays centered. Conic output uses the selected rotation. Changing mode keeps the stops. |
| Palettes and stop editing | Ember sets three colors at 0%, 50%, and 100%. Add Stop inserts white at 25%, halfway through the first widest gap. Editing position updates CSS in sorted order. The tool allows two through six stops. |
| Randomize and copy | Randomize changes stop colors and direction while keeping positions. The browser test fixes randomness and checks the exact copied declaration. |

The [production browser tests](../../tests/app/gradient-generator.spec.ts) cover the baseline, keyboard stop editing, responsive layout, clipboard denial and retry, and offline generation.

## UUID Generator migration

UUID Generator uses the shared tool page and generator workspace with a read-only text editor. Browser Web Crypto generates the initial ten UUIDs after hydration and creates a new batch when Generate UUIDs is activated.

| Case | Baseline |
| --- | --- |
| Quantity | The initial quantity is 10. Editing quantity keeps the current batch until generation. A quantity of 3.9 generates three IDs, a blank quantity generates one, and 501 clamps to 500. |
| Formatting | Uppercase and Remove hyphens update the displayed IDs without replacing them. Switching both options off restores the original lowercase hyphenated values. |
| Exports | Copy and Download use the current newline-separated output with no trailing newline. The download is a UTF-8 text file named `uuids.txt`. |

The [production browser tests](../../tests/app/uuid-generator.spec.ts) cover the baseline, first-load browser generation, format parity, read-only focus mode, export failure recovery, and generation offline.

## Password Generator migration

Password Generator uses the shared tool page and generator workspace. Its read-only field associates the generated value with the existing strength estimate. The live status reports actions without reading the generated value automatically. The six-entry history stays in memory for the current page session.

| Case | Baseline |
| --- | --- |
| Password mode | Starts at 18 characters. The 16-character preset includes each enabled character class and excludes the configured ambiguous characters. Disabling every character set reports an error and preserves the last result. |
| Passphrase mode | The four-word preset uses hyphens and a two-digit suffix. A word count below three clamps to three. A custom separator is used between the words and before the suffix. |
| PIN and history | The PIN preset generates six digits. Regenerate uses the regular slider minimum of eight. History keeps the six most recent distinct values. Clear History leaves the current output available and reload clears the workspace. |

The [production browser tests](../../tests/app/password-generator.spec.ts) cover these baselines, clipboard denial and retry, long-value reflow, the strength description, and offline generation.

## Hash Generator migration

Hash Generator uses the shared tool page, editor, file picker, and workspace panels. Generate computes all five digests for the current text. The algorithm buttons control visibility, and selecting a digest copies it. Selecting a file loads and hashes its decoded text.

| Case | Baseline |
| --- | --- |
| Defaults and visibility | The sample starts with SHA-256 and SHA-512 visible. MD5 for the sample is available when its algorithm is selected. Generating computes all five digests even when some are hidden. |
| Text and files | UTF-8 text retains whitespace for hashing. The file fixture removes the leading UTF-8 BOM, preserves CRLF for hashing, and uses the replacement character for the invalid byte. |
| Clear, sample, and copy | Clear empties the source and results. Load Sample restores and hashes the sample. Copy writes exact lowercase hexadecimal for the selected result. |

The [production browser tests](../../tests/app/hash-generator.spec.ts) compare all five algorithms against independent expected digests and exercise clipboard retry, clearing during hashing, digest failure recovery, keyboard access, and offline hashing.

## XML Sitemap Generator migration

XML Sitemap Generator uses the shared tool page, generator workspace, and text editors. Output updates as URLs and metadata change. The browser supplies the default UTC date after hydration, including on a cached page.

| Case | Baseline |
| --- | --- |
| URL handling | A base without a scheme receives HTTPS and trailing slashes are trimmed. Relative paths resolve against the base, duplicates collapse, and absolute URLs retain their values. Without a base, only absolute URLs are included. |
| Metadata | The defaults are weekly frequency, 0.8 priority, and Last modified enabled. Priority is clamped to 0–1 and formatted with one decimal place. Disabling Last modified omits the date and disables the field. |
| Exports | The copied text and UTF-8 file named `sitemap.xml` contain the exact displayed XML. Empty URL lists retain the XML wrapper and prompt for entries when an export action is used. |

The [production browser tests](../../tests/app/xml-sitemap-generator.spec.ts) cover exact XML and downloaded bytes, browser-date initialization, read-only focus mode, export retry, responsive layout, and offline generation.

## Robots.txt Generator migration

Robots.txt Generator uses the shared tool page, generator workspace, and read-only editor. Rules update as the source fields change. The directive badge and summary reflect the displayed output.

| Case | Baseline |
| --- | --- |
| Presets and sample | Public, Block All, Private, and Load Sample update the user agent and path rules while retaining the optional sitemap, host, and crawl delay fields. Clear resets the workspace to `User-agent: *`. |
| Directive formatting | Paths are trimmed and deduplicated after normalization, and wildcard rules are retained. Nonnegative numeric crawl delay is normalized and negative delay is omitted. |
| Exports | Copy and Download use the exact current text, including the blank line before Sitemap. The download is a UTF-8 text file named `robots.txt`. |

The [production browser tests](../../tests/app/robots-txt-generator.spec.ts) cover the baseline, export failure recovery, read-only focus mode, keyboard table scrolling, and offline generation.

## Meta Tag Generator migration

Meta Tag Generator builds on the earlier fields and clipboard pilot. The shared page template contains the workspace, related tools, instructions, and FAQ. The search and social previews update from the current fields, and generated markup is available in a read-only editor.

| Case | Baseline |
| --- | --- |
| Settings and previews | The sample starts with Large image selected. Changing the title updates both previews. The social preview uses the entered image URL, and the sample loader restores all defaults. |
| Generated markup | The fixture uses the Summary card and noindex, nofollow. All 14 output lines match the original order, escaping, and values. Clear retains the three default tags for robots, Open Graph type, and Twitter card. |
| Clipboard | Copy tags uses the exact displayed markup. Clipboard denial reports a failure and keeps the markup available for retry. |

The [production browser tests](../../tests/app/meta-tag-generator.spec.ts) cover the baseline, long preview values, read-only focus mode, keyboard table scrolling, and offline tag generation.

## Cron Expression Builder migration

Cron Expression Builder uses the shared page template, schedule controls, and result panel. Its numeric fields clamp when generating expressions, and custom-expression errors are associated with the input. Upcoming runs use the browser's clock, locale, and time zone after hydration.

| Case | Baseline |
| --- | --- |
| Presets and limits | Starts at `30 9 * * *`. Every Minute generates `* * * * *`. A minute above 59 clamps to 59, and a monthly day below one clamps to one. |
| Custom expressions | A valid list, range, or step expression can be copied while the simple run preview remains unavailable. A field outside its range shows the existing error and prevents copying. |
| Copy | Valid custom expressions are trimmed before copying. The shared clipboard action reports the result and supports retry. |

The [production browser tests](../../tests/app/cron-expression-builder.spec.ts) cover both time zones, exact expressions, keyboard validation, clipboard retry, reflow, and offline previews.

## Code-editor pilot

JSON Formatter opens a sample in two-space mode with sorting off. Edits update validation, results, and counts immediately. Clear and Load Sample preserve the current output settings. Reload restores the defaults.

| Case | Baseline |
| --- | --- |
| Formatting | Two spaces, four spaces, tabs, and minification serialize the parsed value using the selected spacing. |
| Key sorting | Sort object keys recurses into objects inside arrays. Array item order stays intact. |
| Validation | Empty input asks for JSON. Malformed JSON shows a parser error and clears the result. Valid scalars such as `null` are accepted. |
| Focus mode and copy | The source remains editable and the result remains read-only in focus mode. Copy writes the formatted output. |

[CodeEditorWorkspace](../../src/components/tools/code-editor.tsx) reuses the shared text editors, focus dialogs, and metrics. It styles both editors as code and associates parser errors with the input. JSON Formatter retains the parser, sort, serialization, and counting rules. Inline copy feedback reflects the clipboard outcome. The pilot uses the light MDS palette.

The [production browser tests](../../tests/app/json-formatter.spec.ts) exercise the baseline, validation relationships, keyboard focus, and clipboard failure and retry.

## Image-editor pilot

Image Resizer accepts multiple local images. Exact dimensions support fit, crop, and stretch. Percentage mode scales each source independently. The settings retain their existing aspect-ratio behavior, format options, quality rules, and scaling algorithms.

| Case | Baseline |
| --- | --- |
| Selection | Non-image files produce guidance. Selected images appear in a source gallery and can be removed or cleared before resizing. |
| Fit and crop | An 8×4 red fixture fitted into an 8×8 canvas leaves white padding. Cropping produces an 8×8 output with red extending to its corners. |
| Scale and export | A 50% scale yields 4×2 images. Individual downloads preserve format and dimensions. ZIP packages the batch under the selected archive name. |
| Comparison | Each result can open a side-by-side, slider, or peek view. Escape closes the comparison. |

[ImageEditorWorkspace and ImageEditorGallery](../../src/components/tools/image-editor.tsx) compose the settings and galleries. The pilot uses the shared file picker, numeric controls, progress indicator, and native comparison dialog. Canvas drawing, image encoding, URL cleanup, and ZIP packaging stay with the route. Cancel stops the batch between images and preserves completed output. The pilot uses the light MDS palette.

The [production browser tests](../../tests/app/image-resizer.spec.ts) generate source PNGs in memory, inspect exported pixel data and ZIP entries, and verify cancellation and comparison focus.

## Comparison pilot

Text Diff Checker compares lines at matching positions as either input changes. The whitespace option collapses whitespace and trims lines for matching. The case option normalizes letter case. Both options preserve the original text in the output.

| Case | Baseline |
| --- | --- |
| Counts and rows | Corresponding lines are unchanged or changed. Extra lines on one side are added or removed. |
| Copy | The copied diff uses `- ` for removed text and `+ ` for added text. A changed line produces one of each. Unchanged lines are omitted. |
| Clear and sample | Clear empties the two inputs and keeps the comparison options. Load Sample restores the sample and turns both options off. |
| Focus mode | Both editors stay editable while expanded. Closing retains the edits. |

[ComparisonWorkspace and ComparisonTable](../../src/components/tools/comparison.tsx) compose the original and changed editors, comparison actions, and a native table. Rows name their change type in text, and long lines wrap inside each column. The scroll region accepts keyboard focus. Text Diff Checker retains its matching and patch generation and reports the clipboard result beside the output. The pilot uses the light MDS palette.

The [production browser tests](../../tests/app/text-diff-checker.spec.ts) cover matching, copied text, both focus modes, long-line reflow, keyboard scrolling, and clipboard retry.

## Lookup pilot

Regex Tester searches the supplied text as the pattern, flags, or text change. Matching runs synchronously in the browser. The selected flags appear beside the query, and the tester iterates globally even with the Global control off.

| Case | Baseline |
| --- | --- |
| Live results | The preview highlights matches. Details list matched values, zero-based UTF-16 indices, and numbered capture groups, including unmatched groups. |
| Flags | Global is selected at startup. Ignore case adds case-insensitive matches. Sticky stops when a match cannot start at the next position. |
| Empty and invalid queries | Blank inputs and valid patterns with no matches show an empty result. An invalid pattern shows the browser error and preserves both inputs. |
| Copy, clear, and sample | Copy joins the matched values with line breaks, including zero-length values. Clear empties both inputs and keeps the selected flags. Load Sample restores both sample inputs and Global alone. |

[LookupWorkspace](../../src/components/tools/lookup.tsx) composes a labeled query panel, optional query and result actions, and a results panel with a polite status. A ready result accepts a preview and details. An empty result provides guidance and can retain a preview. An invalid query can reference its error from the field. A remote lookup can show a loading status and mark results busy while leaving the query available. Each caller owns validation, result order, and handling of pending requests. The pilot uses the light MDS palette and updates immediately without a loading step.

The [production browser tests](../../tests/app/regex-tester.spec.ts) check before-and-after behavior, reflow, keyboard scrolling, validation, and clipboard retry. The migration also fixes a freeze after zero-length matches in Unicode mode by advancing past the full code point. Result indices still use UTF-16 positions.

## Scientific Calculator migration

Scientific Calculator uses the shared editor, settings, and result panels. Use Calculate or Ctrl or Command + Enter in the expression editor to evaluate and save a result. The angle mode, keypad, live preview, and six-entry history preserve the existing calculator behavior.

Calculation errors describe the expression field. Memory controls keep their existing behavior, and the history panel displays the current memory value.

The [production browser tests](../../tests/app/scientific-calculator.spec.ts) verify expression evaluation, angle modes, history and memory, validation, focus mode, and offline calculation.

## SVG Optimizer migration

SVG Optimizer uses shared editors for the source, optimized markup, and data URI. Plain source edits clear the output, and a late file read cannot replace a newer edit. Use Optimize or the editor shortcut to run the selected SVGO settings.

The preview renders a well-formed SVG in an image element. The download and copy actions use the exact optimized values, and the read-only editors preserve those values when an export fails.

The [production browser tests](../../tests/app/svg-optimizer.spec.ts) verify optimization options, exact output, error recovery, clipboard retry, focus mode, reflow, and offline rendering.

## Color Contrast Checker migration

Color Contrast Checker uses the shared settings and results. Each HEX field links to its validation feedback. Swap and reset retain their existing behavior, and a denied clipboard write exposes the CSS for manual copying.

The live preview uses the selected pair. The results table keeps text labels for pass and fail, the existing thresholds, and full-precision comparisons. The ratio displayed above the table is rounded to two decimal places.

The [production browser tests](../../tests/app/color-contrast-checker.spec.ts) verify rounding near a threshold, swap and reset, exact CSS, clipboard retry, validation, reflow, and offline calculation.

## Color Converter migration

Color Converter uses the shared settings and results for the color picker, HEX input, RGB and HSL channels, and presets. The conversion still accepts three- and six-digit HEX and emits RGBA and HSLA with alpha fixed at 1. The HEX field describes invalid input and the output list appears once the value is valid.

The preview chooses whichever of black or white has higher contrast on the swatch. Each output remains selectable, and its shared copy button reports the clipboard result in the output panel.

The [production browser tests](../../tests/app/color-converter.spec.ts) verify channel edits, exact output strings, clipboard retry, validation, reflow, and offline conversion.

## PDF to Images migration

PDF to Images uses the shared single-file picker, render settings, and full-width previews. The range retains the existing clamp to available pages, and both fields describe a reversed range. Format, scale, and JPEG quality apply when users render again.

PDF.js renders pages at the chosen scale and respects source rotation. The gallery offers individual and batch downloads with source-derived filenames. The tool closes PDF.js documents after reading or rendering and releases partial preview URLs after a failed render.

The [production browser tests](../../tests/app/pdf-to-images.spec.ts) verify PNG and JPEG filenames and dimensions, rotated pages, range validation, failure recovery, reflow, and offline rendering.

## PDF Compress migration

PDF Compress uses the shared single-file picker, source panel, and output summary. The picker describes unreadable files, and clearing the source returns focus to it.

Balanced keeps common document information while updating the producer and modification date. Smallest clears common metadata fields. Both modes save an optimized copy with compact object streams. The summary reports the actual output size and shows zero savings when that copy is as large as or larger than the source.

The [production browser tests](../../tests/app/pdf-compress.spec.ts) verify page dimensions, metadata in both modes, no-savings downloads, validation, reflow, and offline export.

## PDF Split migration

PDF Split uses a shared single-file picker and exposes page range and every-page modes together. A readable replacement resets the range to the full document and keeps the selected mode. The picker describes unreadable or empty files, and clearing the source returns keyboard focus to the picker.

Range inputs preserve the existing clamp to the available pages. A reversed range links feedback to both fields and returns focus to Start page when users try to download it. A valid range produces one PDF. Every-page mode requests one numbered PDF per page in source order.

The [production browser tests](../../tests/app/pdf-split.spec.ts) verify clamping, extracted page order and dimensions, individual download names, validation, reflow, and offline extraction.

## PDF Merge migration

PDF Merge uses the shared page, multi-file picker, settings, and ordered result list. New selections append to the list. The move controls announce the updated position, and removing the last file returns focus to the picker. Unavailable page counts remain visible so users can identify a possible source of a failed merge.

The merged PDF keeps the visible file order and the page order within each source. The same `merged.pdf` download remains available after a failed merge once the problematic file is removed.

The [production browser tests](../../tests/app/pdf-merge.spec.ts) cover append, reorder, removal, exported page order and dimensions, validation and retry, reflow, and offline merging.

## Batch Image Compressor migration

Batch Image Compressor uses the shared multi-file picker, settings, and results. Compression processes files sequentially. Failed files keep inline feedback while the ready files remain available to download. Adjusting quality clears prior results so the next batch starts from the source files.

Still images keep their dimensions and alpha where supported. A result keeps its original bytes when re-encoding yields no savings or the source is animated. ZIP export includes the ready files and adds suffixes to duplicate names.

The [production browser tests](../../tests/app/batch-image-compressor.spec.ts) cover a mixed batch, original-byte retention, progress, dimension and alpha checks, keyboard focus, reflow, and offline ZIP export.

## Image Converter migration

Image Converter uses the shared page template with separate settings, selected images, and converted images. The same batch controls support quality, max width, WebP compression mode, transparency, and matte color. Result cards retain individual downloads, and the ZIP archive adds numeric suffixes to duplicate names.

The shared comparison dialog keeps the split slider, side-by-side and peek views, batch navigation, and direct download. Escape closes it and returns focus to Compare. The related tools come from the registry in the existing order.

The [production browser tests](../../tests/app/image-converter.spec.ts) verify PNG transparency, JPEG matte color, output dimensions, ZIP names, comparison, reflow, and offline download.

## Image to ASCII Art migration

Image to ASCII Art uses the shared single-image picker and a gallery of built-in presets. Live Auto-Update keeps its debounce, and switching it off leaves Generate ASCII available for manual conversion. A failed upload keeps the last readable image. Clearing or replacing the source clears the old output and prevents pending conversions from restoring it.

The canvas terminal retains its themes, zoom, font, and effects. The shared fullscreen dialog restores focus to its opener, and the preview viewport scrolls via keyboard. Raw text preserves line breaks and leading spaces. The export panel keeps TXT, HTML, ANSI, PNG, and SVG downloads and copy actions for text, HTML, ANSI, and Markdown.

The [production browser tests](../../tests/app/image-to-ascii-art.spec.ts) cover conversion and exports, unreadable files, live updates, worker cancellation, keyboard use, clipboard retry, reflow, and offline conversion.

## Image to Favicon migration

Image to Favicon uses the shared single-image picker, settings, and result panels. Loading an unreadable file leaves the last valid image available. Clearing the source or editing render settings discards any pending render.

The source preview, context mockups, and pixel inspector update before generation. The inspector accepts either pointer movement or arrow keys on the focused canvas. Generated files and integration code appear in separate result panels, and the manifest and snippets stay selectable if a clipboard write fails.

The [production browser tests](../../tests/app/image-to-favicon.spec.ts) cover PNG dimensions, ICO directory entries, ZIP contents, file recovery, cancellation, clipboard retry, reflow, and offline generation.

## Multi-step pilot

Image to PDF accepts multiple local images and uses the visible order for output. It produces a merged PDF or a ZIP with one PDF per image. Users can change settings and revisit the gallery before preview or download.

| Case | Baseline |
| --- | --- |
| Selection and order | Add images in batches. Move, drag, sort, reverse, rotate, duplicate, or remove images before converting. |
| Settings | Page size, orientation, margins, color, background, compression, numbering, and watermark settings carry into preview and download. Lossless output disables the quality slider. |
| Merged PDF | Fit to Image with no margin uses the rotated image dimensions. The download follows the visible order and uses the chosen filename. |
| Separate PDFs | Preview navigates individual PDFs. The ZIP preserves each image's output, and repeated filenames get numeric suffixes. |
| Clear and recovery | Clear removes the images and keeps the PDF settings. A conversion failure leaves the draft available for correction and retry. |

[MultiStepWorkspace](../../src/components/tools/multi-step.tsx) presents an ordered list of labeled sections. Each step supplies its own controls, availability, validation, and progress. Image to PDF uses three stages on one page. Preview is optional, and the export stage supports downloading directly. During conversion the image and settings controls are disabled so the visible setup continues to match the export in progress. The shared dialog restores focus to Preview when dismissed. The pilot uses the light MDS palette.

The [production browser tests](../../tests/app/image-to-pdf.spec.ts) verify page order and dimensions in exported PDFs, ZIP contents, recovery, reflow, and keyboard access. The route retains its existing image processing, PDF generation, and ZIP packaging.
