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
