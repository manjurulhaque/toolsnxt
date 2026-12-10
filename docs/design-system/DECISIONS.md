# Architecture decisions

These decisions establish the Phase 1 design direction. They do not authorize later implementation phases or runtime changes.

| ID | Decision | Rationale and consequence |
| --- | --- | --- |
| MDS-001 | Evolve the existing Next.js App Router application in place. | Current page modules own route behavior and server metadata. Preserve their paths and move static presentation toward server-compatible components during adoption. |
| MDS-002 | Use namespaced CSS custom properties and Tailwind 4. | CSS owns runtime token values. Introduce explicit light and dark semantics and adapt only approved consumers while legacy styling remains active. Component tokens require a genuine customization contract. |
| MDS-003 | Adopt Precision Minimalism, Geist, and indigo. | Existing optimized fonts are suitable. Indigo is the primary action color. Category accents and the proposed semantic palettes require contrast verification before rollout. |
| MDS-004 | Extend the current registry and keep its 15 categories and hrefs. | Home, search, sitemap, offline caching, and user preferences already depend on these values. Interaction pattern and category are independent fields. |
| MDS-005 | Pilot reusable UI using current tools and native behavior. | Percentage Calculator is the first pattern candidate. Preserve inputs, outputs, existing state, and runtime boundaries while measuring the gains from shared UI. |
| MDS-006 | Defer dependency additions. | Existing native controls and SVG icons support the first batches. Assess library and test dependencies in the relevant phase against concrete use cases, peer ranges, and production impact. |
| MDS-007 | Treat SEO, offline behavior, browser preferences, and privacy gates as migration contracts. | Compare before and after implementations using the same route and workflow fixtures. The production service worker is part of validation when route, assets, or loading behavior changes. |
| MDS-008 | Activate palette and accessibility tokens with a `data-mds-theme` scope and keep Tailwind utilities prefixed. | Existing routes can migrate independently. CSS resolves explicit light and dark modes and the OS preference. Theme persistence and user controls are deferred to the shell. |
| MDS-009 | Use opaque disabled role pairs and strengthen the light input border and warning text. | Disabled pairs remain legible without knowing the surface underneath. The light input border uses `#64748B` and light warning text uses `#92400E` to support the intended surfaces. The filled warning background remains `#A16207`. |
| MDS-010 | Resolve Geist variables on the document root and keep the existing root-size formula. | Both legacy and MDS utilities inherit the optimized fonts. Browser text-size preferences and standalone scaling continue to multiply the existing mobile and desktop base sizes. Container gutters use fixed CSS pixels to preserve room for enlarged text. |
| MDS-011 | Adopt PageShell at the root while routes retain their main landmarks. | The shell can fill the dynamic viewport after subtracting standalone safe-area padding without nesting main landmarks. Typography resets apply inside opted-in regions. Global focus-visible and reduced-motion behavior also cover legacy routes. |
| MDS-012 | Use native elements for the first primitive batch and adopt them in a bounded workspace pilot. | Meta Tag Generator exercises regular inputs, read-only output, cards, a badge, a separator, and a loading action. IconButton and invalid states are exercised in component tests. Existing tool callers remain supported during adoption. |
| MDS-013 | Base copy feedback on the clipboard result. | The shared helper retains its toast behavior and reports a boolean outcome. The pilot waits for the write before announcing success, and a denied write leaves the output available for manual copying. |
| MDS-014 | Use native form controls for ordinary selection and an editable listbox combobox for long fixed lists. | The time-zone search keeps a draft separate from the committed identifier, so filtering and dismissal leave conversion inputs intact. The switch uses a native checkbox with switch semantics and themed focus and state indicators. |
| MDS-015 | Use native disclosure and modal elements. Prefer browser top-layer placement for non-modal popups when available. | The modal delegates background inertness to the browser. Popover and DropdownMenu share anchored positioning and retain a fixed-position fallback. The pilots preserve header preferences and Markdown remote-image opt-in. |
| MDS-016 | Separate toast presentation from live announcements and keep recovery errors inline. | Visible toasts can be dismissed without interrupting the current task. Stable polite and urgent regions announce the newest notification in each lane. Existing callers keep using the same event API. |
| MDS-017 | Use native progress semantics and reserve loading space with static indicators. | Native progress reports determinate or indeterminate work. The indeterminate track and thumbnail skeletons need no animation. Operation owners announce changes in stage and preserve the existing result layout. |

## Decisions pending their phase

- Phase 6 defines theme selection persistence before changing the existing pre-hydration preference script. The Phase 2 stylesheet supports the system, light, and dark scope values.
- Phases 4 and 5 evaluate any overlay, icon, Storybook, Playwright, and axe dependencies against approved scope.
- Phases 7 and 12 resolve registry fields and any proposed public discovery URLs. Phase 16 verifies the existing search-action mismatch before recommending a repair.
