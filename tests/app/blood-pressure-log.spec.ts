import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

test.use({ locale: "en-US", timezoneId: "UTC" })

const storageKey = "webtools_blood_pressure_readings_v1"
const now = new Date("2026-12-10T12:30:00Z")

async function fillReading(page: Page, date: string, systolic: string, diastolic: string, pulse = "", notes = "") {
  await page.getByLabel("Date and time").fill(date)
  await page.getByRole("spinbutton", { name: /^Systolic/ }).fill(systolic)
  await page.getByRole("spinbutton", { name: /^Diastolic/ }).fill(diastolic)
  await page.getByRole("spinbutton", { name: /^Pulse/ }).fill(pulse)
  await page.getByRole("textbox", { name: /^Notes/ }).fill(notes)
}

test("Blood Pressure Log preserves validation, saved readings, trends, and the print report", async ({ page }) => {
  await page.clock.setFixedTime(now)
  const response = await page.goto("/blood-pressure-log")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("Blood Pressure Log | Track Home Readings & Print a Summary")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/blood-pressure-log$/)

  const main = page.getByRole("main")
  const button = (name: string) => main.getByRole("button", { name, exact: true })
  const history = main.getByRole("table", { name: "Blood pressure readings, most recent first" })
  await expect(main.getByText("Your readings will appear here.")).toBeVisible()
  await expect(main.getByLabel("Date and time")).toHaveValue("2026-12-10T12:30")
  await fillReading(page, "2026-12-10T13:00", "120", "78")
  await button("Save reading").press("Enter")
  await expect(main.getByRole("alert")).toContainText("The time must be now or earlier.")
  await expect(history).toHaveCount(0)

  await fillReading(page, "2026-12-10T09:00", "120", "78", "64", "  Before breakfast  ")
  await button("Save reading").press("Enter")
  await expect(main.getByText("Reading added.", { exact: true })).toBeVisible()
  await fillReading(page, "2026-12-09T10:00", "132", "88")
  await button("Save reading").click()
  await expect(main.getByText("126 / 83 mmHg", { exact: true })).toBeVisible()
  await expect(main.getByText("64 bpm", { exact: true })).toBeVisible()
  await fillReading(page, "2026-12-03T11:00", "140", "90", "80", "Older reading")
  await button("Save reading").click()
  await expect(history.getByRole("row")).toHaveCount(4)
  await expect(main.getByText("126 / 83 mmHg", { exact: true })).toBeVisible()
  const trend = main.getByRole("img", { name: /Daily systolic and diastolic averages/ })
  await expect(trend).toHaveAccessibleDescription(/Dec 9: systolic 132.0, diastolic 88.0.*Dec 10: systolic 120.0, diastolic 78.0/)
  const persisted = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), storageKey)
  expect(persisted).toHaveLength(3)
  expect(persisted[0]).toMatchObject({ systolic: 120, diastolic: 78, pulse: 64, notes: "Before breakfast" })
  expect(persisted[1].pulse).toBeNull()

  await page.reload()
  await expect(history.getByRole("row")).toHaveCount(4)
  await history.getByRole("button", { name: /Edit reading/ }).first().press("Enter")
  await expect(main.getByLabel("Date and time")).toBeFocused()
  await expect(main.getByRole("textbox", { name: /^Notes/ })).toHaveValue("Before breakfast")
  await button("Cancel edit").click()
  await history.getByRole("button", { name: /Edit reading/ }).first().click()
  await main.getByRole("spinbutton", { name: /^Systolic/ }).fill("124")
  await button("Save changes").click()
  await expect(main.getByText("128 / 83 mmHg", { exact: true })).toBeVisible()
  await expect(main.getByText("Reading updated.", { exact: true })).toBeVisible()

  await page.evaluate(() => {
    window.print = () => document.body.setAttribute("data-test-printed", "true")
  })
  await button("Print summary").press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-test-printed", "true")
  const report = page.getByRole("region", { name: "Printable blood pressure summary" })
  await expect(report).toBeHidden()
  await page.emulateMedia({ media: "print" })
  await expect(main).toBeHidden()
  await expect(report).toContainText("Times shown in UTC.")
  await expect(report).toContainText("Average pressure 128 / 83 mmHg")
  await expect(report.getByRole("row")).toHaveCount(4)
  await expect(report.getByRole("button")).toHaveCount(0)
  await expect(report.getByText("Older reading")).toBeVisible()
  await page.emulateMedia({ media: "screen" })

  await history.getByRole("button", { name: /Remove reading/ }).first().click()
  await expect(main.getByText("Reading removed.", { exact: true })).toBeVisible()
  page.once("dialog", (dialog) => dialog.dismiss())
  await button("Clear log").click()
  await expect(history.getByRole("row")).toHaveCount(3)
  page.once("dialog", (dialog) => dialog.accept())
  await button("Clear log").click()
  await expect(main.getByText("Log cleared.", { exact: true })).toBeVisible()
  expect(await page.evaluate((key) => localStorage.getItem(key), storageKey)).toBeNull()
})

