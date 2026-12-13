import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("Gradient Generator preserves modes, palettes, stop ordering and limits, randomize, and copied CSS", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (value: string) => { document.body.dataset.copiedCss = value } },
    })
  })
  const response = await page.goto("/gradient-generator")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("CSS Gradient Generator | Linear, Radial & Conic Gradients")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/gradient-generator$/)
  const main = page.getByRole("main")
  const output = main.getByRole("textbox", { name: "Generated CSS background declaration", exact: true })
  const button = (name: string) => main.getByRole("button", { name, exact: true })
  const direction = main.getByRole("slider", { name: /^(Angle|Rotation)/ })
  const positions = main.getByRole("slider", { name: /position/i })
  const initialStops = "#2563eb 0%, #14b8a6 52%, #f97316 100%"
  await expect(output).toHaveValue(`background: linear-gradient(135deg, ${initialStops});`)
  await expect(output).toHaveAttribute("readonly", "")
  await expect(main.getByRole("img", { name: "Linear gradient preview" })).toBeVisible()
  await direction.press("Home")
  await direction.press("ArrowRight")
  await expect(output).toHaveValue(`background: linear-gradient(1deg, ${initialStops});`)
  await button("Radial").press("Enter")
  await expect(output).toHaveValue(`background: radial-gradient(circle at center, ${initialStops});`)
  await direction.press("End")
  await expect(output).toHaveValue(`background: radial-gradient(circle at center, ${initialStops});`)
  await button("Conic").press("Enter")
  await expect(output).toHaveValue(`background: conic-gradient(from 360deg, ${initialStops});`)

  await button("Ember").press("Enter")
  await expect(output).toHaveValue("background: conic-gradient(from 360deg, #7f1d1d 0%, #dc2626 50%, #facc15 100%);")
  await button("Add Stop").press("Enter")
  await expect(output).toHaveValue("background: conic-gradient(from 360deg, #7f1d1d 0%, #ffffff 25%, #dc2626 50%, #facc15 100%);")
  await positions.nth(1).press("End")
  await expect(output).toHaveValue("background: conic-gradient(from 360deg, #7f1d1d 0%, #dc2626 50%, #ffffff 100%, #facc15 100%);")
  await main.getByLabel("Color stop 3 color").fill("#123456")
  await expect(output).toHaveValue(/#123456 100%, #facc15 100%/)
  await button("Remove 3").press("Enter")
  await button("Remove 3").press("Enter")
  await expect(positions).toHaveCount(2)
  await expect(button("Remove 1")).toBeDisabled()
  await page.evaluate(() => { Math.random = () => 0.5 })
  await button("Randomize").press("Enter")
  const randomized = "background: conic-gradient(from 180deg, #7fffff 0%, #7fffff 50%);"
  await expect(output).toHaveValue(randomized)
  await button("Copy CSS").press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-copied-css", randomized)

  for (let index = 0; index < 5; index++) await button("Add Stop").press("Enter")
  await expect(positions).toHaveCount(6)
  await expect(main.getByRole("status")).toContainText("You can use up to 6 color stops.")
})

test("Gradient Generator reflows, keeps stop controls accessible, and recovers from clipboard denial", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("webtools_text_size", "xlarge")
    let attempts = 0
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          if (++attempts === 1) throw new Error("Permission denied")
          document.body.dataset.copiedCss = value
        },
      },
    })
  })
  await page.goto("/gradient-generator")
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Gradient Generator")
  const workspace = main.getByRole("region", { name: "Gradient Generator workspace" })
  const settings = workspace.getByRole("region", { name: "Gradient settings" })
  const canvas = workspace.getByRole("region", { name: "Gradient Canvas" })
  const modes = settings.getByRole("group", { name: "Gradient type" })
  await expect(modes.getByRole("button", { name: "Linear", exact: true })).toHaveAttribute("aria-pressed", "true")
  await settings.getByRole("group", { name: "Gradient palettes" }).getByRole("button", { name: "Garden", exact: true }).press("Enter")
  await settings.getByRole("button", { name: "Add Stop", exact: true }).press("Enter")
  const position = settings.getByRole("slider", { name: "Color stop 2 position", exact: true })
  await expect(position).toHaveAttribute("aria-valuetext", "25%")
  await position.press("End")
  const moved = settings.getByRole("slider", { name: "Color stop 3 position", exact: true })
  await expect(moved).toHaveAttribute("aria-valuetext", "100%")
  await expect(moved).toBeFocused()
  await moved.press("ArrowLeft")
  await expect(moved).toHaveAttribute("aria-valuetext", "99%")
  const conic = modes.getByRole("button", { name: "Conic", exact: true })
  await conic.press("Enter")
  await expect(conic).toHaveAttribute("aria-pressed", "true")
  const image = canvas.getByRole("img", { name: "Conic gradient preview" })
  await expect(image).toBeVisible()

  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    const settingsBox = (await settings.boundingBox())!
    const canvasBox = (await canvas.boundingBox())!
    if (width < 1024) {
      expect(settingsBox.y + settingsBox.height).toBeLessThanOrEqual(canvasBox.y)
    } else {
      expect(settingsBox.x + settingsBox.width).toBeLessThanOrEqual(canvasBox.x)
    }
  }

  await page.setViewportSize({ width: 320, height: 900 })
  await page.emulateMedia({ forcedColors: "active" })
  await expect(image).toHaveCSS("background-image", /^conic-gradient\(/)
  await page.emulateMedia({ forcedColors: "none" })

  const copy = canvas.getByRole("button", { name: "Copy CSS", exact: true })
  const status = canvas.getByRole("status")
  await copy.press("Enter")
  await expect(status).toHaveText("Copy failed. Select the CSS and copy it manually.")
  await copy.press("Enter")
  await expect(status).toHaveText("CSS copied.")
  await expect(page.locator("body")).toHaveAttribute(
    "data-copied-css",
    "background: conic-gradient(from 135deg, #14532d 0%, #22c55e 50%, #ffffff 99%, #d9f99d 100%);",
  )
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached generator produces updated gradient CSS offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/gradient-generator")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/gradient-generator")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    await page.getByRole("button", { name: "Radial", exact: true }).press("Enter")
    await expect(page.getByRole("img", { name: "Radial gradient preview" })).toBeVisible()
    await expect(page.getByRole("textbox", { name: "Generated CSS background declaration" })).toHaveValue(
      "background: radial-gradient(circle at center, #2563eb 0%, #14b8a6 52%, #f97316 100%);",
    )
  })
})
