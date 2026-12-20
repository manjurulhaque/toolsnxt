import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test.use({ locale: "en-US" })

test("BMI Calculator preserves both unit systems, category boundaries, and incomplete input behavior", async ({ page }) => {
  const response = await page.goto("/bmi-calculator")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("BMI Calculator | Body Mass Index Calculator")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/bmi-calculator$/)
  const main = page.getByRole("main")
  const metric = main.getByRole("button", { name: "Metric", exact: true })
  const us = main.getByRole("button", { name: "U.S.", exact: true })
  const height = main.getByRole("spinbutton", { name: /^Height/ })
  const weight = main.getByRole("spinbutton", { name: /^Weight/ })
  const score = (value: string) => main.getByText(value, { exact: true })

  await expect(height).toHaveValue("170")
  await expect(weight).toHaveValue("70")
  await expect(score("24.2")).toBeVisible()
  await expect(main.getByText("53.5-72.0 kg", { exact: true })).toBeVisible()
  await height.fill("200")
  for (const [kilograms, bmi, description] of [
    ["73.96", "18.5", "Below the adult healthy weight range."],
    ["74", "18.5", "Within the adult healthy weight range."],
    ["100", "25.0", "Above the adult healthy weight range."],
    ["120", "30.0", "In the adult obesity BMI range."],
  ]) {
    await weight.fill(kilograms)
    await expect(score(bmi)).toBeVisible()
    await expect(main.getByText(description, { exact: true })).toBeVisible()
  }
  await weight.fill("-1")
  await expect(main.getByText("Enter a valid height and weight.", { exact: true })).toBeVisible()
  await expect(main.getByText("74.0-99.6 kg", { exact: true })).toBeVisible()

  await us.press("Enter")
  const feet = main.getByRole("spinbutton", { name: /^Feet/ })
  const inches = main.getByRole("spinbutton", { name: /^Inches/ })
  await expect(feet).toHaveValue("5")
  await expect(inches).toHaveValue("9")
  await expect(weight).toHaveValue("165")
  await expect(score("24.4")).toBeVisible()
  await expect(main.getByText("125-169 lb", { exact: true })).toBeVisible()
  await inches.fill("")
  await expect(score("32.2")).toBeVisible()
  await feet.fill("0")
  await expect(main.getByText("Not calculated", { exact: true })).toBeVisible()
  await expect(main.getByText("Add height", { exact: true })).toBeVisible()

  await metric.press("Enter")
  await expect(height).toHaveValue("200")
  await expect(weight).toHaveValue("-1")
  await us.press("Enter")
  await expect(feet).toHaveValue("0")
  await expect(inches).toHaveValue("")
})

test("BMI Calculator reflows and exposes its unit selection, current category, and reference table", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/bmi-calculator")
  const main = page.getByRole("main")
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("BMI Calculator")
  const workspace = main.getByRole("region", { name: "BMI Calculator workspace" })
  const settings = workspace.getByRole("region", { name: "Height and weight" })
  const result = workspace.getByRole("region", { name: "Your BMI" })
  const categories = workspace.getByRole("region", { name: "Adult BMI Categories" })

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

  const metric = settings.getByRole("button", { name: "Metric", pressed: true })
  await expect(metric).toBeVisible()
  await expect(settings.getByRole("spinbutton", { name: "Height" })).toHaveAccessibleDescription("Centimeters")
  const us = settings.getByRole("button", { name: "U.S." })
  await us.press("Space")
  await expect(us).toHaveAttribute("aria-pressed", "true")
  await expect(settings.getByRole("button", { name: "Metric" })).toHaveAttribute("aria-pressed", "false")
  const weight = settings.getByRole("spinbutton", { name: "Weight" })
  await expect(weight).toHaveAccessibleDescription("Pounds")
  await expect(result.getByRole("status")).toContainText("24.4")
  await weight.fill("185")
  await expect(result.getByRole("status")).toContainText("Above the adult healthy weight range.")
  await expect(categories.locator('[aria-current="true"]')).toContainText("Overweight")
  await weight.fill("")
  await expect(result.getByRole("status")).toContainText("Enter a valid height and weight.")
  await expect(categories.locator('[aria-current="true"]')).toHaveCount(0)

  const chart = main.getByRole("region", { name: "Adult BMI classification table" })
  await chart.focus()
  await expect(chart).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect.poll(() => chart.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
  const related = main.getByRole("navigation", { name: "Related tools" })
  expect(await related.getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href"))))
    .toEqual(["/body-weight-calculator", "/age-calculator", "/percentage-calculator"])

  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached BMI Calculator switches units and recalculates offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/bmi-calculator")))).toBe(true)
    await context.setOffline(true)

    const response = await page.goto("/bmi-calculator")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    await page.getByRole("button", { name: "U.S.", exact: true }).press("Enter")
    await page.getByRole("spinbutton", { name: "Weight" }).fill("185")
    await expect(page.getByRole("region", { name: "Your BMI" }).getByRole("status")).toContainText("27.3")
  })
})
