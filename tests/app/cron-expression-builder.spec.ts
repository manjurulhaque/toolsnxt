import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test.use({ locale: "en-US", timezoneId: "UTC" })

test("Cron Expression Builder preserves presets, field limits, validation, run previews, and copying", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2031-01-02T09:20:30Z"))
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (value: string) => { document.body.dataset.copiedCron = value } },
    })
  })
  const response = await page.goto("/cron-expression-builder")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("Cron Expression Builder | Create Five-Field Cron Schedules")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/cron-expression-builder$/)
  const main = page.getByRole("main")
  const output = main.getByLabel("Generated cron expression")
  const button = (name: string) => main.getByRole("button", { name, exact: true })
  await expect(button("Daily")).toHaveAttribute("aria-pressed", "true")
  await expect(output).toHaveText("30 9 * * *")
  await button("Every Minute").press("Enter")
  await expect(output).toHaveText("* * * * *")
  await expect(main.getByText("Runs every minute.", { exact: true })).toBeVisible()
  const nextMinute = await page.evaluate(() => new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" })
    .format(new Date("2031-01-02T09:21:00Z")))
  await expect(main.getByText(nextMinute, { exact: true })).toBeVisible()

  await button("Hourly").press("Enter")
  await main.getByRole("spinbutton", { name: "Minute", exact: true }).fill("80")
  await expect(output).toHaveText("59 * * * *")
  await button("Weekly").press("Enter")
  await main.getByRole("combobox", { name: "Weekday" }).selectOption("5")
  await expect(output).toHaveText("59 9 * * 5")
  await button("Monthly").press("Enter")
  await main.getByRole("spinbutton", { name: "Day of month" }).fill("0")
  await expect(output).toHaveText("59 9 1 * *")

  await button("Custom").press("Enter")
  const custom = main.getByRole("textbox", { name: "Custom expression" })
  await expect(output).toHaveText("*/15 9-17 * * 1-5")
  await expect(main.getByText("Upcoming run preview appears for supported simple expressions.")).toBeVisible()
  await custom.fill("60 9 * * *")
  await expect(main.getByRole("status")).toContainText("Field 1 is out of range or unsupported.")
  await button("Copy Cron").press("Enter")
  await expect(page.locator("body")).not.toHaveAttribute("data-copied-cron", /./)
  await custom.fill("  15 10 * * 4  ")
  await expect(output).toHaveText("15 10 * * 4")
  await button("Copy Cron").press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-copied-cron", "15 10 * * 4")
  await button("Load Sample").press("Enter")
  await expect(output).toHaveText("30 9 * * *")
})

test("cron workspace initializes browser-time previews and associates validation with the custom field", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2031-01-02T09:20:30Z"))
  await page.addInitScript(() => {
    localStorage.setItem("webtools_text_size", "xlarge")
    let attempts = 0
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          if (++attempts === 1) throw new Error("Permission denied")
          document.body.dataset.copiedCron = value
        },
      },
    })
  })
  const pageErrors: string[] = []
  page.on("pageerror", (error) => pageErrors.push(error.message))
  await page.goto("/cron-expression-builder")
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Cron Expression Builder")
  const workspace = main.getByRole("region", { name: "Cron Expression Builder workspace" })
  const settings = workspace.getByRole("region", { name: "Schedule settings" })
  const result = workspace.getByRole("region", { name: "Generated Expression" })
  await expect(result.getByRole("listitem")).toHaveCount(5)
  const firstRun = await page.evaluate(() => new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" })
    .format(new Date("2031-01-02T09:30:00Z")))
  await expect(result.getByRole("listitem").first()).toHaveText(firstRun)

  await settings.getByRole("button", { name: "Custom", exact: true }).press("Enter")
  const custom = settings.getByRole("textbox", { name: "Custom expression" })
  await custom.fill("9".repeat(180))
  await expect(custom).toHaveAttribute("aria-invalid", "true")
  await expect(custom).toHaveAccessibleDescription("Use a standard five-field cron expression.")
  await expect(result.getByRole("status")).toHaveText("Use a standard five-field cron expression.")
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

  await page.setViewportSize({ width: 320, height: 900 })
  await custom.fill("15 10 * * 4")
  await expect(custom).not.toHaveAttribute("aria-invalid", "true")
  await expect(result.getByText("Valid cron", { exact: true })).toBeVisible()
  const copy = result.getByRole("button", { name: "Copy Cron", exact: true })
  await copy.press("Enter")
  await expect(result.getByRole("status")).toHaveText("Copy failed. Select the expression and copy it manually.")
  await copy.press("Enter")
  await expect(result.getByRole("status")).toHaveText("Cron expression copied.")
  await expect(page.locator("body")).toHaveAttribute("data-copied-cron", "15 10 * * 4")
  const diagram = main.getByRole("region", { name: "Cron field diagram" })
  await diagram.focus()
  await expect(diagram).toBeFocused()
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
  expect(pageErrors).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow", timezoneId: "Asia/Kolkata" })

  test("the cached builder previews local runs offline", async ({ page, context }) => {
    await page.clock.setFixedTime(new Date("2031-01-02T09:20:30Z"))
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/cron-expression-builder")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/cron-expression-builder")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    await page.getByRole("button", { name: "Every Minute", exact: true }).press("Enter")
    await expect(page.getByLabel("Generated cron expression")).toHaveText("* * * * *")
    const result = page.getByRole("region", { name: "Generated Expression" })
    await expect(result.getByRole("listitem").first()).toHaveText(/2:51\sPM$/)
  })
})
