import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test.use({ locale: "en-US" })

test("Body Weight Calculator preserves unit inputs, formula comparisons, and invalid heights", async ({ page }) => {
  const response = await page.goto("/body-weight-calculator")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("Body Weight Calculator | Ideal and Healthy Weight")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/body-weight-calculator$/)

  const main = page.getByRole("main")
  const height = main.getByRole("spinbutton", { name: /^Height/ })
  const feet = main.getByRole("spinbutton", { name: /^Feet/ })
  const inches = main.getByRole("spinbutton", { name: /^Inches/ })
  const value = (text: string) => main.getByText(text, { exact: true })
  await expect(height).toHaveValue("170")
  for (const text of ["62.2 kg", "53.5 kg-72.0 kg", "61.4 kg", "60.8 kg", "62.5 kg", "64.2 kg"]) {
    await expect(value(text)).toBeVisible()
  }
  await height.fill("")
  await expect(value("Enter a valid height.")).toBeVisible()
  await expect(value("Add height")).toBeVisible()
  await expect(value("Formula results will appear after you enter a valid height.")).toBeVisible()

  await main.getByRole("button", { name: "U.S.", exact: true }).press("Enter")
  await expect(feet).toHaveValue("5")
  await expect(inches).toHaveValue("7")
  await main.getByRole("button", { name: "Male", exact: true }).press("Enter")
  await expect(value("145 lb").first()).toBeVisible()
  for (const text of ["118 lb-159 lb", "146 lb", "141 lb", "147 lb"]) {
    await expect(value(text)).toBeVisible()
  }
  await feet.fill("4")
  await inches.fill("11")
  for (const text of ["114 lb", "110 lb", "115 lb", "124 lb", "106 lb"]) {
    await expect(value(text)).toBeVisible()
  }
  await main.getByRole("button", { name: "Metric", exact: true }).press("Enter")
  await expect(height).toHaveValue("")
  await height.fill("-1")
  await expect(value("Enter a valid height.")).toBeVisible()
  await main.getByRole("button", { name: "U.S.", exact: true }).press("Enter")
  await expect(feet).toHaveValue("4")
  await expect(inches).toHaveValue("11")
  await expect(value("114 lb")).toBeVisible()
})

test("Body Weight Calculator reflows and exposes selection, results, and the formula table", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/body-weight-calculator")
  const main = page.getByRole("main")
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Body Weight Calculator")
  const workspace = main.getByRole("region", { name: "Body Weight Calculator workspace" })
  const settings = workspace.getByRole("region", { name: "Calculator settings" })
  const result = workspace.getByRole("region", { name: "Estimated Body Weight" })
  for (const width of [1280, 768, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    const settingsBox = (await settings.boundingBox())!
    const resultBox = (await result.boundingBox())!
    if (width < 1024) {
      expect(settingsBox.y + settingsBox.height).toBeLessThanOrEqual(resultBox.y)
    } else {
      expect(settingsBox.x + settingsBox.width).toBeLessThanOrEqual(resultBox.x)
    }
  }

  await expect(settings.getByRole("spinbutton", { name: "Height" })).toHaveAccessibleDescription("Centimeters")
  const units = settings.getByRole("group", { name: "Unit system" })
  const sex = settings.getByRole("group", { name: "Formula sex" })
  await expect(units.getByRole("button", { name: "Metric", pressed: true })).toBeVisible()
  await expect(sex.getByRole("button", { name: "Female", pressed: true })).toBeVisible()
  await units.getByRole("button", { name: "U.S." }).press("Space")
  await expect(units.getByRole("button", { name: "U.S.", pressed: true })).toBeFocused()
  const male = sex.getByRole("button", { name: "Male", exact: true })
  await male.press("Enter")
  await expect(male).toHaveAttribute("aria-pressed", "true")
  await expect(male).toBeFocused()
  await expect(result.getByRole("status")).toContainText("145 lb")
  const comparison = workspace.getByRole("region", { name: "Comparison" })
  await expect(comparison.getByText("Devine", { exact: true })).toBeVisible()
  await expect(comparison.getByText("146 lb", { exact: true })).toBeVisible()

  const chart = main.getByRole("region", { name: "Body weight formula table" })
  await expect(chart.getByRole("rowheader", { name: "Devine" })).toBeVisible()
  await chart.focus()
  await expect(chart).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect.poll(() => chart.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
  const related = main.getByRole("navigation", { name: "Related tools" })
  expect(await related.getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href"))))
    .toEqual(["/bmi-calculator", "/creatinine-clearance-calculator", "/age-calculator"])

  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached Body Weight Calculator updates formulas offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/body-weight-calculator")))).toBe(true)
    await context.setOffline(true)

    const response = await page.goto("/body-weight-calculator")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    await page.getByRole("button", { name: "U.S.", exact: true }).press("Enter")
    await page.getByRole("button", { name: "Male", exact: true }).press("Enter")
    const result = page.getByRole("region", { name: "Estimated Body Weight" })
    await expect(result.getByRole("status")).toContainText("145 lb")
    await page.getByRole("spinbutton", { name: "Inches" }).fill("0")
    await expect(result.getByRole("status")).toContainText("114 lb")
  })
})
