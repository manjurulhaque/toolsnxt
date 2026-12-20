# Component specification

These contracts guide migration from the existing shared React components. Keep contracts small and widen them when a tool demonstrates the need.

| Family | First contracts and adoption |
| --- | --- |
| Layout | Container uses a named maximum width and page gutter. Stack and Inline accept semantic gaps, with wrapping for inline actions. Grid supports responsive columns. Section owns grouping and optional heading association. PageShell coordinates page width and main content. |
| Actions | Button accepts explicit intent, size, and native button props. Default type is button. IconButton requires an accessible name. LinkButton keeps link semantics. CopyButton reports completion only after a successful clipboard write. DownloadButton and ResetButton express their actions in visible text where space permits. |
| Forms | Input, NumberInput, Textarea, Select, and Checkbox preserve native semantics and references. FormField joins label, description, and error IDs and marks invalid state when appropriate. Number inputs retain caller-supplied precision, units, range, and blank values. Add combobox, radio group, switch, slider, and specialized fields to approved batches with consumers. |
| Display | Card provides a styled container, with heading and action placement left to composition. Badge and result components carry text or an accessible name for status. Tables retain header and cell semantics. StatCard and ResultCard use tabular numerals for comparable values. |
| Feedback | Alert uses inline semantics appropriate to urgency. Toast handles transient feedback. Keep persistent errors beside the affected controls. Loading, empty, error, and progress components communicate state and recovery. Skeletons reserve space for eventual content. |
| Navigation | Breadcrumb labels its landmark and identifies the current page. SearchDialog preserves native modal focus behavior, keyboard navigation, and favorites. Tabs and other composite controls follow the interaction pattern appropriate to their function. |
| Overlays | Dialogs have an accessible name, intentional initial focus, Escape handling, and focus return. Modal overlays contain focus and block background interaction. Dropdowns and popovers declare their navigation and dismissal behavior. |
| Files | FilePicker provides a native file input, with drop support as an enhancement. FileList uses stable item identity. File validation and processing status are visible and announced when appropriate. Reordering offers buttons or another single-pointer alternative. File previews remain route-local until a common contract is proven. |
| Discovery and workspaces | ToolCard, CategoryCard, ToolGrid, and RelatedTools accept the presentation data they need. ToolHeader, ToolWorkspace, ToolSettings, ToolActions, and ToolResult compose through children or named slots. |
| Editors | Start with the existing textarea, focus mode, and code preview. Add rich code, PDF, or image editor components after verifying practical need and route-local loading. |

## API and states

Use PascalCase component names, kebab-case filenames, and explicit values such as `variant="primary"` and `size="medium"`. Prefer native element props and preserve `aria-*`, IDs, references, and event composition. Shared components should accept accessible state from the caller when they do not own the workflow.

For each applicable component, document default, hover, active, focus-visible, disabled, loading, invalid, and responsive states. Check keyboard and touch interaction, light and dark palettes, forced colors, and reduced motion. Show loading while guarding repeat submission when needed. Announce significant status transitions without announcing every keystroke or progress tick.

## Layout primitives

Import the six primitives from [layout-primitives.tsx](../../src/components/layout/layout-primitives.tsx). They render native markup without their own client state. The block primitives accept native element props so callers can supply IDs, accessibility relationships, and utility classes.

| Component | Contract |
| --- | --- |
| Container | Centers content at a named width. The default is `content`. Other choices are `shell`, `workspace`, `calculator`, `article`, and `dialog`. Gutters default to 16px on phones, 24px from 768px, and 32px from 1024px. Pass `gutters={false}` inside an already padded parent. |
| Stack | Arranges children vertically with `gap={4}` by default. Gap values use the numeric MDS spacing scale. |
| Inline | Arranges children horizontally with `gap={3}` and wrapping by default. Set `wrap={false}` when the contents fit at narrow widths. |
| Grid | Uses one column by default and accepts one to four `columns`, `tabletColumns`, and `desktopColumns`. Omitted breakpoints keep the preceding layout. |
| Section | Renders a semantic section with responsive block spacing. Use `aria-labelledby` to associate a named section with its visible heading. |
| PageShell | Places optional header and footer around the route's content and fills the viewport while accounting for standalone safe areas. Route modules supply their own `main` landmark and use Container when they need a content width. |

