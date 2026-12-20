import { expect, test } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"

test("Color Contrast Checker preserves unrounded outcomes, swapping, and CSS output", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: async (value: string) => document.body.setAttribute("data-test-clipboard", value),
    })
  })
  expect((await page.goto("/color-contrast-checker"))?.status()).toBe(200)
  const workspace = page.getByRole("region", { name: "Color Contrast Checker workspace" })
  const foreground = workspace.getByRole("textbox", { name: "Foreground HEX", exact: true })
  const background = workspace.getByRole("textbox", { name: "Background HEX", exact: true })
  const table = workspace.getByRole("table", { name: "WCAG 2.2 text contrast" })
  const copy = workspace.getByRole("button", { name: "Copy color pair", exact: true })
  await foreground.fill("#070707")
  await background.fill("#777")
  await expect(workspace.getByText("4.50:1", { exact: true })).toBeVisible()
  const aa = table.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "AA", exact: true }) })
  const aaa = table.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "AAA", exact: true }) })
  await expect(aa.getByRole("cell")).toHaveText([/Fail/, /Pass/])
  await expect(aaa.getByRole("cell")).toHaveText([/Fail/, /Fail/])
  await copy.press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-test-clipboard", "color: #070707;\nbackground-color: #777777;")
  await workspace.getByRole("button", { name: "Swap colors", exact: true }).press("Enter")
  await expect(foreground).toHaveValue("#777")
  await expect(background).toHaveValue("#070707")
  await expect(workspace.getByText("4.50:1", { exact: true })).toBeVisible()
  await workspace.getByRole("button", { name: "Reset colors", exact: true }).press("Enter")
  await expect(foreground).toHaveValue("#315478")
  await expect(background).toHaveValue("#F5F1E7")
})

test("the workspace describes invalid colors and recovers from clipboard denial", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("webtools_text_size", "xlarge")
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: async (value: string) => {
        if (!document.body.hasAttribute("data-test-copy-enabled")) throw new Error("Clipboard denied")
        document.body.setAttribute("data-test-clipboard", value)
      },
    })
  })
  await page.goto("/color-contrast-checker")
  const main = page.getByRole("main")
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Color Contrast Checker")
  await expect(main.getByRole("navigation", { name: "Related tools" }).getByRole("link")).toHaveCount(3)
  const workspace = main.getByRole("region", { name: "Color Contrast Checker workspace" })
  const settings = workspace.getByRole("region", { name: "Text and background" })
  const foreground = settings.getByRole("textbox", { name: "Foreground HEX", exact: true })
  const copy = settings.getByRole("button", { name: "Copy color pair", exact: true })
  await foreground.fill("#ffff")
  await expect(foreground).toHaveAttribute("aria-invalid", "true")
  await expect(foreground).toHaveAccessibleDescription(/Enter a 3- or 6-digit HEX color/)
  await expect(copy).toBeDisabled()
  await expect(workspace.getByRole("table")).toHaveCount(0)
  await foreground.fill("#000")
  await settings.getByRole("textbox", { name: "Background HEX", exact: true }).fill("#fff")
  await expect(foreground).not.toHaveAttribute("aria-invalid", "true")
  await copy.press("Enter")
  await expect(settings.getByRole("status")).toContainText("Copy failed.")
  const css = "color: #000000;\nbackground-color: #FFFFFF;"
  expect(await settings.locator("pre code").textContent()).toBe(css)
  await page.evaluate(() => document.body.setAttribute("data-test-copy-enabled", ""))
  await copy.press("Enter")
  await expect(settings.getByRole("status")).toHaveText("Color pair copied as CSS.")
  await expect(page.locator("body")).toHaveAttribute("data-test-clipboard", css)
  await expect(workspace.getByText("21.00:1", { exact: true })).toBeVisible()
  const results = workspace.getByRole("region", { name: "Text contrast results" })
  await results.focus()
  await expect(results).toBeFocused()
  for (const width of [1280, 768, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
  }
  const checks = await new AxeBuilder({ page }).include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached checker calculates a contrast ratio offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/color-contrast-checker")))).toBe(true)
    await context.setOffline(true)
    expect((await page.goto("/color-contrast-checker"))?.fromServiceWorker()).toBe(true)
    const workspace = page.getByRole("region", { name: "Color Contrast Checker workspace" })
    await workspace.getByRole("textbox", { name: "Foreground HEX" }).fill("#fff")
    await workspace.getByRole("textbox", { name: "Background HEX" }).fill("#000")
    await expect(workspace.getByText("21.00:1", { exact: true })).toBeVisible()
    await expect(workspace.getByRole("table").getByRole("cell")).toHaveText([/Pass/, /Pass/, /Pass/, /Pass/])
  })
})
