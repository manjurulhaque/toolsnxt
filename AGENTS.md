<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## MANJURUL Design System (MDS)

- Read [implementation status](docs/design-system/IMPLEMENTATION_STATUS.md), [governance](docs/design-system/GOVERNANCE.md), and the applicable [UI development rules](docs/design-system/UI_DEVELOPMENT_RULES.md) before changing the design system. Work within the approved phase or batch and preserve existing user changes.
- Use the existing [component contracts](docs/design-system/COMPONENT_SPECIFICATION.md), [tokens](docs/design-system/DESIGN_TOKENS.md), and [dependency layers](docs/design-system/DESIGN_SYSTEM.md). Keep tool algorithms and browser processing with their features. Preserve URLs, metadata, structured data, legal copy, storage, generated files, and offline recovery.
- Run `npm run lint`, `npm run check:mds`, `npm run typecheck`, and `npm test`. Run the relevant Storybook or app browser checks for UI or workflow changes, using `npm run build` before `npm run test:app`. Use `npm.cmd` in PowerShell if the npm script wrapper is unavailable.
- Apply the [accessibility checklist](docs/design-system/ACCESSIBILITY.md) and review intentional [visual changes](docs/design-system/COMPONENT_TESTING.md) in the appropriate baseline environment. Record checks actually completed, unresolved findings, and contract changes in the design-system documentation and changelog.