Apply `data-mds-theme` to an opted-in region for default body and responsive heading typography. Tailwind utilities can override these defaults. The application-wide keyboard ring and reduced-motion CSS apply during legacy migration as well.

## Core primitives, first batch

| Component | Contract |
| --- | --- |
| [Button and IconButton](../../src/components/ui/button.tsx) | Button uses a native button, defaults to `type="button"` and medium size, and supports primary, secondary, accent, and destructive variants. Small, medium, and large targets are 36, 44, and 48px at their minimum heights. Loading marks the action busy and disables repeated activation while keeping its name. IconButton requires an explicit accessible label and has a 44px default target. |
| [Input and Textarea](../../src/components/ui/field.tsx) | Both accept native attributes and refs. Textarea remains vertically resizable. Use native disabled and read-only states. Visible focus and invalid borders follow the scoped theme. |
| [FormLabel and FormField](../../src/components/ui/field.tsx) | FormLabel associates its `htmlFor` with the control. FormField renders a visible label and optional description and error. Spread its render callback attributes onto the native control or a compatible primitive. Existing description IDs can be supplied with `describedBy`. Keep urgent or asynchronous announcements with the workflow. |
| [Card, Badge, and Separator](../../src/components/ui/surface.tsx) | Card wraps content with a tokenized surface, border, radius, and spacing. Badge supports neutral, information, success, warning, and destructive tones with readable text. Separator uses a native horizontal rule and supports vertical orientation and decorative mode. |

Use these primitives inside an MDS theme scope. Meta Tag Generator uses the new cards, visible labels, inputs, textareas, status badge, separator, and actions. Its copy status consumes the actual result from the shared clipboard helper. Existing action, editor, and form adapters remain available for other tools while adoption proceeds.

## Core primitives, selection controls

| Component | Contract |
| --- | --- |
| [Checkbox and Switch](../../src/components/ui/selection-controls.tsx) | Supply a stable visible `label`. Both wrap native checkbox inputs and accept native checked, disabled, name, ref, and change props. Switch exposes the switch role and uses movement and color to communicate its state. |
| [RadioGroup](../../src/components/ui/selection-controls.tsx) | Provide a group `name`, visible `legend`, and option values and labels. Use `value` with `onValueChange` for controlled selection or `defaultValue` for a native initial selection. Individual options and the whole fieldset can be disabled. |
| [Select](../../src/components/ui/field.tsx) | Pass native option children and use FormField or FormLabel for labeling. Native selection, form values, and platform keyboard handling are preserved. |
| [Combobox](../../src/components/ui/combobox.tsx) | Use for searchable fixed choices. Pass a committed option value and an `onValueChange` callback. Typing filters options. Arrow keys explore them and Enter commits the highlighted option. Pointer selection also commits. Escape or blur restores the committed label. If `name` is supplied, form submission uses the committed option value. |
| [Slider](../../src/components/ui/selection-controls.tsx) | Pass native `min`, `max`, and `step`. Provide a stable label and use `aria-valuetext` when the displayed value uses a unit or a transformed scale. |

