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

## Adoption order

Phase 3 establishes layout primitives. Phase 4 starts with actions and fields, then cards, badges, separators and selection controls, followed by overlays, and finally feedback. Phase 5 documents actual variants. Phases 7 and 8 adopt discovery, tool, and file composites. Split each Phase 4 group into its approved batch and check existing consumers before replacing shared behavior. [Migration plan](MIGRATION_PLAN.md).
