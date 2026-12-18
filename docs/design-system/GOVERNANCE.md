# MDS governance and enforcement

Baseline `0bdab75` completes the approved Phase 17 cleanup. Phase 18 establishes contribution, review, and automated enforcement rules for MDS. These rules were approved under the [migration plan](MIGRATION_PLAN.md). The existing [UI development rules](UI_DEVELOPMENT_RULES.md), [architecture](DESIGN_SYSTEM.md), [token specification](DESIGN_TOKENS.md), and [accessibility checklist](ACCESSIBILITY.md) define the detailed design contracts.

## Contribution rules

For component changes, start with the established primitive or composite contract. Review its callers and preserve native control semantics, accessibility, supported states, and the smallest necessary client boundary. New shared components need a concrete consumer, a documented contract, and examples or tests for the applicable states. Use PascalCase component and type names, kebab-case files and CSS tokens, camelCase props and registry fields, and existing route slugs.

For token changes, name the semantic role, affected surfaces, states, and consumers. Reuse the primitive palette and spacing scales. Define applicable light and dark values in the existing theme layer, account for system preference and forced colors, and document the token and derived Tailwind mapping. Verify its intended text, focus, and control-boundary contrast pairings. Geometry and colors in generated images, documents, charts, and tools remain governed by their output contracts.

## Dependency boundaries and drift checks

The current 11 UI modules, one layout module, 16 tool-composite modules, and eight templates follow the dependency direction. UI and layout import React, icons, and their existing peers. Tool composites use primitives and shared browser helpers. Templates compose existing presentation modules and shared registry data. A tracked import scan found no reverse dependency in these layers.

- The existing flat ESLint configuration runs the [dependency boundary rule](../../scripts/mds-boundaries.mjs) to reject imports and re-exports from route features into UI, layout, tool composites, and templates. UI and layout also reject dependencies on tool composites and templates, and tool composites reject dependencies on templates. The rule resolves both the `@/` alias and relative specifiers, including literal dynamic imports. Existing peer modules and shared infrastructure are available according to the architecture contract.
- `npm run check:mds` runs the [drift checker](../../scripts/check-design-drift.mjs) against the [Phase 17 baseline](DRIFT_BASELINE.json), which records per-file counts of `--page-cream`, `--ink-900`, `--ink-800`, `--ink-700`, and `--accent-rust`. It scans the source tree, including new files before staging. Increases over the per-file baseline and uses of the removed `--accent-sand`, `--accent-gold`, `--color-background`, and `--color-foreground` tokens fail the check. Decreases are allowed during cleanup. A change to the baseline requires an explicitly documented reason in the approved work.
- The drift checker inspects static source strings and template literals in shared UI, layout, tool composite, and template modules for literal Tailwind palette colors and arbitrary literal color utilities. CSS `@apply` statements in these folders receive the same check. Use semantic MDS roles for new visual styles. Contextual review covers arbitrary spacing, typography, functional preview geometry, dynamically constructed classes, and visual results beyond the automated source patterns.

## Component review and acceptance

| Review area | Acceptance evidence |
| --- | --- |
| Scope and dependency direction | Identify the affected consumers, component contract, imports, and approved changes. Run the boundary and drift checks. |
| Visual and responsive | Compare light and dark themes, ordinary and enlarged text, and narrow layouts. Verify intentional scroll regions, long text, and target sizes. |
| Accessibility | Apply the [accessibility checklist](ACCESSIBILITY.md) to relevant states. Verify names, roles, values, instructions, keyboard order, visible focus, contrast, and state announcements. Include reduced motion, forced colors, and assistive technology checks as applicable. |
| Functionality and compatibility | Verify success, empty, invalid, loading, disabled, recovery, and cancellation states where present. Preserve route URLs, metadata, generated outputs, storage, and offline behavior. |
| Visual regression | Use the existing [Storybook and Playwright checks](COMPONENT_TESTING.md). Review screenshot differences in the pinned baseline environment before accepting updated snapshots. |
| Documentation and versioning | Update the applicable token or component contract, stories, evidence, and changelog. Record manual checks that remain outstanding. |

MDS tracks its own semantic release version in the design-system documentation. The first release is 1.0.0, accepted on 2026-12-18 under the [Phase 19 release decision](RELEASE_VALIDATION.md#release-decision). Record subsequent changes under Unreleased. Incompatible public contracts require a major version, compatible additions use a minor version, and compatible fixes use a patch version. The application package has its existing separate version. Update the release heading, changelog, implementation status, and affected specifications together when an approved release is validated.

## Local enforcement and agent guidance

No CI workflow is currently tracked. Use the installed tools and the following commands locally or in future CI. The `typecheck` script generates route types with `next typegen` before invoking TypeScript, supporting a fresh checkout. The [installed typegen guide](../../node_modules/next/dist/docs/app/api-reference/cli/next.md) describes route type generation.

```sh
npm ci
npm run lint
npm run check:mds
npm run typecheck
npm test
npm run build-storybook
npm run test:components
npm run build
npm run test:app
```

The app browser suite starts a production server and requires the completed build. On Windows PowerShell, use `npm.cmd` when the PowerShell npm wrapper is unavailable. The Windows Chromium visual baselines and interaction-only commands are documented in [Component testing](COMPONENT_TESTING.md).

The MDS section of [AGENTS.md](../../AGENTS.md) directs coding agents to the approved architecture, token and component rules, scope checks, and validation commands. Both Next.js-generated instruction blocks and the installed documentation requirement are preserved.

## Implementation and validation

| Files | Purpose |
| --- | --- |
| `AGENTS.md`, `eslint.config.mjs`, `package.json` | Agent guidance, dependency checks, and local npm commands. |
| `scripts/mds-boundaries.mjs`, `scripts/check-design-drift.mjs`, `docs/design-system/DRIFT_BASELINE.json` | Small local boundary rule and drift checker with the verified legacy baseline. |
| `tests/mds-governance.test.ts` | Verify representative allowed and disallowed imports, legacy count growth, removed-token detection, and literal palette detection. |
| `docs/design-system/GOVERNANCE.md`, `UI_DEVELOPMENT_RULES.md`, `COMPONENT_TESTING.md`, `README.md`, `DECISIONS.md`, `CHANGELOG.md`, `IMPLEMENTATION_STATUS.md` | Approved rules, command usage, decisions, results, and contribution guidance. |

Validation covers the current source tree, representative allowed and forbidden imports, drift patterns, lint and type checks, unit tests, Storybook and browser runs, and the preservation of the Next.js instruction blocks. Manual accessibility and deployed performance follow-up remain tracked in [Implementation status](IMPLEMENTATION_STATUS.md).

The source checks passed across all 218 source files. The 74-file legacy baseline matches the committed Phase 17 source. The five governance regression tests passed, covering alias and relative imports, re-exports, dynamic and type imports, permitted dependencies, legacy count increases and reductions, removed tokens, literal palette colors, and new files before staging. A temporary source probe also confirmed that the drift CLI exits unsuccessfully for a removed token and literal palette utility.

The npm type-check command generated Next.js route types and completed TypeScript verification. Full lint and all 30 unit tests passed. The production build passed using the existing cached Geist font fixture. The app command discovered 223 tests in 63 files and passed the 17 focused homepage, calculator, offline and indexing tests. The Storybook build and all 14 component tests passed, including the four visual comparisons. The initial Windows component run stalled during its server teardown; rerunning against the already-started server completed successfully. Verified the original AGENTS.md instructions and the local governance links.
