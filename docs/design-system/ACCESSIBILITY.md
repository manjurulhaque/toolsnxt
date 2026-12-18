# Accessibility

MDS targets WCAG 2.2 Level AA. Document results for representative states and routes before claiming conformance. [WCAG 2.2](https://www.w3.org/TR/WCAG22/).

| Check | Manual verification |
| --- | --- |
| Landmarks and headings | Use a keyboard to reach the skip link, then confirm it reaches the main content. Verify page titles and meaningful heading order. |
| Keyboard and focus | Tab through controls and overlays. Confirm visible, unobscured focus, logical order, Escape behavior, focus containment and return, and alternatives to drag interactions. Review single-character shortcuts for disable, remap, or focus-scoping behavior as applicable. |
| Forms and announcements | Check accessible labels and descriptions, invalid values, error associations, and corrections. Use a screen reader to verify progress, results, errors, and toast announcements. |
| Color and motion | Check the actual rendered contrast in light and dark themes, focus indicators, forced-colors presentation, and reduced-motion behavior. Convey status with text or other non-color cues. |
| Touch targets | Aim for 44 × 44 CSS px. Verify the applicable WCAG minimum target or spacing requirement and document any exceptions. |
| Resizing and reflow | Check 200% text resizing and reflow at 320 CSS px. Cover 320, 375, 390, 768, 1024, 1280, 1440, and 1920px widths. Exercise both default and large stored text settings and standalone PWA layout. |
| Wide content | Keep ordinary pages within the viewport. Give inherently wide tables, code, and previews usable and labeled scroll regions or responsive alternatives. |

## Baseline findings and ownership

- Phases 3 and 6 address consistent focus treatment, reduced motion, and skip navigation. Theme testing includes forced colors.
- Phase 4 tests labels and error association and defines the modal contract. Native search behavior is a reference. Verify the shortcuts dialog, textarea focus mode, and file preview overlays independently.
- Phases 8 and 9 verify sorting alternatives and announcement behavior for file, text, calculator, and editor workflows. Preserve existing move actions.
- Phase 15 combines an approved automated scanner with manual keyboard, screen-reader, zoom, touch, contrast, and reflow checks.

Record route, state, viewport, theme, browser, assistive technology where applicable, result, and follow-up in phase evidence. Automated checks complement manual testing. See the Phase 15 validation record for browser coverage and remaining assistive-technology checks. [Implementation status](IMPLEMENTATION_STATUS.md#phase-15-accessibility-and-responsive-audit)

The Keyboard shortcuts dialog lets users disable the single-key shortcuts for Search tools and the shortcuts guide. The preference is stored locally. The labeled buttons and modifier-key search shortcuts remain available. [W3C guidance on character-key shortcuts](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html)

Phase 19 extends the local browser validation to Playwright WebKit and repeats the route, interaction, theme, and zoom audits. See [Release validation](RELEASE_VALIDATION.md) for the specific check results. Live screen-reader announcements and reading order, physical-device touch and installed PWA behavior, and native operating-system high contrast still require manual sessions.
