import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("unit converter preserves defaults, unit pairs, swaps, rounding, and empty input", async ({ page }) => {
  await page.goto("/unit-converter")
  const input = page.getByRole("spinbutton", { name: "Value", exact: true })
  const from = page.getByRole("combobox", { name: "From", exact: true })
  const to = page.getByRole("combobox", { name: "To", exact: true })
  const result = () => page.locator('main [aria-live="polite"], main output')
  const family = (name: string) => page.getByRole("button", { name, exact: true })

  await expect(page).toHaveTitle("Unit Converter | Metric, Imperial, Temperature, Volume and Speed")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/unit-converter$/)
  await expect(family("Length")).toHaveAttribute("aria-pressed", "true")
  await expect(input).toHaveValue("1")
  await expect(from).toHaveValue("meter")
  await expect(to).toHaveValue("foot")
  await expect(result()).toContainText("3.2808399")
  await page.getByRole("button", { name: "Swap" }).press("Enter")
  await expect(from).toHaveValue("foot")
  await expect(to).toHaveValue("meter")
  await expect(input).toHaveValue("1")
  await expect(result()).toContainText("0.3048")
  await to.selectOption("foot")
  await input.fill("12.5")
  await expect(result()).toContainText("12.5")

  for (const [name, first, second, expected] of [
    ["Weight", "milligram", "gram", "0.0125"],
    ["Temperature", "celsius", "fahrenheit", "54.5"],
    ["Volume", "milliliter", "liter", "0.0125"],
    ["Area", "square-meter", "square-kilometer", "1.250000e-5"],
    ["Speed", "meter-second", "kilometer-hour", "45"],
  ]) {
    await family(name).press("Enter")
    await expect(family(name)).toHaveAttribute("aria-pressed", "true")
    await expect(input).toHaveValue("12.5")
    await expect(from).toHaveValue(first)
    await expect(to).toHaveValue(second)
    await expect(result()).toContainText(expected)
  }

  await family("Temperature").press("Enter")
  await input.fill("-40")
  await expect(result()).toContainText("-40")
  await input.fill("0")
  await expect(result()).toContainText("32")
  await to.selectOption("kelvin")
  await expect(result()).toContainText("273.15")
  await expect(page.getByText("32 F", { exact: true })).toBeVisible()
  await input.fill("")
  await expect(result()).toContainText("Enter a number")
  await expect(page.getByText("Enter a number to see every matching unit.")).toBeVisible()
  await expect(page.getByText("32 F", { exact: true })).toHaveCount(0)
  await page.reload()
  await expect(result()).toContainText("3.2808399")
})

test("converter controls and live results work with large text and keyboard navigation", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/unit-converter")
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Unit Converter")
  const related = main.getByRole("navigation", { name: "Related tools" })
  await expect(related.getByRole("link")).toHaveCount(6)
  await expect(related.getByRole("link", { name: "Timezone Converter" })).toHaveAttribute("href", "/timezone-converter")
  await expect(main.getByRole("heading", { name: "How to Use the Unit Converter" })).toBeVisible()
  const workspace = main.getByRole("region", { name: "Unit Converter workspace" })
  await expect(workspace).toHaveAttribute("id", "unit-workspace")
  const settings = workspace.getByRole("region", { name: "Conversion settings", exact: true })
  const result = workspace.getByRole("region", { name: "Length Conversion", exact: true })
  const value = settings.getByRole("spinbutton", { name: "Value", exact: true })
  const from = settings.getByRole("combobox", { name: "From", exact: true })
  const swap = settings.getByRole("button", { name: "Swap", exact: true })
  const to = settings.getByRole("combobox", { name: "To", exact: true })

  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    const settingsBox = await settings.boundingBox()
    const resultBox = await result.boundingBox()
    expect(settingsBox).not.toBeNull()
    expect(resultBox).not.toBeNull()
    if (width < 1024) {
      expect(settingsBox!.y + settingsBox!.height).toBeLessThanOrEqual(resultBox!.y)
    } else {
      expect(settingsBox!.x + settingsBox!.width).toBeLessThanOrEqual(resultBox!.x)
    }
  }

  await expect(result.getByText("Base: meters", { exact: true })).toBeVisible()
  await expect(result.getByRole("status")).toContainText("3.2808399")
  await expect(result.locator("dt").filter({ hasText: /^Foot \(selected target unit\)$/ })).toHaveCount(1)
  await value.focus()
  for (const control of [from, swap, to]) {
    await page.keyboard.press("Tab")
    await expect(control).toBeFocused()
  }
  await page.keyboard.press("Shift+Tab")
  await page.keyboard.press("Space")
  await expect(swap).toBeFocused()
  await expect(result.getByRole("status")).toContainText("0.3048")
  await page.emulateMedia({ forcedColors: "active" })
  expect(await swap.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe("solid")
  await page.emulateMedia({ forcedColors: "none" })

  await page.setViewportSize({ width: 320, height: 900 })
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached Unit Converter can switch families and convert offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/unit-converter")))).toBe(true)
    await context.setOffline(true)
    expect((await page.goto("/unit-converter"))?.fromServiceWorker()).toBe(true)
    const workspace = page.getByRole("region", { name: "Unit Converter workspace" })
    await workspace.getByRole("button", { name: "Temperature", exact: true }).press("Enter")
    await workspace.getByRole("spinbutton", { name: "Value", exact: true }).fill("100")
    const result = workspace.getByRole("region", { name: "Temperature Conversion", exact: true })
    await expect(result.getByRole("status")).toContainText("212")
  })
})
