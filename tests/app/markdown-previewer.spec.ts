import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("Markdown Previewer preserves rendered output, image opt-in, and clipboard text", async ({ page }) => {
  const imageUrl = "https://markdown-fixture.invalid/cover.svg"
  let imageRequests = 0
  await page.route(imageUrl, async (route) => {
    imageRequests += 1
    expect(route.request().headers().referer).toBeUndefined()
    await route.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"/>' })
  })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (value: string) => { document.body.dataset.copiedMarkdown = value } },
    })
  })

  const response = await page.goto("/markdown-previewer")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("Markdown Previewer | Preview Markdown as HTML Online")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/markdown-previewer$/)
  const input = page.getByRole("textbox", { name: "Markdown input", exact: true })
  const preview = page.getByRole("region", { name: "Rendered Markdown preview" })
  const main = page.getByRole("main")
  const copy = (item: string) => main.getByRole("menuitem", { name: item, exact: true }).press("Enter")
  const sample = await input.inputValue()
  await expect(preview.getByRole("heading", { name: "Launch Notes" })).toBeVisible()

  const source = ["# Release", "", "**Bold** and <b>raw</b>.", "", "![Cover](" + imageUrl + ")"].join("\n")
  const expectedHtml = [
    "<h1>Release</h1>",
    "<p><strong>Bold</strong> and &lt;b&gt;raw&lt;/b&gt;.</p>",
    '<p><img src="' + imageUrl + '" alt="Cover" referrerpolicy="no-referrer"></p>',
  ].join("\n")
  await input.fill(source)
  await expect(preview.getByRole("heading", { name: "Release" })).toBeVisible()
  await expect(preview.getByText("and <b>raw</b>.", { exact: false })).toBeVisible()
  await expect(preview.getByText("Remote image hidden (Cover)")).toBeVisible()
  await expect(preview.locator("img")).toHaveCount(0)
  await expect(page.getByText("3 blocks", { exact: true })).toBeVisible()

  await page.getByRole("tab", { name: "Preview", exact: true }).press("ArrowRight")
  const output = page.getByRole("textbox", { name: "Generated HTML", exact: true })
  await expect(output).toHaveValue(expectedHtml)
  await expect(output).toHaveAttribute("readonly", "")
  await main.getByRole("button", { name: "Copy", exact: true }).press("Enter")
  await copy("Copy HTML")
  await expect(page.locator("body")).toHaveAttribute("data-copied-markdown", expectedHtml)
  await main.getByRole("button", { name: "Copy", exact: true }).press("Enter")
  await copy("Copy Markdown")
  await expect(page.locator("body")).toHaveAttribute("data-copied-markdown", source)
  expect(imageRequests).toBe(0)

  await page.getByRole("tab", { name: "Generated HTML", exact: true }).press("ArrowLeft")
  await page.getByRole("button", { name: "Load remote images" }).press("Enter")
  await expect(preview.getByRole("img", { name: "Cover" })).toHaveAttribute("src", imageUrl)
  await expect.poll(() => imageRequests).toBe(1)
  await input.fill(source + "\n\nMore notes.")
  await expect(preview.getByText("Remote image hidden (Cover)")).toBeVisible()
  await expect(preview.locator("img")).toHaveCount(0)
  await page.getByRole("button", { name: "Clear", exact: true }).press("Enter")
  await expect(preview).toContainText("Preview will appear here...")
  await page.getByRole("button", { name: "Load Sample" }).press("Enter")
  await expect(input).toHaveValue(sample)
})

test("Markdown workspace supports keyboard focus, reflow, and clipboard retry", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("webtools_text_size", "xlarge")
    let attempts = 0
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          if (++attempts === 1) throw new Error("Permission denied")
          document.body.dataset.copiedMarkdown = value
        },
      },
    })
  })
  await page.goto("/markdown-previewer")
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { name: "Markdown Previewer", level: 1, exact: true })).toBeVisible()
  const workspace = main.getByRole("region", { name: "Markdown Previewer workspace" })
  const source = workspace.getByRole("region", { name: "Source", exact: true })
  const result = workspace.getByRole("region", { name: "Rendered Output", exact: true })
  const input = source.getByRole("textbox", { name: "Markdown input", exact: true })
  await input.fill(["```", "long".repeat(70), "```"].join("\n"))
  for (const width of [320, 768, 1280]) {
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

  await page.setViewportSize({ width: 320, height: 900 })
  const expand = source.getByRole("button", { name: "Expand Markdown input to focus mode" })
  await expand.press("Enter")
  const dialog = page.getByRole("dialog", { name: "Markdown input Focus Mode" })
  const editor = dialog.getByRole("textbox", { name: "Markdown input" })
  await expect(editor).toBeFocused()
  await editor.fill("## Local notes")
  await page.keyboard.press("Tab")
  await expect(dialog.getByRole("button", { name: "Exit focus mode" })).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(expand).toBeFocused()
  await expect(result.getByRole("heading", { name: "Local notes" })).toBeVisible()

  await result.getByRole("tab", { name: "Preview", exact: true }).press("ArrowRight")
  const expandHtml = result.getByRole("button", { name: "Expand Generated HTML to focus mode" })
  await expandHtml.press("Enter")
  const htmlDialog = page.getByRole("dialog", { name: "Generated HTML Focus Mode" })
  const htmlEditor = htmlDialog.getByRole("textbox", { name: "Generated HTML" })
  await expect(htmlEditor).toBeFocused()
  await expect(htmlEditor).toHaveValue("<h2>Local notes</h2>")
  await expect(htmlEditor).toHaveAttribute("readonly", "")
  await page.keyboard.press("Escape")
  await expect(expandHtml).toBeFocused()
  await result.getByRole("tab", { name: "Generated HTML", exact: true }).press("ArrowLeft")

  const copy = result.getByRole("button", { name: "Copy", exact: true })
  const copyHtml = result.getByRole("menuitem", { name: "Copy HTML", exact: true })
  await copy.press("Enter")
  await copyHtml.press("Enter")
  await expect(result.getByRole("status")).toContainText("Copy failed. Select the HTML and copy it manually.")
  await expect(copy).toBeFocused()
  await copy.press("Enter")
  await copyHtml.press("Enter")
  await expect(result.getByRole("status")).toContainText("HTML copied.")
  await expect(page.locator("body")).toHaveAttribute("data-copied-markdown", "<h2>Local notes</h2>")

  const syntax = main.getByRole("region", { name: "Supported Markdown syntax table" })
  await syntax.focus()
  await syntax.press("ArrowRight")
  await expect.poll(() => syntax.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached previewer renders Markdown offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/markdown-previewer")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/markdown-previewer")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    await page.getByRole("textbox", { name: "Markdown input", exact: true }).fill("## Offline notes")
    const preview = page.getByRole("region", { name: "Rendered Markdown preview" })
    await expect(preview.getByRole("heading", { name: "Offline notes", exact: true })).toBeVisible()
  })
})
