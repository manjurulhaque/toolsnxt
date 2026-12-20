import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("Word / Character Counter preserves counts, keyword ranking, sample, and copied stats", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (text: string) => { document.body.dataset.copiedStats = text } },
    })
  })
  const response = await page.goto("/word-character-counter")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("Word Character Counter | Count Words and Characters Online")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/word-character-counter$/)

  const input = page.getByRole("textbox", { name: "Text input", exact: true })
  const exclude = page.getByRole("checkbox", { name: "Exclude spaces from character count" })
  const button = (name: string) => page.getByRole("button", { name, exact: true })
  const stat = (label: string, value: number) =>
    page.locator("main div").filter({ hasText: new RegExp(`^${label}\\s*${value}$`) }).first()
  const sample = await input.inputValue()
  expect(sample).toContain("Paste text here to count words")
  await expect(exclude).not.toBeChecked()

  await input.fill("Alpha alpha!\n\nBeta beta? I 😀")
  for (const [label, value] of [
    ["Words", 5], ["Characters", 29], ["No Spaces", 23],
    ["Sentences", 2], ["Paragraphs", 2], ["Lines", 3],
  ] as const) {
    await expect(stat(label, value)).toBeVisible()
  }
  const keywords = page.locator("main").getByText("40.0%", { exact: true })
  await expect(keywords).toHaveCount(2)
  await expect(keywords.nth(0).locator("..")).toContainText("alpha")
  await expect(keywords.nth(1).locator("..")).toContainText("beta")

  await exclude.press("Space")
  await expect(stat("Characters", 23)).toBeVisible()
  await button("Copy Stats").press("Enter")
  await expect(page.locator("body")).toHaveAttribute(
    "data-copied-stats",
    "Words: 5\nCharacters: 23\nSentences: 2\nParagraphs: 2\nReading time: 1 min",
  )
  await expect(page.getByRole("main").getByRole("status")).toContainText("Summary copied.")
  await button("Clear").press("Enter")
  await expect(input).toHaveValue("")
  await expect(exclude).toBeChecked()
  await expect(stat("Words", 0)).toBeVisible()
  await expect(page.getByText("1 min read", { exact: true })).toBeVisible()
  await expect(page.getByText("Keyword density appears after you add words.", { exact: true })).toBeVisible()

  await button("Load Sample").press("Enter")
  await expect(input).toHaveValue(sample)
  await expect(exclude).not.toBeChecked()
  await input.fill("Café naïve 👋")
  await expect(stat("Words", 3)).toBeVisible()
  await expect(stat("Characters", 13)).toBeVisible()
  await expect(page.getByText("33.3%", { exact: true }).locator("..")).toContainText("caf")
  await input.fill("word ".repeat(201))
  await expect(page.getByText("2 min read", { exact: true })).toBeVisible()
  await page.reload()
  await expect(input).toHaveValue(sample)
})

test("the text workspace handles focus mode, narrow screens, and clipboard denial", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("webtools_text_size", "xlarge")
    let attempts = 0
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          if (++attempts === 1) throw new Error("Permission denied")
          document.body.dataset.copiedStats = text
        },
      },
    })
  })
  await page.goto("/word-character-counter")
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Word / Character Counter")
  const workspace = main.getByRole("region", { name: "Word / Character Counter workspace" })
  const source = workspace.getByRole("region", { name: "Source", exact: true })
  const result = workspace.getByRole("region", { name: "Text Stats", exact: true })
  const input = source.getByRole("textbox", { name: "Text input", exact: true })
  const longWord = "a".repeat(160)
  await input.fill(longWord)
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
  const expand = source.getByRole("button", { name: "Expand Text input to focus mode" })
  await expand.press("Enter")
  const dialog = workspace.getByRole("dialog", { name: "Text input Focus Mode" })
  const expandedInput = dialog.getByRole("textbox", { name: "Text input" })
  await expect(expandedInput).toBeFocused()
  await expandedInput.fill("echo echo rebound")
  await page.keyboard.press("Tab")
  await expect(dialog.getByRole("button", { name: "Exit focus mode" })).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)
  await expect(expand).toBeFocused()
  await expect(input).toHaveValue("echo echo rebound")

  const status = result.getByRole("status")
  await expect(status).toContainText("3 words. 17 characters.")
  const keywordTable = workspace.getByRole("table", { name: "Keyword density" })
  await expect(keywordTable.getByRole("columnheader")).toHaveText(["Keyword", "Count", "Share"])
  const firstRow = keywordTable.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "echo", exact: true }) })
  await expect(firstRow.getByRole("cell")).toHaveText(["2", "66.7%"])
  const copy = source.getByRole("button", { name: "Copy Stats" })
  await copy.press("Enter")
  await expect(status).toContainText("Copy failed. Select the stats and copy them manually.")
  await expect(page.locator("body")).not.toHaveAttribute("data-copied-stats", /./)
  await copy.press("Enter")
  await expect(status).toContainText("Summary copied.")
  await expect(page.locator("body")).toHaveAttribute("data-copied-stats", /Words: 3/)

  const related = main.getByRole("navigation", { name: "Related tools" })
  expect(await related.getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href")))).toEqual([
    "/case-converter", "/text-diff-checker", "/markdown-previewer", "/html-to-markdown",
    "/json-formatter", "/base64-encoder-decoder", "/qr-code-generator",
  ])
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached counter analyzes text offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/word-character-counter")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/word-character-counter")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)

    await page.getByRole("textbox", { name: "Text input", exact: true }).fill("offline word count")
    const result = page.getByRole("region", { name: "Text Stats", exact: true })
    await expect(result.getByRole("status")).toContainText("3 words. 18 characters.")
    await expect(page.getByRole("table", { name: "Keyword density" }).getByRole("rowheader", { name: "offline" })).toBeVisible()
  })
})
