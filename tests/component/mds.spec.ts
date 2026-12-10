import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

async function openStory(page: Page, id: string, theme: "light" | "dark" | "system" = "light") {
  const query = new URLSearchParams({ id, globals: `mdsTheme:${theme}` })
  await page.goto(`/iframe.html?${query}`)
  const story = page.locator(`main[data-mds-theme="${theme}"]`)
  await expect(story).toBeVisible()
  return story
}

const examples = [
  "mds-foundations--token-roles",
  "mds-foundations--layout",
  "mds-actions-and-fields--variants",
  "mds-actions-and-fields--interactive",
  "mds-selection--interactive",
  "mds-overlays-and-navigation--interactive",
  "mds-feedback--states",
  "mds-feedback--notifications",
] as const

for (const theme of ["light", "dark"] as const) {
  test(`stories meet automated accessibility checks in ${theme} theme`, async ({ page }) => {
    test.setTimeout(60_000)
    for (const id of examples) {
      await openStory(page, id, theme)
      const result = await new AxeBuilder({ page })
        .include("main")
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze()
      expect(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([])
    }
  })
}

test("actions and inputs expose state and descriptions", async ({ page }) => {
  await openStory(page, "mds-actions-and-fields--variants")
  await expect(page.getByRole("button", { name: "Saving" })).toBeDisabled()
  await expect(page.getByRole("button", { name: "Saving" })).toHaveAttribute("aria-busy", "true")
  await expect(page.getByRole("textbox", { name: "Canonical URL" })).toHaveAccessibleDescription("Enter a complete URL.")
  await expect(page.getByRole("textbox", { name: "Generated result" })).toHaveAttribute("readonly", "")
  await openStory(page, "mds-actions-and-fields--interactive")
  await page.getByRole("button", { name: "Confirm" }).press("Enter")
  await expect(page.getByRole("status")).toHaveText("Confirmed.")
})

test("selection supports keyboard changes and discards an uncommitted filter", async ({ page }) => {
  await openStory(page, "mds-selection--interactive")
  await page.getByRole("checkbox", { name: "Sort results" }).press("Space")
  await expect(page.getByRole("checkbox", { name: "Sort results" })).not.toBeChecked()
  await page.getByRole("switch", { name: "Preserve transparency" }).press("Space")
  await expect(page.getByRole("switch", { name: "Preserve transparency" })).not.toBeChecked()
  await page.getByRole("radio", { name: "Lossless" }).press("ArrowRight")
  await expect(page.getByRole("radio", { name: "Lossy" })).toBeChecked()
  await page.getByRole("combobox", { name: "Output format" }).selectOption("WebP")
  await expect(page.getByRole("combobox", { name: "Output format" })).toHaveValue("WebP")

  const zone = page.getByRole("combobox", { name: "Time zone" })
  await zone.fill("lond")
  await zone.press("ArrowDown")
  await zone.press("Enter")
  await expect(zone).toHaveValue("Europe/London")
  await zone.fill("invalid")
  await expect(page.getByRole("status")).toHaveText("No matching options.")
  await zone.press("Escape")
  await expect(zone).toHaveValue("Europe/London")
  await page.getByRole("slider", { name: "Quality" }).press("ArrowRight")
  await expect(page.getByRole("slider", { name: "Quality" })).toHaveAttribute("aria-valuetext", "81%")
})

test("overlays dismiss and restore focus, and tabs activate by keyboard", async ({ page }) => {
  await openStory(page, "mds-overlays-and-navigation--interactive")
  const dialogTrigger = page.getByRole("button", { name: "Open dialog" })
  await dialogTrigger.click()
  await expect(page.getByRole("dialog", { name: "Shortcuts" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Close", exact: true })).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(dialogTrigger).toBeFocused()

  const settings = page.getByRole("button", { name: "Export settings" })
  await settings.click()
  await expect(page.getByRole("dialog", { name: "Export settings" })).toBeVisible()
  await page.getByRole("button", { name: "Done" }).press("Enter")
  await expect(settings).toBeFocused()

  const shortcuts = page.getByRole("button", { name: "Shortcuts", exact: true })
  await shortcuts.focus()
  await expect(page.getByRole("tooltip")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("tooltip")).toBeHidden()

  await page.getByRole("button", { name: "Actions", exact: true }).press("ArrowDown")
  await expect(page.getByRole("menuitem", { name: "Copy" })).toBeFocused()
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("status")).toHaveText("Download selected.")
  await expect(page.getByRole("menu")).toBeHidden()
  await expect(page.getByRole("button", { name: "Actions", exact: true })).toBeFocused()

  await page.getByText("How do I close an overlay?", { exact: true }).press("Enter")
  await expect(page.getByText("Press Escape to dismiss a dialog, popover, menu, or tooltip.")).toBeVisible()
  await page.getByRole("tab", { name: "Preview" }).press("ArrowRight")
  await expect(page.getByRole("tab", { name: "Source" })).toHaveAttribute("aria-selected", "true")
  await expect(page.getByRole("tabpanel", { name: "Source" })).toBeVisible()
})

test("feedback keeps announcements and toast lifetime independent", async ({ page }) => {
  await openStory(page, "mds-feedback--notifications")
  await page.clock.install()
  const success = page.getByRole("button", { name: "Show success" })
  await success.click()
  await expect(page.getByRole("status")).toHaveText("Report copied.")
  const dismiss = page.getByRole("button", { name: "Dismiss notification" })
  await dismiss.focus()
  await page.clock.fastForward(6000)
  await expect(dismiss).toBeFocused()
  await dismiss.press("Enter")
  await expect(success).toBeFocused()

  await page.getByRole("button", { name: "Show error" }).click()
  await page.clock.fastForward(6000)
  await expect(page.getByRole("alert")).toHaveText("Copy failed.")
  await expect(dismiss).toBeVisible()
})

test("system theme follows browser preference", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" })
  const story = await openStory(page, "mds-foundations--token-roles", "system")
  await expect(story).toHaveCSS("color-scheme", "dark")
})

for (const theme of ["light", "dark"] as const) {
  for (const viewport of [{ name: "desktop", width: 1100, height: 820 }, { name: "mobile", width: 390, height: 840 }]) {
    test(`actions and fields in ${theme} at ${viewport.name} @visual`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height })
      const story = await openStory(page, "mds-actions-and-fields--variants", theme)
      await page.evaluate(() => document.fonts.ready)
      await expect(story).toHaveScreenshot(`actions-${theme}-${viewport.name}.png`, { animations: "disabled" })
    })
  }
}
