import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("Meta Tag Generator preserves settings, previews, escaped markup, and copy", async ({ page }) => {
  const image = "https://preview-fixture.invalid/card.png?a=1&b=2"
  await page.route(image, (route) => route.fulfill({ status: 204 }))
  await page.addInitScript(() => {
    let attempts = 0
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          if (++attempts === 1) throw new Error("Permission denied")
          document.body.dataset.copiedTags = value
        },
      },
    })
  })
  const response = await page.goto("/meta-tag-generator")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("Meta Tag Generator | SEO, Open Graph & Twitter Tags")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/meta-tag-generator$/)
  const main = page.getByRole("main")
  const field = (name: string) => main.getByRole("textbox", { name, exact: true })
  const output = field("Generated meta tags")
  const title = 'News & <Updates> "Q2"'
  await expect(output).toHaveAttribute("readonly", "")
  await expect(main.getByRole("radio", { name: "Large image" })).toBeChecked()
  await field("Title").fill(title)
  await field("Description").fill("A < B & C")
  await field("Canonical URL").fill("https://fixture.example/?a=1&b=2")
  await field("Site name").fill("Fixture & Co")
  await field("Social image URL").fill(image)
  await main.getByRole("combobox", { name: "Robots" }).selectOption("noindex, nofollow")
  await main.getByRole("radio", { name: "Summary", exact: true }).press("Space")
  await expect(main.getByRole("region", { name: "Search result preview" }).getByRole("heading")).toHaveText(title)
  const social = main.getByRole("region", { name: "Social card preview" })
  await expect(social.getByRole("heading")).toHaveText(title)
  await expect(social.locator("img")).toHaveAttribute("src", image)
  const expected = [
    '<title>News &amp; &lt;Updates&gt; &quot;Q2&quot;</title>',
    '<meta name="description" content="A &lt; B &amp; C">',
    '<meta name="robots" content="noindex, nofollow">',
    '<link rel="canonical" href="https://fixture.example/?a=1&amp;b=2">',
    '<meta property="og:title" content="News &amp; &lt;Updates&gt; &quot;Q2&quot;">',
    '<meta property="og:description" content="A &lt; B &amp; C">',
    '<meta property="og:url" content="https://fixture.example/?a=1&amp;b=2">',
    '<meta property="og:site_name" content="Fixture &amp; Co">',
    '<meta property="og:image" content="https://preview-fixture.invalid/card.png?a=1&amp;b=2">',
    '<meta property="og:type" content="website">',
    '<meta name="twitter:card" content="summary">',
    '<meta name="twitter:title" content="News &amp; &lt;Updates&gt; &quot;Q2&quot;">',
    '<meta name="twitter:description" content="A &lt; B &amp; C">',
    '<meta name="twitter:image" content="https://preview-fixture.invalid/card.png?a=1&amp;b=2">',
  ].join("\n")
  await expect(output).toHaveValue(expected)
  const copy = main.getByRole("button", { name: "Copy tags", exact: true })
  await copy.press("Enter")
  await expect(main.getByRole("status")).toHaveText("Copy failed. Select the tags and copy them manually.")
  await copy.press("Enter")
  await expect(main.getByRole("status")).toHaveText("Meta tags copied.")
  await expect(page.locator("body")).toHaveAttribute("data-copied-tags", expected)
  await main.getByRole("button", { name: "Clear", exact: true }).press("Enter")
  await expect(field("Title")).toHaveValue("")
  await expect(social.locator("img")).toHaveCount(0)
  await expect(output).toHaveValue('<meta name="robots" content="index, follow">\n<meta property="og:type" content="website">\n<meta name="twitter:card" content="summary_large_image">')
  await main.getByRole("button", { name: "Load sample", exact: true }).press("Enter")
  await expect(field("Title")).toHaveValue(/Fast Browser Utilities$/)
  await expect(main.getByRole("radio", { name: "Large image" })).toBeChecked()
})

test("the metadata workspace reflows and offers read-only focus mode and a keyboard-scrollable reference", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/meta-tag-generator")
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Meta Tag Generator")
  const workspace = main.getByRole("region", { name: "Meta Tag Generator workspace" })
  const settings = workspace.getByRole("region", { name: "Page details" })
  const previews = workspace.getByRole("region", { name: "Search Result", exact: true })
  const tags = workspace.getByRole("region", { name: "Generated Tags" })
  const longTitle = "longtitle".repeat(26)
  await settings.getByRole("textbox", { name: "Title", exact: true }).fill(longTitle)
  await settings.getByRole("textbox", { name: "Canonical URL", exact: true }).fill("https://fixture.example/" + "segment".repeat(25))
  await expect(previews.getByRole("heading", { name: longTitle, exact: true })).toHaveCount(2)
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    const settingsBox = (await settings.boundingBox())!
    const previewBox = (await previews.boundingBox())!
    if (width < 1024) {
      expect(settingsBox.y + settingsBox.height).toBeLessThanOrEqual(previewBox.y)
    } else {
      expect(settingsBox.x + settingsBox.width).toBeLessThanOrEqual(previewBox.x)
    }
  }
  await page.setViewportSize({ width: 320, height: 900 })
  const output = await tags.getByRole("textbox", { name: "Generated meta tags" }).inputValue()
  const expand = tags.getByRole("button", { name: "Expand Generated meta tags to focus mode" })
  await expand.press("Enter")
  const dialog = page.getByRole("dialog", { name: "Generated meta tags Focus Mode" })
  const editor = dialog.getByRole("textbox", { name: "Generated meta tags" })
  await expect(editor).toBeFocused()
  await expect(editor).toHaveAttribute("readonly", "")
  await expect(editor).toHaveValue(output)
  await page.keyboard.press("Escape")
  await expect(expand).toBeFocused()
  const table = main.getByRole("region", { name: "Meta tag reference table" })
  await table.focus()
  await table.press("ArrowRight")
  await expect.poll(() => table.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached workspace generates tags offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/meta-tag-generator")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/meta-tag-generator")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    await page.getByRole("textbox", { name: "Title", exact: true }).fill("Offline & ready")
    await expect(page.getByRole("textbox", { name: "Generated meta tags" })).toHaveValue(/<title>Offline &amp; ready<\/title>/)
  })
})
