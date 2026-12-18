import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test.use({ locale: "en-US" })

test.describe("with a browser locale that formats dollars differently", () => {
  test.use({ locale: "en-IN" })

  test("Loan Calculator hydrates with localized currency and preserves the saved theme", async ({ page }) => {
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    await page.addInitScript(() => localStorage.setItem("webtools_theme", "dark"))
    await page.goto("/loan-calculator")
    const expected = await page.evaluate(() => new Intl.NumberFormat(undefined, {
      style: "currency", currency: "USD", maximumFractionDigits: 0,
    }).format(568861))
    await expect(page.getByText(expected, { exact: true })).toBeVisible()
    await expect(page.locator("html")).toHaveAttribute("data-site-theme", "dark")
    expect(errors).toEqual([])
  })
})

test("Loan Calculator preserves monthly payment, extra-payment savings, and amortization rows", async ({ page }) => {
  const response = await page.goto("/loan-calculator")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("Loan Calculator | Monthly Payment, Interest and Amortization")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/loan-calculator$/)
  const main = page.getByRole("main")
  const amount = main.getByRole("spinbutton", { name: /Loan Amount/ })
  const rate = main.getByRole("spinbutton", { name: /Interest Rate/ })
  const term = main.getByRole("spinbutton", { name: /Loan Term/ })
  const extra = main.getByRole("spinbutton", { name: /Extra Monthly/ })
  const table = main.getByRole("table", { name: /Amortization preview/ })
  const stat = (label: string, value: string) =>
    main.locator("div").filter({ hasText: new RegExp("^" + label + "\\s*" + value.replace("$", "\\$") + "$") }).first()
  const row = (month: number) => table.getByRole("row").filter({ has: page.getByRole("rowheader", { name: String(month), exact: true }) })
  await expect(amount).toHaveValue("250000")
  await expect(rate).toHaveValue("6.5")
  await expect(term).toHaveValue("30")
  await expect(extra).toHaveValue("0")
  await expect(main.getByText("$1,580", { exact: true })).toBeVisible()
  await expect(stat("Total Interest", "$318,861")).toBeVisible()
  await expect(stat("Total Paid", "$568,861")).toBeVisible()
  await expect(stat("Payoff Time", "30 yr")).toBeVisible()
  await expect(row(1).getByRole("cell")).toHaveText(["$226", "$1,354", "$249,774"])
  await expect(row(360).getByRole("cell").last()).toHaveText("$0")

  await extra.fill("200")
  await expect(main.getByText("$1,580", { exact: true })).toBeVisible()
  await expect(stat("Interest Saved", "$97,618")).toBeVisible()
  await expect(stat("Payoff Time", "22 yr 1 mo")).toBeVisible()
  await expect(stat("Total Interest", "$221,243")).toBeVisible()
  await expect(row(265).getByRole("cell").last()).toHaveText("$0")

  await main.getByRole("button", { name: "5-Yr Auto ($30k)", exact: true }).press("Enter")
  await expect(amount).toHaveValue("30000")
  await expect(rate).toHaveValue("6.2")
  await expect(term).toHaveValue("5")
  await expect(extra).toHaveValue("0")
  await amount.fill("12000")
  await rate.fill("0")
  await term.fill("1")
  await expect(main.getByText("$1,000", { exact: true }).first()).toBeVisible()
  await expect(stat("Total Interest", "$0")).toBeVisible()
  await extra.fill("500")
  await expect(stat("Payoff Time", "8 mo")).toBeVisible()
  await expect(row(8).getByRole("cell")).toHaveText(["$1,500", "$0", "$0"])

  await rate.fill("-1")
  await expect(stat("Payoff Time", "Not calculated")).toBeVisible()
  await expect(table.getByText("Schedule rows will appear after valid loan details are entered.")).toBeVisible()
  await rate.fill("")
  await expect(stat("Payoff Time", "8 mo")).toBeVisible()
})

test("Loan Calculator reflows and exposes the live payment and keyboard-scrollable schedule", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/loan-calculator")
  const main = page.getByRole("main")
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Loan Calculator")
  const workspace = main.getByRole("region", { name: "Loan Calculator workspace" })
  const settings = workspace.getByRole("region", { name: "Loan details" })
  const result = workspace.getByRole("region", { name: "Monthly Payment" })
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

  const extra = settings.getByRole("spinbutton", { name: "Extra Monthly" })
  await expect(extra).toHaveAccessibleDescription("US dollars")
  await expect(settings.getByRole("spinbutton", { name: "Interest Rate" })).toHaveAccessibleDescription("Percent per year")
  await expect(result.getByRole("status")).toContainText("$1,580")
  await extra.fill("200")
  await expect(result.getByRole("status")).toContainText("$200 extra is applied to principal")

  const schedule = workspace.getByRole("region", { name: "Amortization schedule table" })
  await extra.press("Tab")
  await expect(schedule).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect.poll(() => schedule.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)

  const related = main.getByRole("navigation", { name: "Related tools" })
  expect(await related.getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href"))))
    .toEqual(["/percentage-calculator", "/scientific-calculator", "/unit-converter"])
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached Loan Calculator recalculates after an offline navigation", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/loan-calculator")))).toBe(true)
    await context.setOffline(true)

    const response = await page.goto("/loan-calculator")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    await page.getByRole("spinbutton", { name: "Extra Monthly" }).fill("200")
    const result = page.getByRole("region", { name: "Monthly Payment" })
    await expect(result.getByRole("status")).toContainText("$200 extra is applied to principal")
    await expect(result.getByText("$97,618", { exact: true })).toBeVisible()
  })
})
