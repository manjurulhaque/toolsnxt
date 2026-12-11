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
| Lookup | No standalone lookup tool identified in Phase 0 | Establish a pilot when a route has a meaningful query, loading, results, and empty or error states. |
| Multi-step | Image to PDF as a candidate for staged actions | Validate file selection, ordering, settings, preview, and export. Preserve the existing workflow unless an explicit change is approved. |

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
