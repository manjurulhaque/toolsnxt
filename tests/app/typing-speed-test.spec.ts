import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

const firstPassage = "Small tools should feel quick, calm, and close at hand. A focused workspace helps everyday tasks move without friction."
const secondPassage = "Clear writing is built one sentence at a time. When the interface gets out of the way, attention can stay with the work."

test("Typing Speed Test preserves defaults, timing, scoring, passage completion, and copy", async ({ page }) => {
  const testTime = new Date("2026-01-01T12:00:00Z")
  await page.clock.install({ time: testTime })
  await page.clock.pauseAt(new Date(testTime.getTime() + 1000))
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (value: string) => { document.body.dataset.copiedResults = value } },
    })
  })
  const response = await page.goto("/typing-speed-test")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("Typing Speed Test | Test WPM, CPM & Accuracy Online")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/typing-speed-test$/)

  const main = page.getByRole("main")
  const input = main.getByRole("textbox", { name: "Type here", exact: true })
  const button = (name: string) => main.getByRole("button", { name, exact: true })
  const metric = (label: string, value: string) =>
    main.locator("div").filter({ hasText: new RegExp(`^${label}\\s*${value}$`) }).first()
  await expect(input).toHaveValue("")
  await expect(metric("Time", "01:00")).toBeVisible()
  await expect(main.getByText(firstPassage, { exact: true }).first()).toBeVisible()

  await button("30s").press("Enter")
  await page.clock.runFor(10)
  await expect(input).toBeFocused()
  await expect(metric("Time", "00:30")).toBeVisible()
  await input.fill("Smaxl")
  await expect(metric("Status", "Running")).toBeVisible()
  await expect(metric("WPM", "48")).toBeVisible()
  await expect(metric("Accuracy", "80%")).toBeVisible()
  await expect(metric("Mistakes", "1")).toBeVisible()
  await page.clock.runFor(1000)
  await expect(metric("Time", "00:29")).toBeVisible()
  await page.clock.runFor(29000)
  await expect(input).toBeDisabled()
  await expect(metric("Time", "00:00")).toBeVisible()
  await expect(metric("WPM", "2")).toBeVisible()
  await expect(main.getByText("Test finished.", { exact: true })).toBeVisible()
  await button("Copy Results").press("Enter")
  await expect(page.locator("body")).toHaveAttribute(
    "data-copied-results",
    "WPM: 2\nAccuracy: 80%\nCorrect characters: 4\nMistakes: 1\nDuration: 30 seconds",
  )

  await button("New Text").press("Enter")
  await page.clock.runFor(10)
  await expect(input).toBeFocused()
  await expect(input).toHaveValue("")
  await expect(metric("Time", "00:30")).toBeVisible()
  await expect(main.getByText(secondPassage, { exact: true }).first()).toBeVisible()
  await input.fill(secondPassage)
  await expect(input).toBeDisabled()
  await expect(metric("Progress", "100%")).toBeVisible()
  await expect(main.getByText("Passage completed.", { exact: true })).toBeVisible()
  await button("Restart").press("Enter")
  await page.clock.runFor(10)
  await expect(input).toBeFocused()
  await expect(input).toHaveValue("")
  await expect(metric("Status", "Ready")).toBeVisible()
  await button("120s").press("Enter")
  await expect(metric("Time", "02:00")).toBeVisible()
})

test("typing workspace supports keyboard operation, accessible progress, and clipboard retry", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("webtools_text_size", "xlarge")
    let attempts = 0
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          if (++attempts === 1) throw new Error("Permission denied")
          document.body.dataset.copiedResults = value
        },
      },
    })
  })
  await page.goto("/typing-speed-test")
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Typing Speed Test")
  const workspace = main.getByRole("region", { name: "Typing Speed Test workspace" })
  const settings = workspace.getByRole("region", { name: "Test settings" })
  const passage = workspace.getByRole("region", { name: "Passage", exact: true })
  const input = passage.getByRole("textbox", { name: "Type here", exact: true })
  const progress = passage.getByRole("progressbar", { name: "Progress", exact: true })
  const status = passage.getByRole("status")
  await expect(input).toHaveAccessibleDescription(firstPassage)
  await expect(settings.getByRole("button", { name: "60s", exact: true })).toHaveAttribute("aria-pressed", "true")
  await expect(progress).toHaveAttribute("value", "0")

  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    const settingsBox = (await settings.boundingBox())!
    const passageBox = (await passage.boundingBox())!
    if (width < 1024) {
      expect(settingsBox.y + settingsBox.height).toBeLessThanOrEqual(passageBox.y)
    } else {
      expect(settingsBox.x + settingsBox.width).toBeLessThanOrEqual(passageBox.x)
    }
  }

  await settings.getByRole("button", { name: "120s", exact: true }).press("Enter")
  await expect(settings.getByRole("button", { name: "120s", exact: true })).toHaveAttribute("aria-pressed", "true")
  await expect(input).toBeFocused()
  await input.fill("Sx")
  await expect(status).toHaveText("Test running.")
  await expect(passage.getByText("1 correct chars", { exact: true })).toBeVisible()
  await expect(progress).toHaveAttribute("value", String(Math.round(200 / firstPassage.length)))
  await page.emulateMedia({ forcedColors: "active" })
  await expect(passage.locator('p[aria-hidden="true"] span').nth(1)).toHaveCSS("text-decoration-style", "wavy")
  await page.emulateMedia({ forcedColors: "none" })

  const copy = workspace.getByRole("button", { name: "Copy Results", exact: true })
  await copy.press("Enter")
  await expect(status).toHaveText("Copy failed. Select the results and copy them manually.")
  await expect(page.locator("body")).not.toHaveAttribute("data-copied-results", /./)
  await copy.press("Enter")
  await expect(status).toHaveText("Results copied.")
  await expect(page.locator("body")).toHaveAttribute("data-copied-results", /Correct characters: 1/)

  await settings.getByRole("button", { name: "Restart", exact: true }).press("Enter")
  await expect(input).toBeFocused()
  await expect(input).toHaveValue("")
  await expect(progress).toHaveAttribute("value", "0")
  for (let i = 0; i < 4; i++) {
    await settings.getByRole("button", { name: "New Text", exact: true }).press("Enter")
    await expect(input).toBeFocused()
  }
  await expect(input).toHaveAccessibleDescription(firstPassage)
  const related = main.getByRole("navigation", { name: "Related tools" })
  expect(await related.getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href")))).toEqual([
    "/word-character-counter", "/pomodoro-timer", "/stopwatch", "/interval-timer", "/case-converter", "/lorem-ipsum-generator",
  ])

  await page.setViewportSize({ width: 320, height: 900 })
  const benchmarks = main.getByRole("region", { name: "Typing speed benchmarks table" })
  await benchmarks.focus()
  await benchmarks.press("ArrowRight")
  await expect.poll(() => benchmarks.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached typing test still scores keystrokes offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/typing-speed-test")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/typing-speed-test")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    const passage = page.getByRole("region", { name: "Passage", exact: true })
    await passage.getByRole("textbox", { name: "Type here", exact: true }).fill("Small")
    await expect(passage.getByRole("status")).toHaveText("Test running.")
    await expect(passage.getByText("5 correct chars", { exact: true })).toBeVisible()
  })
})
