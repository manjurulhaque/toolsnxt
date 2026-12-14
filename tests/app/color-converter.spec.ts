import { expect, test } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"

test("Color Converter preserves HEX, channel editing, and exact CSS outputs", async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0.5
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: async (value: string) => document.body.setAttribute("data-test-clipboard", value),
    })
  })
  expect((await page.goto("/color-converter"))?.status()).toBe(200)
  const main = page.getByRole("main")
  const input = main.getByRole("textbox", { name: "HEX", exact: true })
  await input.fill(" #0f8 ")
  const outputs = [
    ["HEX", "#00FF88"],
    ["RGB", "rgb(0, 255, 136)"],
    ["RGBA", "rgba(0, 255, 136, 1)"],
    ["HSL", "hsl(152, 100%, 50%)"],
    ["HSLA", "hsla(152, 100%, 50%, 1)"],
    ["CSS Variable", "--color-brand: #00FF88;"],
  ]
  for (const [label, value] of outputs) {
    await expect(main.locator("code").getByText(value, { exact: true })).toBeVisible()
    await main.getByRole("button", { name: new RegExp("^(Copy " + label + "$|" + label + " )", "i") }).press("Enter")
    await expect(page.locator("body")).toHaveAttribute("data-test-clipboard", value)
  }
  await main.getByRole("spinbutton", { name: /^r$/i }).fill("32")
  await expect(input).toHaveValue("#20FF88")
  await input.fill("#ff0000")
  await main.getByRole("spinbutton", { name: /^h$/i }).fill("120")
  await expect(input).toHaveValue("#00FF00")
  await main.getByRole("button", { name: "Use #14b8a6", exact: true }).press("Enter")
  await expect(input).toHaveValue("#14b8a6")
  await main.getByRole("button", { name: "Randomize", exact: true }).press("Enter")
  await expect(input).toHaveValue("#7fffff")
  await main.getByRole("button", { name: "Load Sample", exact: true }).press("Enter")
  await expect(input).toHaveValue("#2563eb")
})

test("the workspace describes invalid HEX, shows readable preview text, and retries clipboard writes", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("webtools_text_size", "xlarge")
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: async (value: string) => {
        if (!document.body.hasAttribute("data-test-copy-enabled")) throw new Error("Clipboard denied")
        document.body.setAttribute("data-test-clipboard", value)
      },
    })
  })
  await page.goto("/color-converter")
  const main = page.getByRole("main")
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Color Converter")
  await expect(main.getByRole("navigation", { name: "Related tools" }).getByRole("link")).toHaveCount(8)
  const workspace = main.getByRole("region", { name: "Color Converter workspace" })
  const input = workspace.getByRole("textbox", { name: "HEX", exact: true })
  const values = workspace.getByRole("region", { name: "Copy Values" })
  const swatch = workspace.getByRole("region", { name: "Color Swatch" })
  await input.fill("#1234")
  await expect(input).toHaveAccessibleDescription("Enter a valid 3-digit or 6-digit HEX color.")
  await expect(input).toHaveAttribute("aria-invalid", "true")
  await expect(workspace.getByRole("spinbutton", { name: "R", exact: true })).toBeDisabled()
  await expect(values.getByRole("button", { name: "Copy HEX" })).toHaveCount(0)
  await input.fill("#777")
  await expect(input).not.toHaveAttribute("aria-invalid", "true")
  await expect(swatch.getByText("Dark text", { exact: true })).toBeVisible()
  await expect(swatch.getByText("#777777", { exact: true })).toHaveCSS("color", "rgb(0, 0, 0)")
  const copy = values.getByRole("button", { name: "Copy CSS Variable", exact: true })
  await copy.press("Enter")
  await expect(values.getByRole("status")).toContainText("Copy failed.")
  await page.evaluate(() => document.body.setAttribute("data-test-copy-enabled", ""))
  await copy.press("Enter")
  await expect(values.getByRole("status")).toHaveText("CSS Variable copied.")
  await expect(page.locator("body")).toHaveAttribute("data-test-clipboard", "--color-brand: #777777;")

  for (const width of [1280, 768, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
  }
  const checks = await new AxeBuilder({ page }).include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached converter converts HEX offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/color-converter")))).toBe(true)
    await context.setOffline(true)
    expect((await page.goto("/color-converter"))?.fromServiceWorker()).toBe(true)
    const main = page.getByRole("main")
    await main.getByRole("textbox", { name: "HEX", exact: true }).fill("#abc")
    await expect(main.getByText("rgba(170, 187, 204, 1)", { exact: true })).toBeVisible()
  })
})