The first consumers are Meta Tag Generator for radio and select, JSON Formatter for checkbox, Image Converter for switch and slider, and Time Zone Converter for searchable selection. See the [WAI combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) and [WAI switch pattern](https://www.w3.org/WAI/ARIA/apg/patterns/switch/).

## Core primitives, overlays and navigation

| Component | Contract |
| --- | --- |
| [Accordion](../../src/components/ui/accordion.tsx) | Provide a concise summary and disclosure content. The native details element provides keyboard activation and can optionally share a native group name with neighboring disclosures. |
| [Tooltip](../../src/components/ui/tooltip.tsx) | Provide supplementary plain text. Use the ID passed to `renderTrigger` as the trigger's `aria-describedby`. Pointer hover and focus show the tooltip, and Escape dismisses it. Use a popover when the content contains interactive controls. |
| [Popover and DropdownMenu](../../src/components/ui/popup.tsx) | Popover presents non-modal content and focuses its panel. Add `data-popup-close` to explicit dismiss or apply actions. DropdownMenu presents commands. Enter, Space, or an arrow key opens it. Use arrow keys, Home, and End to navigate. Escape returns focus to the trigger and Tab exits the menu. Both use browser top-layer placement where available. |
| [Dialog](../../src/components/ui/dialog.tsx) | Mount when requested, provide an ID for the visible title and a visible close action, and unmount in `onClose`. The native modal manages background inertness. Provide a theme on the dialog or inherit an existing scope. Enable backdrop dismissal only where losing the dialog state is safe. |
| [Tabs](../../src/components/ui/tabs.tsx) | Provide a tablist label and stable tab IDs. Enabled tabs activate on focus, with directional keys, Home, and End. Panels keep their state while hidden. Use `panelTabStop={false}` when the panel starts with a focusable control. |

The keyboard-shortcut help and text-size settings exercise overlays in the header. Meta Tag Generator uses native disclosure for its FAQ. Markdown Previewer uses tabs for preview and source and a menu for copy commands. See the [WAI modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), [menu button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/), and [tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/).

## Core primitives, feedback

| Component | Contract |
| --- | --- |
| [Alert](../../src/components/ui/feedback.tsx) | Use for persistent inline feedback near the affected control or result. Tones support information, success, warning, and error. Use `announce="polite"` for a status update or `announce="assertive"` for an urgent error. Leave it unset if another live region reports the same change. |
| [Toast](../../src/components/toast.tsx) | Use the established `showToast(message, type)` API for transient results. One mounted status region handles information and success. A second handles errors. The visible stack holds up to three dismissible toasts without taking focus on arrival. Informational and success toasts expire after five seconds outside hover and focus. Error toasts have no expiry timer. Put recovery instructions that must remain available in an inline Alert. |
| [Progress](../../src/components/ui/feedback.tsx) | Supply an accessible name using `aria-label` or `aria-labelledby`. Pass `value` and `max` for determinate work. Omit `value` for indeterminate work. Announce meaningful stages separately from the changing progress value. |
| [Skeleton](../../src/components/ui/feedback.tsx) | Set dimensions that reserve space for the actual content. The static placeholder is decorative and hidden from assistive technology. Keep busy or loading text on the owning region when needed. |

Batch Image Compressor uses inline alerts and both progress modes. PDF Page Organizer keeps file and export errors inline and places a skeleton inside the existing square thumbnail frame. See [MDN's live region guidance](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions) and the [native progress element](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/progress).

## Shared tool and file components

| Component | Contract |
| --- | --- |
| [ToolHeader and ToolWorkspace](../../src/components/tools/workspace.tsx) | The header supplies the tool's page heading and optional descriptive text and actions. The workspace stacks settings before results on mobile and places them side by side on desktop when both are present. |
| [ToolSettings, ToolActions, ToolResult, and AdvancedSettings](../../src/components/tools/workspace.tsx) | Settings and results have named regions. Action rows wrap. Advanced settings use a native disclosure. Pass live feedback through the result's `status` slot so announcements remain outside the busy result body. |
| [CopyButton, DownloadButton, and ResetButton](../../src/components/tools/actions.tsx) | Copy uses the shared clipboard helper and guards repeated activation while keeping focus. Download accepts an already prepared Blob and filename and reports errors starting the browser download. Reset uses native form reset by default. Controlled forms reset their state in the form's `onReset` handler. |
| [LoadingState, EmptyState, ErrorState, and ProcessingIndicator](../../src/components/tools/states.tsx) | Supply task-specific text and recovery actions. Loading can reserve content dimensions with a skeleton. Processing uses native determinate or indeterminate progress. Change the processing label at meaningful stages. Error announcements can be disabled when another region already announces the failure. |
| [FilePicker and FileList](../../src/components/tools/files.tsx) | The picker supports native keyboard selection and drag-and-drop, with change callbacks returning ordered files. Single mode passes the first file on drop. The picker clears its native value after selection so the same file can be chosen again. Treat `accept` as a picker hint and validate types, sizes, and content in the tool. Keep the file list mounted for focus return after removal, and give each entry a stable ID even when filenames repeat. |

See the [Tool workspaces stories](../../.storybook/stories/tool-workspaces.stories.tsx) for interactive file selection, cancellation, reset, and result actions. Tool code owns processing, validation, state, and resource lifetime.

## Adoption order

Phase 3 establishes layout primitives. Phase 4 starts with actions and fields, then cards, badges, separators and selection controls, followed by overlays, and finally feedback. Phase 5 documents actual variants. Phase 7 adopts discovery composites. Phase 8 validates tool and file composites in isolation before Phase 9 begins tool-pattern migration. [Migration plan](MIGRATION_PLAN.md).
