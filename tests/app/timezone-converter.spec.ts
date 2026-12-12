import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test.use({ locale: "en-US", timezoneId: "UTC" })

test("Time Zone Converter preserves local defaults, rollover, swap, and seasonal offsets", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2024-07-15T12:00:00Z"))
  const response = await page.goto("/timezone-converter")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("Time Zone Converter | World Clock and UTC Converter")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/timezone-converter$/)

  const source = page.getByLabel("Source date and time", { exact: true })
  const from = page.getByRole("combobox", { name: "From", exact: true })
  const to = page.getByRole("combobox", { name: "To", exact: true })
  await expect(source).toHaveValue("2024-07-15T12:00")
  await expect(from).toHaveValue("UTC")
  await expect(to).toHaveValue("Asia/Kolkata")
  await expect(page.getByText("+5h 30m", { exact: true })).toBeVisible()
  await expect(page.getByText("UTC+05:30", { exact: true })).toBeVisible()

  await source.fill("2024-07-15T23:45")
  await expect(page.getByText("Tue, Jul 16, 5:15 AM", { exact: true }).first()).toBeVisible()
  await page.getByRole("button", { name: "Swap", exact: true }).press("Enter")
  await expect(from).toHaveValue("Asia/Kolkata")
  await expect(to).toHaveValue("UTC")
  await expect(source).toHaveValue("2024-07-16T05:15")
  await expect(page.getByText("-5h 30m", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "Swap", exact: true }).press("Enter")
  await expect(source).toHaveValue("2024-07-15T23:45")

  await to.fill("new york")
  await expect(page.getByRole("option", { name: "America/New York", exact: true })).toBeVisible()
  await to.press("ArrowDown")
  await to.press("Enter")
  await expect(to).toHaveValue("America/New York")
  await expect(page.getByText("UTC-04:00", { exact: true })).toBeVisible()
  await source.fill("2024-01-15T12:00")
  await expect(page.getByText("UTC-05:00", { exact: true })).toBeVisible()
  await expect(page.getByText("Mon, Jan 15, 7:00 AM", { exact: true }).first()).toBeVisible()

  await source.fill("")
  await expect(page.getByText("Pick a valid time", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "Use Current Time", exact: true }).press("Enter")
  await expect(source).toHaveValue("2024-07-15T12:00")
  await expect(page.getByText("Mon, Jul 15, 8:00 AM", { exact: true }).first()).toBeVisible()
})

test("the converter reflows and exposes its search, validation, and live output", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/timezone-converter")
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Time Zone Converter")
  const workspace = main.getByRole("region", { name: "Time Zone Converter workspace" })
  const settings = workspace.getByRole("region", { name: "Conversion settings" })
  const result = workspace.getByRole("region", { name: "Converted Time" })
  const from = settings.getByRole("combobox", { name: "From", exact: true })
  const to = settings.getByRole("combobox", { name: "To", exact: true })
  await expect(to).toHaveValue("Asia/Kolkata")

  for (const width of [320, 768, 1280]) {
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

  await from.focus()
  await page.keyboard.press("Tab")
  await expect(settings.getByRole("button", { name: "Swap" })).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(to).toBeFocused()
  await to.fill("no matching city")
  await expect(settings.getByRole("status")).toHaveText("No matching options.")
  await to.press("Escape")
  await expect(to).toBeFocused()
  await expect(to).toHaveValue("Asia/Kolkata")
  await expect(to).toHaveAttribute("aria-expanded", "false")
  await expect(result.locator("dt").filter({ hasText: /^Asia\/Kolkata \(selected target time zone\)$/ })).toHaveCount(1)

  const source = settings.getByLabel("Source date and time", { exact: true })
  const status = result.getByRole("status")
  await source.fill("")
  await expect(source).toHaveAttribute("aria-invalid", "true")
  await expect(source).toHaveAccessibleDescription("Enter a valid source date and time.")
  await expect(status).toContainText("Pick a valid time")
  await source.fill("2024-07-15T23:45")
  await expect(source).not.toHaveAttribute("aria-invalid", "true")
  await expect(status).toContainText("Tue, Jul 16, 5:15 AM")

  const related = main.getByRole("navigation", { name: "Related tools" })
  expect(await related.getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href"))))
    .toEqual(["/age-calculator", "/sleep-time-calculator", "/countdown-timer"])
  await expect(related.getByRole("link", { name: "Sleep Time Calculator" })).toBeVisible()
  await page.setViewportSize({ width: 320, height: 900 })
  await to.fill("new york")
  await expect(to).toHaveAttribute("aria-expanded", "true")
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached converter still converts times offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/timezone-converter")))).toBe(true)
    await context.setOffline(true)

    const response = await page.goto("/timezone-converter")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    const source = page.getByLabel("Source date and time", { exact: true })
    await expect(source).not.toHaveValue("")
    await source.fill("2024-07-15T23:45")
    const result = page.getByRole("region", { name: "Converted Time" })
    await expect(result.getByRole("status")).toContainText("Tue, Jul 16, 5:15 AM")
  })
})
