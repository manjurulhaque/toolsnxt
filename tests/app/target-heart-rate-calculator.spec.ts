import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("Target Heart Rate Calculator preserves endpoints, age validation, and reset", async ({ page }) => {
  const response = await page.goto("/target-heart-rate-calculator")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("Target Heart Rate Calculator | Exercise Zones by Age")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/target-heart-rate-calculator$/)

  const main = page.getByRole("main")
  const age = main.getByRole("spinbutton", { name: /^Age in completed years/ })
  const reset = main.getByRole("button", { name: "Reset age" })
  const status = main.getByRole("status")
  await expect(age).toHaveValue("")
  await expect(reset).toBeDisabled()
  await expect(status).toContainText("Enter your age to see both exercise ranges.")

  for (const [input, maximum, moderate, vigorous] of [
    ["55", "165 bpm", "83–116 bpm", "116–140 bpm"],
    ["70", "150 bpm", "75–105 bpm", "105–128 bpm"],
    ["18", "202 bpm", "101–141 bpm", "141–172 bpm"],
    ["120", "100 bpm", "50–70 bpm", "70–85 bpm"],
  ]) {
    await age.fill(input)
    await expect(status).toContainText(maximum)
    await expect(status).toContainText(moderate)
    await expect(status).toContainText(vigorous)
  }

  for (const invalid of ["17", "121", "40.5", "1e2"]) {
    await age.fill(invalid)
    await expect(status).toHaveText("Enter a whole age from 18 to 120 years.")
  }
  await reset.press("Enter")
  await expect(age).toHaveValue("")
  await expect(reset).toBeDisabled()
  await expect(status).toContainText("Enter your age to see both exercise ranges.")
  await age.fill("55")
  await page.reload()
  await expect(age).toHaveValue("")
})

test("Target Heart Rate Calculator reflows and exposes the live ranges, field error, and examples", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/target-heart-rate-calculator")
  const main = page.getByRole("main")
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Target Heart Rate Calculator")
  const workspace = main.getByRole("region", { name: "Target Heart Rate Calculator workspace" })
  const settings = workspace.getByRole("region", { name: "Your age" })
  const result = workspace.getByRole("region", { name: "Target heart rate zones" })
  const age = settings.getByRole("spinbutton", { name: "Age in completed years" })
  const status = result.getByRole("status")
  await age.fill("17")
  await expect(age).toHaveAttribute("aria-invalid", "true")
  await expect(age).toHaveAccessibleDescription("Enter a whole age from 18 to 120 years.")
  await expect(status).toContainText("Enter a whole age from 18 to 120 years.")
  await age.fill("55")
  await expect(age).not.toHaveAttribute("aria-invalid", "true")
  await expect(status).toContainText("83–116 bpm")
  await expect(status).toContainText("116–140 bpm")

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
  const tick85 = (await result.getByText("85%", { exact: true }).boundingBox())!
  const tick100 = (await result.getByText("100%", { exact: true }).boundingBox())!
  expect(tick100.y + tick100.height).toBeLessThanOrEqual(tick85.y)
  const table = main.getByRole("region", { name: "Target heart rate examples table" })
  await expect(table.getByRole("rowheader", { name: "40", exact: true })).toBeVisible()
  await table.focus()
  await expect(table).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect.poll(() => table.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
  const related = main.getByRole("navigation", { name: "Related tools" })
  expect(await related.getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href"))))
    .toEqual(["/blood-pressure-log", "/bmi-calculator", "/sleep-time-calculator"])

  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached Target Heart Rate Calculator recalculates offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/target-heart-rate-calculator")))).toBe(true)
    await context.setOffline(true)

    const response = await page.goto("/target-heart-rate-calculator")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    const result = page.getByRole("region", { name: "Target heart rate zones" }).getByRole("status")
    await page.getByRole("spinbutton", { name: "Age in completed years" }).fill("70")
    await expect(result).toContainText("105–128 bpm")
    await page.getByRole("button", { name: "Reset age" }).press("Enter")
    await expect(result).toContainText("Enter your age to see both exercise ranges.")
  })
})
