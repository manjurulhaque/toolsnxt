import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test.use({ locale: "en-US", timezoneId: "America/Los_Angeles" })

test("Pregnancy Due Date Calculator preserves cycle adjustments, local dates, and reset", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-07-04T02:00:00Z"))
  const response = await page.goto("/pregnancy-due-date-calculator")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("Pregnancy Due Date Calculator | Estimate Your Due Date")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/pregnancy-due-date-calculator$/)

  const main = page.getByRole("main")
  const date = main.getByLabel("First day of your last period")
  const cycle = main.getByRole("spinbutton", { name: /^Usual cycle length/ })
  const reset = main.getByRole("button", { name: "Reset dates" })
  await expect(date).toHaveValue("")
  await expect(cycle).toHaveValue("")
  await expect(reset).toBeDisabled()
  await expect(main.getByText("Enter the first day of your last period to see an estimate.")).toBeVisible()

  await date.fill("2026-05-01")
  await expect(main.locator('time[datetime="2027-02-05"]')).toHaveText("February 5, 2027")
  await expect(main.locator('time[datetime="2026-07-03"]')).toHaveText("July 3, 2026")
  await expect(main.getByText("217 days until the estimate.")).toBeVisible()

  await cycle.fill("31")
  await expect(main.locator('time[datetime="2027-02-08"]')).toHaveText("February 8, 2027")
  await expect(main.getByText("220 days until the estimate.")).toBeVisible()
  await cycle.fill("25")
  await expect(main.locator('time[datetime="2027-02-02"]')).toHaveText("February 2, 2027")
  await expect(main.getByText("214 days until the estimate.")).toBeVisible()
  await cycle.fill("28.5")
  await expect(main.getByText(/Enter a regular cycle length from 21 to 35 days/)).toBeVisible()
  await cycle.fill("31")
  await date.fill("2026-07-04")
  await expect(main.getByText("The first day of your last period must be today or earlier.")).toBeVisible()
  await date.fill("2026-07-02")
  await expect(main.getByText(/Pregnancy weeks and days are unavailable/)).toBeVisible()
  await date.fill("2025-07-03")
  await expect(main.getByText(/beyond 42 weeks/)).toBeVisible()

  await reset.press("Enter")
  await expect(date).toHaveValue("")
  await expect(cycle).toHaveValue("")
  await expect(reset).toBeDisabled()
  await date.fill("2026-05-01")
  await page.reload()
  await expect(date).toHaveValue("")
})

test("Pregnancy Due Date Calculator exposes field errors, live results, and the examples table", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-07-04T02:00:00Z"))
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/pregnancy-due-date-calculator")
  const main = page.getByRole("main")
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Pregnancy Due Date Calculator")
  const workspace = main.getByRole("region", { name: "Pregnancy Due Date Calculator workspace" })
  const settings = workspace.getByRole("region", { name: "Enter your cycle dates" })
  const result = workspace.getByRole("region", { name: "Estimated due date" })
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

  const date = settings.getByLabel("First day of your last period")
  const cycle = settings.getByRole("spinbutton", { name: "Usual cycle length (optional)" })
  const status = result.getByRole("status")
  await date.fill("2026-07-04")
  await expect(date).toHaveAttribute("aria-invalid", "true")
  await expect(date).toHaveAccessibleDescription("The first day of your last period must be today or earlier.")
  await date.fill("2026-05-01")
  await expect(date).not.toHaveAttribute("aria-invalid", "true")
  await cycle.fill("36")
  await expect(cycle).toHaveAttribute("aria-invalid", "true")
  await expect(cycle).toHaveAccessibleDescription(/Enter a regular cycle length from 21 to 35 days/)
  await expect(status).toContainText("Enter a regular cycle length from 21 to 35 days")
  await cycle.fill("31")
  await expect(cycle).not.toHaveAttribute("aria-invalid", "true")
  await expect(status).toContainText("February 8, 2027")
  await expect(result.getByText("8", { exact: true })).toBeVisible()
  await expect(result.getByText("4", { exact: true })).toBeVisible()

  const table = main.getByRole("region", { name: "Due date examples table" })
  await expect(table.getByRole("rowheader", { name: "31 days" })).toBeVisible()
  await table.focus()
  await expect(table).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect.poll(() => table.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
  const related = main.getByRole("navigation", { name: "Related tools" })
  expect(await related.getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href"))))
    .toEqual(["/blood-pressure-log", "/age-calculator", "/sleep-time-calculator"])
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached Pregnancy Due Date Calculator recalculates offline", async ({ page, context }) => {
    await page.clock.setFixedTime(new Date("2026-07-04T02:00:00Z"))
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/pregnancy-due-date-calculator")))).toBe(true)
    await context.setOffline(true)

    const response = await page.goto("/pregnancy-due-date-calculator")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    await page.getByLabel("First day of your last period").fill("2026-05-01")
    await page.getByRole("spinbutton", { name: /Usual cycle length/ }).fill("25")
    const result = page.getByRole("region", { name: "Estimated due date" })
    await expect(result.getByRole("status")).toContainText("February 2, 2027")
    await page.getByRole("button", { name: "Reset dates" }).press("Enter")
    await expect(result.getByRole("status")).toContainText("Enter the first day of your last period")
  })
})
