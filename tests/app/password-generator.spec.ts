import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("Password Generator preserves its presets, generation settings, strength, and session history", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (value: string) => { document.body.dataset.copiedValue = value } },
    })
  })
  const response = await page.goto("/password-generator")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("Password Generator | Strong Random Passwords and Passphrases")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/password-generator$/)

  const main = page.getByRole("main")
  const button = (name: string) => main.getByRole("button", { name, exact: true })
  const checkbox = (name: string) => main.getByRole("checkbox", { name, exact: true })
  const output = main.getByRole("textbox", { name: "Generated value", exact: true })
  const empty = main.getByText("Select Generate or choose a preset to create a value.", { exact: true })
  await expect(empty).toBeVisible()
  await expect(button("Copy")).toBeDisabled()
  await expect(main.getByRole("slider", { name: /^Length/ })).toHaveValue("18")

  await button("16 Chars").press("Enter")
  await expect(output).toHaveValue(/^.{16}$/)
  const standard = await output.inputValue()
  expect(standard).toMatch(/[a-z]/)
  expect(standard).toMatch(/[A-Z]/)
  expect(standard).toMatch(/\d/)
  expect(standard).toMatch(/[^a-zA-Z0-9]/)
  expect(standard).not.toMatch(/[Il1O0]/)
  await button("Copy").press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-copied-value", standard)
  for (const set of ["Lowercase", "Uppercase", "Numbers", "Symbols"]) await checkbox(set).press("Space")
  await button("Generate").press("Enter")
  await expect(main.getByText("Choose at least one character set.", { exact: true })).toBeVisible()
  await expect(output).toHaveValue(standard)

  await button("24 Chars (Max)").press("Enter")
  await expect(output).toHaveValue(/^.{24}$/)
  await expect(checkbox("Avoid ambiguous")).not.toBeChecked()
  await button("4-Word Phrase").press("Enter")
  await expect(output).toHaveValue(/^(?:[a-z]+-){4}\d{2}$/)
  await expect(main.getByText("Moderate strength · 58 estimated bits of entropy", { exact: true })).toBeVisible()
  await main.getByRole("spinbutton", { name: "Words" }).fill("2")
  await main.getByRole("textbox", { name: "Separator" }).fill("::")
  await button("Generate").press("Enter")
  await expect(output).toHaveValue(/^(?:[a-z]+::){3}\d{2}$/)

  await button("6-Digit PIN").press("Enter")
  await expect(output).toHaveValue(/^\d{6}$/)
  await expect(main.getByText("Weak strength · 19 estimated bits of entropy", { exact: true })).toBeVisible()
  await button("Regenerate").press("Enter")
  await expect(output).toHaveValue(/^\d{8}$/)
  await button("Copy").press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-copied-value", /^\d{8}$/)
  await button(standard).press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-copied-value", standard)
  await button("24 Chars (Max)").press("Enter")
  await expect(button(standard)).toHaveCount(0)
  await button("Clear History").press("Enter")
  await expect(main.getByText("Generated values will appear here for this session.")).toBeVisible()
  await expect(output).toHaveValue(/^.{24}$/)
  await page.reload()
  await expect(empty).toBeVisible()
  await expect(main.getByText("Generated values will appear here for this session.")).toBeVisible()
})

test("password workspace reflows and exposes strength and copy feedback without announcing the value", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("webtools_text_size", "xlarge")
    let attempts = 0
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          if (++attempts === 1) throw new Error("Permission denied")
          document.body.dataset.copiedValue = value
        },
      },
    })
  })
  await page.goto("/password-generator")
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Password Generator")
  const workspace = main.getByRole("region", { name: "Password Generator workspace" })
  const settings = workspace.getByRole("region", { name: "Generation settings" })
  const result = workspace.getByRole("region", { name: "Generated Value" })
  await expect(settings.getByRole("button", { name: "Password", exact: true })).toHaveAttribute("aria-pressed", "true")
  const length = settings.getByRole("slider", { name: "Length", exact: true })
  await length.press("End")
  await expect(length).toHaveAttribute("aria-valuetext", "128 characters")
  await settings.getByRole("button", { name: "Generate", exact: true }).press("Enter")
  const output = result.getByRole("textbox", { name: "Generated value", exact: true })
  const status = result.getByRole("status")
  await expect(output).toHaveValue(/^.{128}$/)
  await expect(output).toHaveAttribute("readonly", "")
  await expect(output).toHaveAccessibleDescription(/^Very strong strength · \d+ estimated bits of entropy$/)
  await expect(status).toHaveText("New value generated.")
  expect(await output.evaluate((element) => element.closest("[aria-live]") === null)).toBe(true)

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
  const value = await output.inputValue()
  const copy = result.getByRole("button", { name: "Copy", exact: true })
  await copy.press("Enter")
  await expect(status).toHaveText("Copy failed. Select the value and copy it manually.")
  await expect(output).toHaveValue(value)
  await copy.press("Enter")
  await expect(status).toHaveText("Copied to clipboard.")
  await expect(page.locator("body")).toHaveAttribute("data-copied-value", value)

  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached generator creates a passphrase offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/password-generator")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/password-generator")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    await page.getByRole("button", { name: "4-Word Phrase", exact: true }).press("Enter")
    await expect(page.getByRole("textbox", { name: "Generated value", exact: true })).toHaveValue(/^(?:[a-z]+-){4}\d{2}$/)
  })
})
