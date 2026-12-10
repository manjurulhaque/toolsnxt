# UI development rules

## Work by approved batch

Inspect, plan, obtain approval, implement, validate, document, review, then stop. Before edits, describe the change and list files expected to be created, modified, or removed. Surface architecture conflicts for review when they exceed the approved scope. Preserve existing uncommitted work and follow the repository’s [AGENTS.md](../../AGENTS.md), including the installed Next.js guidance.

Keep established URLs, rendering behavior, metadata, structured data, calculations, storage contracts, file handling, and legal copy. Propose repairs to known pre-existing behavior separately when they require approval. Dependency upgrades, additions, source moves, public showcases, and new routes need approval within the relevant scope.

## Author UI

- Use semantic token roles and existing approved primitives. Add a primitive when current callers demonstrate a shared contract.
- Use PascalCase for components and types, kebab-case for component files and CSS tokens, and camelCase for props and stable registry fields. Preserve existing slug spelling.
- Keep static presentation in server modules where feasible. Place client boundaries with their interactive feature, and keep PDF, editor, image, and other heavy engines out of global imports.
- Use visible sentence-case action labels such as “Copy result” and “Download image”. Write specific recovery messages. Verify claims about processing, privacy, and offline availability before displaying them.
- Use relative typography where it supports user scaling. Give icons accessible names when they are the only action label. Put focus, empty, invalid, and async states through the same review as the default state.

## Validate and record

Read the actual scripts in [package.json](../../package.json). The current project uses `npm.cmd run lint` and `npm.cmd test` on Windows PowerShell. A direct type check with `node node_modules/typescript/bin/tsc --noEmit --incremental false` avoids updating the incremental cache and uses the generated Next types already present. `npm.cmd run build` is appropriate for production, prerender, and service-worker verification when the approved phase permits writing build artifacts.

Inspect the diff and check affected routes, outputs, responsive behavior, accessibility, and performance as applicable. Report Passed, Failed, Not Run, or Not Applicable with context. Record pre-existing findings separately from regressions. Update implementation status and the changelog before reporting completion.
