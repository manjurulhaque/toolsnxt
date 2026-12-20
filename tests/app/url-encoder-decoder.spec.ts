import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("URL Encoder / Decoder preserves the five transforms, query preview, and exact copy", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: async (value: string) => document.body.setAttribute("data-test-clipboard", value),
    })
  })
  const response = await page.goto("/url-encoder-decoder")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("URL Encoder / Decoder | Encode, Decode URLs & URI Components Online")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/url-encoder-decoder$/)
  const main = page.getByRole("main")
  const input = main.getByRole("textbox", { name: "Input", exact: true })
  const output = main.getByRole("textbox", { name: "Result", exact: true })
  const button = (name: string) => main.getByRole("button", { name, exact: true })
  await expect(input).toHaveValue(/\/search\?q=web tools/)
  await expect(output).toHaveValue(/\?q=web%20tools/)

  await input.fill("https://example.test/?q=café au lait&tag=a%2Bb&tag=two+words#ignored")
  await expect(output).toHaveValue("https://example.test/?q=caf%C3%A9%20au%20lait&tag=a%252Bb&tag=two+words#ignored")
  await expect(main.getByText("café au lait", { exact: true })).toBeVisible()
  await expect(main.getByText("tag", { exact: true })).toHaveCount(2)
  await expect(main.getByText("a+b", { exact: true })).toBeVisible()
  await expect(main.getByText("two words", { exact: true })).toBeVisible()
  await button("Decode URL").press("Enter")
  await input.fill("https://example.test/?q=caf%C3%A9%20au%20lait&tag=a%2Bb")
  await expect(output).toHaveValue("https://example.test/?q=café au lait&tag=a%2Bb")
  await input.fill("%ZZ")
  await expect(output).toHaveValue("")
  await expect(main.getByText("Check input", { exact: true })).toBeVisible()

  await button("Encode Component").press("Enter")
  await input.fill("café &+?=#")
  await expect(output).toHaveValue("caf%C3%A9%20%26%2B%3F%3D%23")
  await button("Base64 Encode").press("Enter")
  const original = "café ☕"
  const encoded = Buffer.from(original, "utf8").toString("base64")
  await input.fill(original)
  await expect(output).toHaveValue(encoded)
  await button("Base64 Decode").press("Enter")
  await input.fill("  " + encoded + "  ")
  await expect(output).toHaveValue(original)
  await button("Copy Result").press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-test-clipboard", original)
  await input.fill("*")
  await expect(output).toHaveValue("")
  await expect(main.getByText("Check input", { exact: true })).toBeVisible()
  await button("Clear").click()
  await expect(input).toHaveValue("")
  await expect(output).toHaveValue("")
  await button("Load Sample").click()
  await expect(output).toHaveValue(/\?q=web%20tools/)
})

test("the workspace exposes transform errors, focus mode, and repeated query parameters", async ({ page }) => {
  const duplicateValue = "long-value".repeat(24)
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/url-encoder-decoder")
  const main = page.getByRole("main")
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("URL Encoder / Decoder")
  const workspace = main.getByRole("region", { name: "URL Encoder / Decoder workspace" })
  const source = workspace.getByRole("region", { name: "Source" })
  const result = workspace.getByRole("region", { name: "Output", exact: true })
  const modes = result.getByRole("group", { name: "Transform mode" })
  const input = source.getByRole("textbox", { name: "Input" })
  await expect(modes.getByRole("button", { name: "Encode URL", pressed: true })).toBeVisible()
  await modes.getByRole("button", { name: "Decode URL" }).press("Space")
  await expect(modes.getByRole("button", { name: "Decode URL", pressed: true })).toBeFocused()
  await input.fill("%ZZ")
  await expect(input).toHaveAttribute("aria-invalid", "true")
  await expect(input).toHaveAccessibleDescription(/URI malformed/)
  const query = Array.from({ length: 6 }, () => "repeat=" + duplicateValue).join("&")
  await input.fill("https://example.test/?" + query)
  await expect(input).not.toHaveAttribute("aria-invalid", "true")
  const expand = result.getByRole("button", { name: "Expand Result to focus mode" })
  await expand.press("Enter")
  const dialog = page.getByRole("dialog", { name: "Result Focus Mode" })
  await expect(dialog.getByRole("textbox", { name: "Result" })).toHaveAttribute("readonly", "")
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)
  await expect(expand).toBeFocused()

  await main.locator("details").evaluateAll((items) => {
    for (const item of items) item.setAttribute("open", "")
  })
  for (const width of [1280, 768, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    const sourceBox = (await source.boundingBox())!
    const resultBox = (await result.boundingBox())!
    if (width < 1024) {
      expect(sourceBox.y + sourceBox.height).toBeLessThanOrEqual(resultBox.y)
    } else {
      expect(sourceBox.x + sourceBox.width).toBeLessThanOrEqual(resultBox.x)
    }
  }
  const preview = result.getByRole("region", { name: "Query Parameters" })
  await expect(preview.getByText(duplicateValue, { exact: true })).toHaveCount(6)
  await preview.focus()
  await expect(preview).toBeFocused()
  await page.keyboard.press("ArrowDown")
  await expect.poll(() => preview.evaluate((element) => element.scrollTop)).toBeGreaterThan(0)
  const related = main.getByRole("navigation", { name: "Related tools" })
  expect(await related.getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href"))))
    .toEqual(["/base64-encoder-decoder", "/meta-tag-generator", "/json-formatter", "/html-to-markdown", "/jwt-decoder", "/regex-tester"])
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test("the converter reports clipboard denial and copies the same result on retry", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: async (value: string) => {
        if (!document.body.hasAttribute("data-test-copy-enabled")) throw new Error("Clipboard denied")
        document.body.setAttribute("data-test-clipboard", value)
      },
    })
  })
  await page.goto("/url-encoder-decoder")
  const result = page.getByRole("region", { name: "Output", exact: true })
  const copy = result.getByRole("button", { name: "Copy Result" })
  const value = await result.getByRole("textbox", { name: "Result" }).inputValue()
  await copy.press("Enter")
  await expect(result.getByRole("status")).toContainText("Copy failed.")
  await page.evaluate(() => document.body.setAttribute("data-test-copy-enabled", ""))
  await copy.press("Enter")
  await expect(result.getByRole("status")).toContainText("Result copied.")
  await expect(page.locator("body")).toHaveAttribute("data-test-clipboard", value)
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached URL Encoder / Decoder transforms components offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/url-encoder-decoder")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/url-encoder-decoder")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    await page.getByRole("button", { name: "Encode Component" }).press("Enter")
    await page.getByRole("textbox", { name: "Input", exact: true }).fill("x = 1 & y")
    await expect(page.getByRole("textbox", { name: "Result" })).toHaveValue("x%20%3D%201%20%26%20y")
  })
})
