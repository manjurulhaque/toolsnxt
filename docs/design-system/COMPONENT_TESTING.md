# Component documentation and testing

The internal Storybook uses the same React components and MDS styles as the application. All examples live under [`.storybook/stories`](../../.storybook/stories). The showcase uses system font stand-ins because it runs outside Next.js and its production Geist loader. Choose **light**, **dark**, or **system** from the Storybook toolbar.

## Run locally

```sh
npm ci
npm run storybook
```

Open `http://127.0.0.1:6006`. The server binds to loopback. The Accessibility panel runs checks on demand. `npm run build-storybook` creates `storybook-static/` for local review and testing. The showcase is outside the App Router and the public assets directory.

| Story group | What to inspect |
| --- | --- |
| Foundations | Color roles, typography, density, container widths, and responsive layouts |
| Actions and fields | Button variants, loading and disabled states, accessible icon names, validation, and native field semantics |
| Selection | Checkbox, switch, radio group, select, editable combobox, and slider behavior |
| Overlays and navigation | Accordion, tooltip, popover, dialog, dropdown menu, tabs, and focus return |
| Feedback | Alert tones, toast lifecycle, determinate and indeterminate progress, and placeholders |
| Tool workspaces | Workspace slots, keyboard file selection and drop, advanced settings, validation, cancellation, reset, clipboard outcomes, and file downloads |

## Run the checks

```sh
npx playwright install chromium --no-shell
npm run test:components
```

Playwright builds the static Storybook and starts a separate loopback server on port 6007. The suite runs axe checks in light and dark themes, verifies keyboard and feedback behavior, and compares screenshots of action and field variants at desktop and mobile widths. The Playwright version pins the Chromium revision. Failure screenshots, diffs, and traces are written to `test-results/`.

There are four checked-in Windows Chromium baselines under [`tests/component/__snapshots__`](../../tests/component/__snapshots__). Rendering can differ by operating system. Use `npm run test:components -- --grep-invert "@visual"` when running just interaction and accessibility checks on an OS without an approved baseline.

For app workflow checks, run `npm run build` followed by `npm run test:app`. The app suite uses the production server on port 6008. Pass a spec path or grep filter for an affected subset. When running the component and app suites concurrently, choose distinct Playwright output directories with `--output` so their reports and traces stay independent.

For an intentional visual change, run `npm run test:components -- --grep "@visual" --update-snapshots` in the baseline environment. Review each resulting image before committing it, then rerun the comparison without the update flag.

For component changes, add or update a story using real MDS primitives and document the affected state in Autodocs. Check keyboard order, focus indicators and return, 200% text zoom, high contrast, reduced motion, and screen-reader announcements where relevant. Automated checks complement that manual review. [Playwright visual comparisons](https://playwright.dev/docs/test-snapshots) · [Playwright accessibility testing](https://playwright.dev/docs/accessibility-testing)
