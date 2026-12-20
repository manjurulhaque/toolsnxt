# Design tokens

The Phase 2 foundation is implemented in [primitives.css](../../src/design-system/primitives.css), [theme.css](../../src/design-system/theme.css), and [tailwind.css](../../src/design-system/tailwind.css). The app loads them through [globals.css](../../src/app/globals.css). All published tool, article, recovery, and homepage surfaces use semantic MDS colors. The former cream, ink, rust, sand, gold, and generic background and foreground aliases are retired, with definitions and references prohibited by the [design drift checker](GOVERNANCE.md#dependency-boundaries-and-drift-checks).

## Tiers and names

1. **Primitive** values name scales such as `--mds-indigo-700`, `--mds-space-4`, and `--mds-radius-md`. Spacing suffixes count 4px steps.
2. **Semantic** values name a purpose such as `--mds-color-primary`, `--mds-color-surface`, and `--mds-color-focus-ring`. Map the roles consumed by Tailwind utilities through Tailwind 4’s CSS theme configuration. Keep theme selectors responsible for runtime values.
3. **Component** values describe an independent customization point, such as `--mds-button-radius` if a supported variant requires one. Default to semantic roles and shared shape tokens.

Use lowercase kebab-case and an `mds` namespace for the authored CSS properties. Record a token’s intended surfaces and states when adding it.

## Color specification

| Primitive | Value | Primitive | Value |
| --- | --- | --- | --- |
| Indigo 50 | `#EEF2FF` | Indigo 600 | `#4F46E5` |
| Indigo 100 | `#E0E7FF` | Indigo 700 | `#4338CA` |
| Indigo 200 | `#C7D2FE` | Indigo 800 | `#3730A3` |
| Indigo 300 | `#A5B4FC` | Indigo 900 | `#312E81` |
| Indigo 400 | `#818CF8` |  |  |
| Indigo 500 | `#6366F1` |  |  |

| Light role | Value | Light role | Value |
| --- | --- | --- | --- |
| Background | `#F8FAFC` | Surface | `#FFFFFF` |
| Secondary surface | `#F1F5F9` | Foreground | `#111827` |
| Muted foreground | `#475569` | Decorative border | `#E2E8F0` |
| Input border | `#64748B` | Primary | `#4338CA` |
| Primary hover | `#3730A3` | Primary foreground | `#FFFFFF` |
| Success | `#15803D` | Warning | `#A16207` |
| Destructive | `#B91C1C` | Information | `#1D4ED8` |

| Registry category | Light foreground |
| --- | --- |
| Image | `#7E22CE` |
| PDF | `#B91C1C` |
| Utility | `#4338CA` |
| Design | `#7E22CE` |
| Security | `#475569` |
| Developer | `#1D4ED8` |
| Text | `#B45309` |
| Math | `#047857` |
| Finance | `#15803D` |
| Time | `#BE185D` |
| Date | `#BE185D` |
| Health | `#0E7490` |
| SEO | `#1D4ED8` |
| Accessibility | `#0E7490` |
| Focus | `#4338CA` |

The category mapping preserves all 15 current categories. Use each category foreground with its corresponding subtle background. Primary actions use the global primary roles.

## Theme scope and usage

Set `data-mds-theme="light"`, `data-mds-theme="dark"`, or `data-mds-theme="system"` on an independently themed region. Light semantic values are the scope baseline. System mode follows the OS via CSS, and an explicit nested theme takes precedence for its own region.

The document body, shell, homepage, all registered tool pages, About, the five policy and support pages, and Offline use `.site-theme` and read the document's `data-site-theme`. The application defaults to system mode. The native Theme selector stores the selection in `localStorage` as `webtools_theme`. The root layout applies a valid saved choice before hydration, and open tabs follow storage changes. If storage is unavailable, the current tab can still apply a selection. Tool, article, and recovery pages use the same semantic background, surface, and foreground roles as the homepage, including breadcrumbs, workspaces, related tools, guide content, in-page navigation, policy tables, notices, and offline recovery resources. Explicit theme scopes remain available for independently themed regions. Image, document, and code-output previews retain their functional colors.

Use prefixed Tailwind utilities such as `bg-mds-background`, `text-mds-foreground`, `text-mds-h1`, `p-mds-4`, `rounded-mds-md`, and `max-w-mds-workspace` inside the scope. Its filled feedback roles pair `bg-mds-warning` with `text-mds-warning-foreground`, and its subtle roles pair `bg-mds-warning-subtle` with `text-mds-warning-text`. Use the corresponding hovered and active backgrounds for applicable actions. Give the focus outline an offset where it needs to contrast with the control's surrounding surface.

Dark mode uses explicit slate backgrounds (`#020617`, `#0F172A`, and `#1E293B`) with a light foreground (`#F8FAFC`) and an indigo primary (`#A5B4FC`). Input and focus tokens use system colors in forced-colors mode. Elevation tokens remove shadows in that mode. Semantic `--mds-motion-*` durations resolve to zero for reduced motion. Use solid disabled colors to maintain legibility. The overlay scrim is a separate opacity role. The implementation defines reusable geometry and shape values for Phase 3 and later components.

## Typography and geometry

Use Geist Sans for interface text and Geist Mono for code. Use tabular numerals on results, prices, and comparable numeric values. The values below are design references. Prefer relative sizes where they preserve the existing text-size preference and browser resizing.

| Role | Size and line height | Weight |
| --- | --- | ---: |
| Display | 48 / 56px | 700 |
| H1 | 36 / 44px | 700 |
| H2 | 28 / 36px | 600 |
| H3 | 22 / 30px | 600 |
| H4 | 18 / 26px | 600 |
| Body large | 18 / 28px | 400 |
| Body | 16 / 24px | 400 |
| Body small | 14 / 20px | 400 |
| Label | 14 / 20px | 500 |
| Caption | 12 / 16px | 400 |
| Code | 14 / 20px | 400 |

| Scale | Values or roles |
| --- | --- |
| Spacing | 0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128px |
| Radii | 0, 6, 10, 14, 20, 9999px. Buttons use 10px, cards 14px, and dialogs 20px by default. |
| Border widths | 0, 1, 2px as initial roles for flat surfaces, borders, and focus indicators |
| Elevation | Level 0 flat, 1 cards, 2 popovers and menus, 3 dialogs and floating overlays |
| Stacking order | Base, sticky, dropdown, dialog, tooltip, notification. Native modal top-layer behavior takes precedence. |
| Motion | 0, 100, 150, 200, 300, 400ms. Standard easing is `cubic-bezier(0.2, 0, 0, 1)` and emphasized easing is `cubic-bezier(0.2, 0, 0.2, 1)`. |
| Opacity | 0.56 for the overlay scrim. Verify overlay compositions with their consumers. |
| Icon sizes | 16px inline, 18px button, 20px navigation, 24px tool card, 32px category card, 48px empty state |
| Breakpoints | 640, 768, 1024, 1280, 1536px |
| Containers | 1440px shell, 1280px content, 1120px workspace, 720px single-column calculator, 760px article, 480px dialog |
| Gutters | 16px mobile, 24px tablet, 32px desktop |
| Button heights | 36px small, 44px medium, 48px large. Aim for 44 × 44 CSS px hit areas. |

## Validation

Phase 2 tested **90 pairings per theme**, resolving aliases from the compiled stylesheet and checking computed colors in Chromium. The table reports the minimum ratio in each group.

| Pairings | Minimum required | Light minimum | Dark minimum |
| --- | ---: | ---: | ---: |
| Body and muted text, action states, feedback text, selected and disabled text | 4.5:1 | 4.58:1 | 5.71:1 |
| Input and hover borders, focus indicators, and feedback borders against their intended surfaces | 3:1 | 4.34:1 | 5.71:1 |
| All 15 category foreground and subtle background pairs | 4.5:1 | 4.79:1 | 7.66:1 |

White on light primary remains 7.90:1. The input border uses a darker slate than the initial proposal to maintain contrast across all intended surfaces. Light warning text uses `#92400E` because `#A16207` on the secondary surface measured 4.49:1. The original warning color remains the filled warning background. Decorative borders are for optional decoration. Validate new pairings, transparency, and actual component surfaces during adoption. [WCAG 2.2](https://www.w3.org/TR/WCAG22/).
