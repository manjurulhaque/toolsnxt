import { readFile } from "node:fs/promises"
import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="10" viewBox="0 0 20 10"><!-- test note --><rect id="badge" width="20" height="10" fill="red"/></svg>'

test("SVG Optimizer preserves options, previews, and exact exports", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: async (value: string) => document.body.setAttribute("data-test-clipboard", value),
    })
  })
  expect((await page.goto("/svg-optimizer"))?.status()).toBe(200)
  const main = page.getByRole("main")
  const input = main.getByRole("textbox", { name: "SVG input", exact: true })
  const output = main.getByRole("textbox", { name: "Optimized SVG", exact: true })
  const dataUri = main.getByRole("textbox", { name: "Data URI", exact: true })
  await expect(main.getByRole("checkbox", { name: "Multipass optimization" })).toBeChecked()
  await main.locator('input[type="file"][accept="image/svg+xml,.svg"]').setInputFiles({
    name: "badge.svg", mimeType: "image/svg+xml", buffer: Buffer.from(svg),
  })
  await expect(input).toHaveValue(svg)
  await expect(main.getByRole("img", { name: "SVG preview" })).toBeVisible()
  await main.getByRole("checkbox", { name: "Preserve IDs" }).check()
  await main.getByRole("checkbox", { name: "Remove width and height" }).check()
  await main.getByRole("checkbox", { name: "Prefix IDs" }).check()
  await main.getByRole("button", { name: "Optimize", exact: true }).press("Enter")
  const optimized = await output.inputValue()
  const uri = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(optimized)
  expect(optimized).toContain('id="svg__badge"')
  expect(optimized).toContain('viewBox="0 0 20 10"')
  expect(optimized.match(/<svg[^>]*>/)?.[0]).not.toMatch(/ (width|height)=/)
  expect(optimized).not.toContain("test note")
  await expect(dataUri).toHaveValue(uri)
  await expect(main.getByRole("img", { name: "SVG preview" })).toHaveAttribute("src", uri)
  await main.getByRole("button", { name: "Copy SVG", exact: true }).press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-test-clipboard", optimized)
  await main.getByRole("button", { name: "Copy Data URI", exact: true }).press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-test-clipboard", uri)
  const [download] = await Promise.all([
    page.waitForEvent("download"), main.getByRole("button", { name: "Download", exact: true }).press("Enter"),
  ])
  expect(download.suggestedFilename()).toBe("optimized.svg")
  expect(await readFile(await download.path(), "utf8")).toBe(optimized)
  await main.getByRole("button", { name: "Clear", exact: true }).press("Enter")
  await expect(input).toHaveValue("")
  await expect(output).toHaveValue("")
  await main.getByRole("button", { name: "Load Sample", exact: true }).press("Enter")
  await expect(input).toHaveValue(/Web Tools Mark/)
})

test("the workspace links parse errors, retries clipboard writes, and reflows", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("webtools_text_size", "xlarge")
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: async (value: string) => {
        if (!document.body.hasAttribute("data-test-copy-enabled")) throw new Error("Clipboard denied")
        document.body.setAttribute("data-test-clipboard", value)
      },
    })
  })
  await page.goto("/svg-optimizer")
  const main = page.getByRole("main")
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("SVG Optimizer / Viewer")
  await expect(main.getByRole("navigation", { name: "Related tools" }).getByRole("link")).toHaveCount(6)
  const workspace = main.getByRole("region", { name: "SVG Optimizer / Viewer workspace" })
  const input = workspace.getByRole("textbox", { name: "SVG input", exact: true })
  const output = workspace.getByRole("textbox", { name: "Optimized SVG", exact: true })
  const copy = workspace.getByRole("button", { name: "Copy SVG", exact: true })
  await input.fill("<svg><path></svg>")
  await expect(workspace.getByRole("img", { name: "SVG preview" })).toHaveCount(0)
  await input.press("Control+Enter")
  await expect(input).toHaveAttribute("aria-invalid", "true")
  await expect(input).toHaveAccessibleDescription(/Unexpected|tag/i)
  await expect(copy).toBeDisabled()
  await input.fill(svg)
  await input.press("Control+Enter")
  await expect(output).not.toHaveValue("")
  await expect(input).not.toHaveAttribute("aria-invalid", "true")
  const optimized = await output.inputValue()
  await copy.press("Enter")
  await expect(workspace.getByRole("status")).toContainText("Copy failed.")
  await page.evaluate(() => document.body.setAttribute("data-test-copy-enabled", ""))
  await copy.press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-test-clipboard", optimized)
  const expand = workspace.getByRole("button", { name: "Expand Optimized SVG to focus mode" })
  await expand.press("Enter")
  const dialog = page.getByRole("dialog", { name: "Optimized SVG Focus Mode" })
  await expect(dialog.getByRole("textbox", { name: "Optimized SVG" })).toHaveAttribute("readonly", "")
  await page.keyboard.press("Escape")
  await expect(expand).toBeFocused()

  for (const width of [1280, 768, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
  }
  const comparison = main.getByRole("region", { name: "SVG cleanup comparison table" })
  await comparison.focus()
  await page.keyboard.press("ArrowRight")
  await expect.poll(() => comparison.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
  const checks = await new AxeBuilder({ page }).include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached tool optimizes and previews SVG offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/svg-optimizer")))).toBe(true)
    await context.setOffline(true)
    expect((await page.goto("/svg-optimizer"))?.fromServiceWorker()).toBe(true)
    const main = page.getByRole("main")
    await main.getByRole("textbox", { name: "SVG input", exact: true }).fill(svg)
    await main.getByRole("button", { name: "Optimize", exact: true }).press("Enter")
    await expect(main.getByRole("textbox", { name: "Optimized SVG", exact: true })).toHaveValue(/<svg/)
    await expect(main.getByRole("img", { name: "SVG preview" })).toBeVisible()
  })
})