test("Blood Pressure Log reflows with saved readings and supports keyboard table scrolling", async ({ page }) => {
  await page.clock.setFixedTime(now)
  await page.addInitScript(({ key, time }) => {
    localStorage.setItem("webtools_text_size", "xlarge")
    localStorage.setItem(key, JSON.stringify([
      { id: "saved-reading", time, systolic: 120, diastolic: 78, pulse: null, notes: "longnote".repeat(24) },
    ]))
  }, { key: storageKey, time: now.getTime() })
  await page.goto("/blood-pressure-log")
  const main = page.getByRole("main")
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Blood Pressure Log")
  const workspace = main.getByRole("region", { name: "Blood Pressure Log workspace" })
  const entry = workspace.getByRole("region", { name: "Add a reading" })
  const trend = workspace.getByRole("region", { name: "Last 7 days" })
  const history = workspace.getByRole("region", { name: "Saved readings", exact: true })

  for (const width of [1280, 768, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    const entryBox = (await entry.boundingBox())!
    const trendBox = (await trend.boundingBox())!
    if (width < 1024) {
      expect(entryBox.y + entryBox.height).toBeLessThanOrEqual(trendBox.y)
    } else {
      expect(entryBox.x + entryBox.width).toBeLessThanOrEqual(trendBox.x)
    }
  }

  const table = history.getByRole("region", { name: "Saved blood pressure readings table" })
  await history.getByRole("button", { name: "Clear log" }).press("Tab")
  await expect(table).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect.poll(() => table.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
  const related = main.getByRole("navigation", { name: "Related tools" })
  expect(await related.getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href"))))
    .toEqual(["/target-heart-rate-calculator", "/pregnancy-due-date-calculator", "/bmi-calculator", "/body-weight-calculator", "/sleep-time-calculator"])
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test("reading changes appear across tabs and a removed record cannot be edited", async ({ page, context }) => {
  await page.clock.setFixedTime(now)
  await page.goto("/blood-pressure-log")
  const observer = await context.newPage()
  await observer.clock.setFixedTime(now)
  await observer.goto("/blood-pressure-log")
  await fillReading(page, "2026-12-10T09:00", "120", "78")
  await page.getByRole("button", { name: "Save reading" }).click()
  await observer.getByRole("button", { name: /Edit reading/ }).click()
  await page.getByRole("button", { name: /Remove reading/ }).click()
  await expect(observer.getByText("Your readings will appear here.")).toBeVisible()
  await observer.getByRole("button", { name: "Save changes" }).click()
  await expect(observer.getByRole("main").getByRole("alert")).toContainText("This reading was removed in another tab.")
  await expect(page.getByText("Your readings will appear here.")).toBeVisible()
})

test("a storage write failure keeps readings temporarily in the tab", async ({ page }) => {
  await page.clock.setFixedTime(now)
  await page.addInitScript((key) => {
    const setItem = Storage.prototype.setItem
    Storage.prototype.setItem = function (name, value) {
      if (name === key) throw new DOMException("Test storage failure", "QuotaExceededError")
      setItem.call(this, name, value)
    }
  }, storageKey)
  await page.goto("/blood-pressure-log")
  await fillReading(page, "2026-12-10T09:00", "120", "78")
  await page.getByRole("button", { name: "Save reading" }).click()
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Changes will only last in this tab.")
  await expect(page.getByRole("region", { name: "Saved blood pressure readings table" }).getByRole("table")).toBeVisible()
  expect(await page.evaluate((key) => localStorage.getItem(key), storageKey)).toBeNull()
  await page.reload()
  await expect(page.getByText("Your readings will appear here.")).toBeVisible()
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached Blood Pressure Log saves and reloads a reading offline", async ({ page, context }) => {
    await page.clock.setFixedTime(now)
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/blood-pressure-log")))).toBe(true)
    await context.setOffline(true)

    const response = await page.goto("/blood-pressure-log")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    await fillReading(page, "2026-12-10T09:00", "120", "78", "", "Offline reading")
    await page.getByRole("button", { name: "Save reading" }).click()
    await expect(page.getByText("Reading added.", { exact: true })).toBeVisible()
    await page.reload()
    await expect(page.getByRole("cell", { name: "Offline reading" })).toBeVisible()
    await expect(page.getByText("120 / 78 mmHg", { exact: true })).toBeVisible()
  })
})
