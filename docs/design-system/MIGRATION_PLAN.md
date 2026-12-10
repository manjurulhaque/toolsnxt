# Migration plan

Every phase or batch follows **Inspect → Plan → Approval → Implement → Validate → Document → Review → Stop**. Request explicit approval for the next phase after reporting the current result. Separate pre-existing defects from regressions and track both in [Implementation status](IMPLEMENTATION_STATUS.md).

## Phase gates

| Phase | Scope | Acceptance criteria |
| --- | --- | --- |
| 0. Audit | Read-only inventory | Record stack, routes, components, risks, and the checks actually run. |
| 1. Documentation and architecture | Baseline and specifications | Capture audit, architecture, naming, UI rules, visual direction, decisions, and status. Verify the documentation set, links, and documentation-only diff. |
| 2. Tokens | Primitive, semantic, category, light and dark definitions | Verify the contrast matrix and Tailwind 4 integration. Scope activation so legacy pages remain usable. |
| 3. Global styles and layout | Fonts, typography, focus, reduced motion, and layout primitives | Verify mobile through desktop reflow, browser text sizing, stored text scale, and standalone safe areas. |
| 4. Core primitives | Independent batches for actions and fields, display and selection, overlays, then feedback | Preserve caller states and native behavior, verify accessibility and theme parity, and obtain approval between batches. |
| 5. Component documentation and testing | Internal showcase, stories, automated accessibility, and visuals | Review package compatibility and access constraints. Run repeatable checks that include variants, states, and themes. |
| 6. Shell | Header, navigation, footer, breadcrumbs, search, theme control, main landmark, and feedback | Verify shortcuts, focus, skip link, text sizing, favorites, recents, mobile navigation, PWA notices, and light/dark/system persistence. |
| 7. Registry and discovery | Typed registry, category configuration, discovery cards, related tools, and search | Preserve hrefs, order, sitemap coverage, and offline eligibility. Test uniqueness and parity for every consumer. |
| 8. Shared tool components | Workspace, settings, actions, results, progress, and file controls | Validate applicable success, failure, cancellation, empty, reset, and keyboard interactions before tool migration. |
| 9. Patterns | Approve and migrate one representative tool at a time | Capture inputs, outputs, and side effects before adoption. Verify functional, responsive, and accessibility parity. Review before wider use. |
| 10. Templates | Approve progressively using real page content | Verify workspace placement, heading and landmark ownership, route URLs, metadata, and structured data. |
| 11. Homepage | Search, popular and featured tools, categories, recent additions, and site content | Verify discoverability, links, reflow, metadata, and measured performance. Preserve browsing recents as a separate existing feature. |
| 12. Directory and categories | Migrate existing discovery surfaces | Verify category, search, filtering, and approved indexing behavior. Obtain explicit approval for new public routes. |
| 13. Existing tools | Approved category batches | Verify output, edge cases, route and metadata parity, accessibility, and responsive behavior per tool. Close each category after all its tools pass. |
| 14. Secondary pages | About, contact, legal, offline, and approved error pages | Preserve content, metadata, navigation, and offline recovery. |
| 15. Accessibility and responsive audit | Automated and manual checks | Cover all specified viewport widths, zoom, keyboard, screen readers, forced colors, reduced motion, themes, and applicable touch and drag interactions. |
| 16. Performance and SEO | Compare delivery, runtime, offline install, and indexing baselines | Check bundles, fonts, LCP, INP, CLS, sitemap, canonical URLs, JSON-LD, and indexing behavior. Record available field data and separate lab results. |
| 17. Cleanup | Prove unused code or dependencies, then request approval for removals | Verify caller and route usage before deletion and repeat behavior, visual, and bundle checks afterward. |
| 18. Governance | Contribution guidance, review checklist, versioning, CI, and agent rules | Adopt verified enforcement using available infrastructure and preserve existing AGENTS.md instructions. |
| 19. Release | MDS 1.0.0 final validation | Pass agreed type, lint, build, automated, browser, accessibility, visual, offline, theme, functional, and SEO checks. Record residual issues and release status. |

## Phase 4 approval batches

1. Button and IconButton, then Input and labels, Textarea, Card, Badge, and Separator. Check the existing action and field callers, including read-only, disabled, and invalid states.
2. Checkbox, RadioGroup, Switch, Select, Combobox, and Slider. Check keyboard and screen-reader behavior for selection, value updates, and label associations.
3. Accordion, Tooltip, Popover, Dialog, DropdownMenu, and Tabs. Check escape and dismissal behavior, focus placement and restoration, and layered overlays.
4. Alert, Toast, Progress, and Skeleton. Check announcement timing, persistent error placement, reduced motion, and stable loading layouts.

Review scope and dependencies before each batch. Use existing working components as the baseline for parity.

## Sequence within tool migration

Start with simple calculators, then converters, text tools, and generators. Proceed through financial, health, and developer tools before image and PDF batches and complex editing workflows. Group work using the registry’s existing categories and the implemented interaction patterns. Document any proposed change in ordering or eligibility before it affects users.

For a tool batch, capture routes, metadata, test fixtures, edge cases, empty and error states, output, keyboard flow, and responsive behavior before the change. Compare the same fixtures afterward. Include installed PWA smoke tests when the batch affects precaching, browser APIs, or file engines. Gather production or representative lab baselines before comparing performance.

Core Web Vitals targets are LCP ≤ 2.5s, INP ≤ 200ms, and CLS ≤ 0.1 at the 75th percentile where real-user data is available. Report unavailable measurements explicitly. Keep all findings and approvals traceable in status and decisions.
