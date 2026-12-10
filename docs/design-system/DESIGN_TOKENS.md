# Design tokens

This is the Phase 1 specification for Phase 2 and later. CSS custom properties will be the production source. The existing cream, rust, and gold styles remain the current implementation.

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

| Light role | Starting value | Light role | Starting value |
| --- | --- | --- | --- |
| Background | `#F8FAFC` | Surface | `#FFFFFF` |
| Secondary surface | `#F1F5F9` | Foreground | `#111827` |
| Muted foreground | `#475569` | Decorative border | `#E2E8F0` |
| Input border | `#8492A6` | Primary | `#4338CA` |
| Primary hover | `#3730A3` | Primary foreground | `#FFFFFF` |
| Success | `#15803D` | Warning | `#A16207` |
| Destructive | `#B91C1C` | Information | `#1D4ED8` |

| Registry category | Light accent candidate |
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

The category mapping preserves the current taxonomy and adapts the proposed palette where the category names differ. It is a starting point for Phase 2 review. Define category foregrounds and subtle backgrounds for their actual usage. Add explicit theme values for focus, active, hover, disabled, selected, and feedback states where relevant. Dark-mode values and unlisted pairings require Phase 2 contrast approval. System mode should follow the OS when no explicit override is saved. Honor forced colors and reduced motion independently of the color theme.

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
| Motion | 0, 100, 150, 200, 300, 400ms. Establish shared standard and emphasized easing curves in Phase 2. |
| Opacity | Reserve a named scale for disabled states and overlay scrims. Verify each composite against its surface. |
| Icon sizes | 16px inline, 18px button, 20px navigation, 24px tool card, 32px category card, 48px empty state |
| Breakpoints | 640, 768, 1024, 1280, 1536px |
| Containers | 1440px shell, 1280px content, 1120px workspace, 720px single-column calculator, 760px article, 480px dialog |
| Gutters | 16px mobile, 24px tablet, 32px desktop |
| Button heights | 36px small, 44px medium, 48px large. Aim for 44 × 44 CSS px hit areas. |

## Validation

Check foreground on its real background after opacity and overlays, across both themes and interactive states. Use at least 4.5:1 for normal text, 3:1 for large text, and 3:1 for applicable non-text UI indicators. The Phase 0 sample measured 7.90:1 for white on primary and 3.02:1 for the input border against the proposed page background. Reserve decorative borders for cases where they are optional to recognition. Record pairs, ratios, and exceptions with the Phase 2 review. [WCAG 2.2](https://www.w3.org/TR/WCAG22/).
