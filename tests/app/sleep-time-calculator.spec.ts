import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test.use({ locale: "en-US" })

test("Sleep Calculator preserves both modes, all cycle options, and midnight rollover", async ({ page }) => {
  const response = await page.goto("/sleep-time-calculator")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("Sleep Time Calculator | Bedtime and Wake-Up Times")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/sleep-time-calculator$/)

  const main = page.getByRole("main")
  const time = main.locator('input[type="time"]')
  const delay = main.getByRole("spinbutton", { name: "Minutes to fall asleep" })
  const cycle = (label: string) => main.getByText(label, { exact: true }).locator("..")
  const wake = main.getByRole("button", { name: "Wake Up At" })
  const sleep = main.getByRole("button", { name: "Sleep At" })
  const suggested = (time: string) => main.getByText(time, { exact: true }).first()
  await expect(time).toHaveValue("07:00")
  await expect(delay).toHaveValue("15")
  await expect(suggested("23:15")).toBeVisible()
  for (const [label, clock] of [
    ["3 cycles / 4h 30m", "02:15"],
    ["4 cycles / 6h", "00:45"],
    ["5 cycles / 7h 30m", "23:15"],
    ["6 cycles / 9h", "21:45"],
  ]) {
    await expect(cycle(label).getByText(clock, { exact: true })).toBeVisible()
  }

  await sleep.press("Enter")
  await expect(time).toHaveAccessibleName("Bedtime")
  await expect(time).toHaveValue("07:00")
  await expect(suggested("14:45")).toBeVisible()
  await time.fill("23:30")
  await expect(suggested("07:15")).toBeVisible()
  await delay.fill("30.9")
  await expect(suggested("07:30")).toBeVisible()
  await delay.fill("-10")
  await expect(suggested("07:00")).toBeVisible()
  await delay.fill("")
  await expect(suggested("07:00")).toBeVisible()
  await time.fill("")
  await expect(suggested("07:30")).toBeVisible()
  await wake.press("Enter")
  await expect(time).toHaveAccessibleName("Wake-up time")
  await expect(time).toHaveValue("")
  await expect(suggested("16:30")).toBeVisible()

  await page.reload()
  await expect(time).toHaveValue("07:00")
  await expect(delay).toHaveValue("15")
  await expect(suggested("23:15")).toBeVisible()
})

test("Sleep Calculator exposes the selected mode, live suggestion, and keyboard-scrollable table", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/sleep-time-calculator")
  const main = page.getByRole("main")
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Sleep Time Calculator")
  const workspace = main.getByRole("region", { name: "Sleep Time Calculator workspace" })
  const settings = workspace.getByRole("region", { name: "Sleep schedule" })
  const bootResult = workspace.getByRole("region", { name: "Suggested Bedtimes" })
  for (const width of [1280, 768, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    const settingsBox = (await settings.boundingBox())!
    const resultBox = (await bootResult.boundingBox())!
    if (width < 1024) {
      expect(settingsBox.y + settingsBox.height).toBeLessThanOrEqual(resultBox.y)
    } else {
      expect(settingsBox.x + settingsBox.width).toBeLessThanOrEqual(resultBox.x)
    }
  }

  const modes = settings.getByRole("group", { name: "Planning mode" })
  const wake = modes.getByRole("button", { name: "Wake Up At" })
  const sleep = modes.getByRole("button", { name: "Sleep At" })
  await expect(wake).toHaveAttribute("aria-pressed", "true")
  await expect(bootResult.getByRole("status")).toContainText("23:15")
  await sleep.press("Space")
  await expect(sleep).toBeFocused()
  await expect(sleep).toHaveAttribute("aria-pressed", "true")
  await expect(wake).toHaveAttribute("aria-pressed", "false")
  await settings.getByLabel("Bedtime").fill("23:30")
  const result = workspace.getByRole("region", { name: "Suggested Wake Times" })
  await expect(result.getByRole("status")).toContainText("07:15")
  const cycles = workspace.getByRole("region", { name: "Sleep Cycle Options" })
  await expect(cycles.locator('[aria-current="true"]')).toContainText("5 cycles / 7h 30m")
  await expect(cycles.locator('[aria-current="true"]')).toContainText("07:15")

  const table = main.getByRole("region", { name: "Sleep duration reference table" })
  await expect(table.getByRole("rowheader", { name: "Teenagers, 13-17 years" })).toBeVisible()
  await table.focus()
  await expect(table).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect.poll(() => table.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
  const related = main.getByRole("navigation", { name: "Related tools" })
  expect(await related.getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href"))))
    .toEqual(["/age-calculator", "/bmi-calculator", "/interval-timer"])
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached Sleep Calculator changes modes and calculates offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/sleep-time-calculator")))).toBe(true)
    await context.setOffline(true)

    const response = await page.goto("/sleep-time-calculator")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    await page.getByRole("button", { name: "Sleep At" }).press("Enter")
    await page.getByLabel("Bedtime").fill("23:00")
    await page.getByRole("spinbutton", { name: "Minutes to fall asleep" }).fill("30")
    const result = page.getByRole("region", { name: "Suggested Wake Times" })
    await expect(result.getByRole("status")).toContainText("07:00")
  })
})
