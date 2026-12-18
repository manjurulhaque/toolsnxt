import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test.use({ locale: "en-US", timezoneId: "UTC" })

test.describe("with a local calendar date", () => {
  test.use({ timezoneId: "America/Los_Angeles" })

  test("Age Calculator hydrates with the local date and preserves the saved theme", async ({ page }) => {
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    await page.clock.setFixedTime(new Date("2028-03-01T02:00:00Z"))
    await page.addInitScript(() => localStorage.setItem("webtools_theme", "dark"))
    await page.goto("/age-calculator")
    await expect(page.getByLabel("Age on", { exact: true })).toHaveValue("2028-02-29")
    await page.getByLabel("Date of birth", { exact: true }).fill("2000-02-29")
    await expect(page.getByText("28y 0m 0d", { exact: true })).toBeVisible()
    await expect(page.getByText("Next birthday: Feb 29, 2028", { exact: true })).toBeVisible()
    await expect(page.locator("html")).toHaveAttribute("data-site-theme", "dark")
    expect(errors).toEqual([])
  })
})

test("Age Calculator preserves calendar age, totals, validation, and Use Today", async ({ page }) => {
  const response = await page.goto("/age-calculator")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("Age Calculator | Exact Age by Date of Birth")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/age-calculator$/)
  const birth = page.getByLabel("Date of birth", { exact: true })
  const asOf = page.getByLabel("Age on", { exact: true })
  await expect(birth).toHaveValue("2000-01-01")

  await birth.fill("2000-02-29")
  await asOf.fill("2023-02-28")
  await expect(page.getByText("23y 0m 0d", { exact: true })).toBeVisible()
  await expect(page.getByText("Next birthday: Feb 28, 2023", { exact: true })).toBeVisible()
  await expect(page.getByText("8,400", { exact: true })).toBeVisible()
  await expect(page.getByText("1,200", { exact: true })).toBeVisible()

  await birth.fill("2024-01-31")
  await asOf.fill("2024-03-01")
  await expect(page.getByText("0y 1m 1d", { exact: true })).toBeVisible()
  await expect(page.getByText("Next birthday: Jan 31, 2025", { exact: true })).toBeVisible()
  await asOf.fill("2024-01-30")
  await expect(page.getByText("Birth date must be on or before the age-on date.", { exact: true }).first()).toBeVisible()
  await birth.fill("")
  await expect(page.getByText("--", { exact: true }).first()).toBeVisible()
  await birth.fill("2000-01-01")
  const today = await page.evaluate(() => new Date().toISOString().slice(0, 10))
  await page.getByRole("button", { name: "Use Today", exact: true }).press("Enter")
  await expect(asOf).toHaveValue(today)
})

test("Age Calculator reflows and exposes native controls and live results", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/age-calculator")
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Age Calculator")

  const workspace = main.getByRole("region", { name: "Age Calculator workspace" })
  const controls = workspace.getByRole("region", { name: "Dates", exact: true })
  const result = workspace.getByRole("region", { name: "Exact Age", exact: true })
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    const controlsBox = (await controls.boundingBox())!
    const resultBox = (await result.boundingBox())!
    if (width < 1024) {
      expect(controlsBox.y + controlsBox.height).toBeLessThanOrEqual(resultBox.y)
    } else {
      expect(controlsBox.x + controlsBox.width).toBeLessThanOrEqual(resultBox.x)
    }
  }

  const birth = controls.getByLabel("Date of birth", { exact: true })
  const asOf = controls.getByLabel("Age on", { exact: true })
  const status = result.getByRole("status")
  await birth.fill("2024-03-01")
  await asOf.fill("2024-01-31")
  await expect(birth).toHaveAttribute("aria-invalid", "true")
  await expect(birth).toHaveAccessibleDescription("Birth date must be on or before the age-on date.")
  await expect(status).toContainText("Birth date must be on or before the age-on date.")
  await birth.fill("2024-01-31")
  await expect(birth).not.toHaveAttribute("aria-invalid", "true")
  await expect(status).toContainText("0y 0m 0d")
  await expect(result.getByRole("heading", { name: "Time Summary", level: 3 })).toBeVisible()

  const related = main.getByRole("navigation", { name: "Related tools" })
  expect(await related.getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href"))))
    .toEqual(["/countdown-timer", "/timezone-converter", "/stopwatch"])
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached Age Calculator still calculates after an offline navigation", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/age-calculator")))).toBe(true)
    await context.setOffline(true)

    const response = await page.goto("/age-calculator")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    await page.getByLabel("Date of birth", { exact: true }).fill("2000-02-29")
    await page.getByLabel("Age on", { exact: true }).fill("2023-02-28")
    const result = page.getByRole("region", { name: "Exact Age", exact: true })
    await expect(result.getByRole("status")).toContainText("23y 0m 0d")
  })
})
