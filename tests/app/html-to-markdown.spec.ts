import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("HTML to Markdown preserves conversion, stats, sample, and clipboard output", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (value: string) => { document.body.dataset.copiedMarkdown = value } },
    })
  })
  const pageErrors: string[] = []
  page.on("pageerror", (error) => pageErrors.push(error.message))
  const response = await page.goto("/html-to-markdown")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("HTML to Markdown | Convert HTML to Markdown Online")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/html-to-markdown$/)
  const main = page.getByRole("main")
  const input = main.getByRole("textbox", { name: "HTML input", exact: true })
  const output = main.getByRole("textbox", { name: "Markdown", exact: true })
  const copy = main.getByRole("button", { name: "Copy Markdown", exact: true })
  const status = main.getByRole("status")
  const sample = await input.inputValue()
  await expect(output).toHaveValue(/^# Launch Notes\b/)
  await expect(output).toHaveAttribute("readonly", "")

  const html = [
    "<h2>Release</h2>",
    '<p>Read <strong>the notes</strong> and <a href="/docs">docs</a>.</p>',
    "<blockquote>Keep it small.</blockquote>",
    "<ol><li>Draft</li><li>Review</li></ol>",
    "<table><tr><th>Part</th><th>Status</th></tr><tr><td>a|b</td></tr></table>",
  ].join("\n")
  const markdown = [
    "## Release",
    " Read **the notes** and [docs](/docs).",
    " > Keep it small.",
    " 1. Draft\n2. Review",
    " | Part | Status |\n| --- | --- |\n| a\\|b |  |",
  ].join("\n\n")
  await input.fill(html)
  await expect(output).toHaveValue(markdown)
  await expect(main.locator("div").filter({ hasText: /^Tags\s*28$/ }).first()).toBeVisible()
  await expect(main.locator("div").filter({ hasText: /^Lines\s*5$/ }).first()).toBeVisible()
  await copy.press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-copied-markdown", markdown)
  await expect(status).toContainText("Markdown copied.")

  await main.getByRole("button", { name: "Clear", exact: true }).press("Enter")
  await expect(input).toHaveValue("")
  await expect(output).toHaveValue("")
  await copy.press("Enter")
  await expect(status).toContainText("Add HTML before copying.")
  await main.getByRole("button", { name: "Load Sample", exact: true }).press("Enter")
  await expect(input).toHaveValue(sample)
  await expect(output).toHaveValue(/^# Launch Notes\b/)

  await input.fill("<pre><code>const title = &quot;Notes&quot;\n  return title</code></pre>")
  await expect(output).toHaveValue("```\nconst title = \"Notes\"\n  return title\n```")
  expect(pageErrors).toEqual([])
})

test("the converter reflows, preserves editor focus, and reports clipboard denial", async ({ page }) => {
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
  await page.goto("/html-to-markdown")
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("HTML to Markdown")
  const workspace = main.getByRole("region", { name: "HTML to Markdown workspace" })
  const source = workspace.getByRole("region", { name: "Source", exact: true })
  const result = workspace.getByRole("region", { name: "Markdown Output", exact: true })
  const input = source.getByRole("textbox", { name: "HTML input", exact: true })
  const output = result.getByRole("textbox", { name: "Markdown", exact: true })
  await expect(output).toHaveValue(/^# Launch Notes\b/)
  await input.fill("<p>" + "unbroken".repeat(40) + "</p>")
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
  const expandSource = source.getByRole("button", { name: "Expand HTML input to focus mode" })
  await expandSource.press("Enter")
  const sourceDialog = page.getByRole("dialog", { name: "HTML input Focus Mode" })
  const editor = sourceDialog.getByRole("textbox", { name: "HTML input" })
  await expect(editor).toBeFocused()
  await editor.fill("<p>Read <em>this</em>.</p>")
  await page.keyboard.press("Escape")
  await expect(expandSource).toBeFocused()
  await expect(input).toHaveValue("<p>Read <em>this</em>.</p>")
  const expandOutput = result.getByRole("button", { name: "Expand Markdown to focus mode" })
  await expandOutput.press("Enter")
  const outputDialog = page.getByRole("dialog", { name: "Markdown Focus Mode" })
  const expandedOutput = outputDialog.getByRole("textbox", { name: "Markdown" })
  await expect(expandedOutput).toBeFocused()
  await expect(expandedOutput).toHaveValue("Read _this_.")
  await expect(expandedOutput).toHaveAttribute("readonly", "")
  await page.keyboard.press("Escape")
  await expect(expandOutput).toBeFocused()

  const copy = result.getByRole("button", { name: "Copy Markdown", exact: true })
  const status = result.getByRole("status")
  await copy.press("Enter")
  await expect(status).toContainText("Copy failed. Select the Markdown and copy it manually.")
  await expect(page.locator("body")).not.toHaveAttribute("data-copied-markdown", /./)
  await copy.press("Enter")
  await expect(status).toContainText("Markdown copied.")
  await expect(page.locator("body")).toHaveAttribute("data-copied-markdown", "Read _this_.")

  const related = main.getByRole("navigation", { name: "Related tools" })
  expect(await related.getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href")))).toEqual([
    "/markdown-previewer", "/html-css-js-minifier", "/json-formatter", "/yaml-json-converter",
    "/base64-encoder-decoder", "/url-encoder-decoder", "/regex-tester", "/text-diff-checker",
  ])
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached converter processes HTML offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/html-to-markdown")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/html-to-markdown")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    const output = page.getByRole("textbox", { name: "Markdown", exact: true })
    await expect(output).toHaveValue(/^# Launch Notes\b/)
    await page.getByRole("textbox", { name: "HTML input", exact: true }).fill("<h2>Offline notes</h2>")
    await expect(output).toHaveValue("## Offline notes")
  })
})
