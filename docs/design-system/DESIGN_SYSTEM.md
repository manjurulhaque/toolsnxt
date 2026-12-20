# Design system architecture

## Visual identity

MDS uses Precision Minimalism. Geist typography, structured spacing, and a clear hierarchy keep inputs, actions, and results easy to scan. Indigo is the primary action color. Category accents identify tools and remain secondary to application actions. Use flat surfaces and subtle borders by default, with elevation for overlays. Use Bento layouts for discovery when the hierarchy benefits from them. Reserve motion for feedback and state changes. The [token specification](DESIGN_TOKENS.md) defines the palette and scales.

## Ownership and dependencies

| Layer | Responsibility | Dependencies |
| --- | --- | --- |
| Foundations and tokens | Primitive values, semantic roles, themes, and component-level contracts when needed | CSS values and lower token tiers |
| Layout and UI primitives | Layout, form elements, actions, simple feedback, and overlays | Foundations and peer primitives |
| Composites and patterns | Discoverable cards, tool sections, file controls, and workflow composition | Primitives, shared presentation contracts, and values or callbacks supplied by callers |
| Templates | Page anatomy, landmark placement, and content slots | Layout, primitives, and composites |
| Routes and features | Metadata, registry lookups, workflow state, algorithms, browser processing, and result data | Applicable templates and UI contracts |

Keep existing App Router URLs and page modules. Add `src/design-system/` for foundations when implementation starts. Grow the current `src/components/` structure with consumers. Use `src/templates/` when reusable page composition is proven. Keep calculations, file engines, browser persistence, and workers with their existing features. Keep app-wide data and shared infrastructure in `src/lib/` where they already belong.

Use Server Components for static presentation and page metadata. Make the smallest interactive boundary needed for state, event handlers, or browser APIs. Pass serializable data from server parents. Tool workspaces provide their own callbacks from within the client boundary. Shared primitives accept presentation values and events and stay independent of registry data, route modules, and tool engines.

## Registry and application contracts

Evolve `src/lib/tools.ts` in place during Phase 7. Keep stable IDs and verbatim hrefs, and distinguish category from interaction pattern. Introduce typed category IDs, icon IDs, capabilities, keywords, availability, publication, related IDs, and display order as consumers need them. Project only the fields each client surface needs. Keep detailed metadata close to server page modules until parity is verified. Derive sitemap and offline coverage from the approved registry contract.

Preserve redirects, metadata, legal and medical content, existing browser storage, and installed PWA behavior. Scope visual adoption to approved consumers so mixed MDS and legacy routes remain usable during rollout. [Phase decisions](DECISIONS.md).
