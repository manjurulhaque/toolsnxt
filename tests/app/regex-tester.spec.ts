import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("Regex Tester preserves live highlights, indices, groups, and clipboard text", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (value: string) => { document.body.dataset.copiedText = value } },
    })
  })
  await page.goto("/regex-tester")
  const pattern = page.getByRole("textbox", { name: "Pattern", exact: true })
  const text = page.getByRole("textbox", { name: "Test text", exact: true })
  const highlights = page.getByRole("region", { name: "Highlighted regular expression matches" })
  const global = page.getByRole("button", { name: "g: Global" })
  const ignoreCase = page.getByRole("button", { name: "i: Ignore case" })
  const sticky = page.getByRole("button", { name: "y: Sticky" })
  const copy = page.getByRole("button", { name: "Copy Matches" })
  const samplePattern = await pattern.inputValue()
  const sampleText = await text.inputValue()
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/regex-tester$/)
  await expect(global).toHaveAttribute("aria-pressed", "true")

  await pattern.fill("(cat)(s)?")
  await text.fill("cats Cat cat")
  await expect(highlights.locator("mark")).toHaveText(["cats", "cat"])
  await expect(page.getByText("index 0", { exact: true })).toBeVisible()
  await expect(page.getByText("index 9", { exact: true })).toBeVisible()
  await expect(page.getByText("$2: s", { exact: true })).toBeVisible()
  await expect(page.getByText("$2: (empty)", { exact: true })).toBeVisible()
  await global.press("Space")
  await expect(highlights.locator("mark")).toHaveText(["cats", "cat"])
  await ignoreCase.press("Space")
  await expect(highlights.locator("mark")).toHaveText(["cats", "Cat", "cat"])
  await copy.press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-copied-text", "cats\nCat\ncat")

  await sticky.press("Space")
  await expect(highlights.locator("mark")).toHaveText(["cats"])
  await sticky.press("Space")
  await pattern.fill("^")
  await expect(page.getByText("index 0", { exact: true })).toBeVisible()
  await copy.press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-copied-text", "")

  await page.getByRole("button", { name: "Clear", exact: true }).press("Enter")
  await expect(pattern).toHaveValue("")
  await expect(text).toHaveValue("")
  await expect(global).toHaveAttribute("aria-pressed", "false")
  await expect(ignoreCase).toHaveAttribute("aria-pressed", "true")
  await copy.press("Enter")
  await expect(page.getByText("No matches to copy.", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "Load Sample", exact: true }).press("Enter")
  await expect(pattern).toHaveValue(samplePattern)
  await expect(text).toHaveValue(sampleText)
  await expect(global).toHaveAttribute("aria-pressed", "true")
  await expect(ignoreCase).toHaveAttribute("aria-pressed", "false")
})

test("Regex Tester shows no matches and recovers from an invalid query", async ({ page }) => {
  await page.goto("/regex-tester")
  const pattern = page.getByRole("textbox", { name: "Pattern", exact: true })
  const text = page.getByRole("textbox", { name: "Test text", exact: true })
  const highlights = page.getByRole("region", { name: "Highlighted regular expression matches" })
  await text.fill("cats and dogs")
  await pattern.fill("birds")
  await expect(highlights).toHaveText("cats and dogs")
  await expect(page.getByText("No matches found.")).toBeVisible()
  await pattern.fill("[")
  await expect(page.locator('main [role="alert"]')).toContainText(/Invalid regular expression/)
  await expect(text).toHaveValue("cats and dogs")
  await pattern.fill("dogs")
  await expect(page.locator('main [role="alert"]')).toHaveCount(0)
  await expect(highlights.locator("mark")).toHaveText(["dogs"])
})

test("lookup results reflow, scroll by keyboard, and connect errors to the query", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("webtools_text_size", "xlarge")
    let attempts = 0
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (value: string) => {
          if (++attempts === 1) throw new Error("Permission denied")
          document.body.dataset.copiedText = value
        },
      },
    })
  })
  await page.goto("/regex-tester")
  const main = page.getByRole("main")
  const workspace = main.getByRole("region", { name: "Regex Tester workspace" })
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Regex Tester")
  await expect(workspace).toHaveAttribute("id", "regex-lookup-workspace")
  await expect(main.getByRole("navigation", { name: "Breadcrumbs" }).getByRole("link", { name: "Home" })).toHaveAttribute("href", "/")
  await expect(main.getByRole("heading", { name: "How to Use the Regex Tester" })).toBeVisible()
  await expect(main.getByRole("navigation", { name: "Related tools" }).getByRole("link")).toHaveText([
    "JSON Formatter", "HTML, CSS & JavaScript Minifier", "Case Converter",
    "Word & Character Counter", "Text Diff Checker", "URL Encoder / Decoder",
  ])
  const search = workspace.getByRole("region", { name: "Search", exact: true })
  const results = workspace.getByRole("region", { name: "Results", exact: true })
  const feedback = results.getByRole("status")
  const pattern = search.getByRole("textbox", { name: "Pattern", exact: true })
  const text = search.getByRole("textbox", { name: "Test text", exact: true })
  await pattern.fill("[")
  await expect(pattern).toHaveAttribute("aria-invalid", "true")
  await expect(pattern).toHaveAccessibleDescription(/Invalid regular expression/)
  await expect(results.getByRole("alert")).toHaveCount(1)

  const longMatch = "a".repeat(500)
  await pattern.fill("(a+)")
  await text.fill([longMatch, ...Array<string>(30).fill("a")].join(" "))
  await expect(pattern).not.toHaveAttribute("aria-invalid")
  await expect(feedback).toHaveText("31 matches")
  const details = results.getByRole("region", { name: "Match Details" })
  await expect(details.getByRole("listitem")).toHaveCount(31)
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    expect(await details.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    const searchBox = await search.boundingBox()
    const resultsBox = await results.boundingBox()
    if (width < 1024) {
      expect(searchBox!.y + searchBox!.height).toBeLessThanOrEqual(resultsBox!.y)
    } else {
      expect(searchBox!.x + searchBox!.width).toBeLessThanOrEqual(resultsBox!.x)
    }
  }

  const copy = results.getByRole("button", { name: "Copy Matches" })
  await copy.press("Enter")
  await expect(feedback).toContainText("Copy failed.")
  await expect(copy).toBeFocused()
  await copy.press("Enter")
  await expect(feedback).toContainText("Matches copied.")
  await expect(page.locator("body")).toHaveAttribute("data-copied-text", [longMatch, ...Array<string>(30).fill("a")].join("\n"))

  await page.setViewportSize({ width: 320, height: 900 })
  await details.press("End")
  await expect(details).toBeFocused()
  await expect.poll(() => details.evaluate((element) => element.scrollTop)).toBeGreaterThan(0)

  const flagsTable = main.getByRole("region", { name: "JavaScript regex flags" })
  await expect(flagsTable.getByRole("rowheader")).toHaveText(["g", "i", "m", "s", "u", "y"])
  await flagsTable.press("ArrowRight")
  await expect(flagsTable).toBeFocused()
  await expect.poll(() => flagsTable.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)

  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test("Unicode zero-length matches advance past a surrogate pair", async ({ page }) => {
  await page.goto("/regex-tester")
  await page.getByRole("textbox", { name: "Pattern", exact: true }).fill("(?=)")
  await page.getByRole("textbox", { name: "Test text", exact: true }).fill("\u{1f600}a")
  await page.getByRole("button", { name: "u: Unicode" }).press("Space")
  const details = page.getByRole("region", { name: "Match Details" })
  await expect(details.getByRole("listitem")).toHaveCount(3)
  await expect(details.getByText(/^index /)).toHaveText(["index 0", "index 2", "index 3"])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached Regex Tester matches an edited pattern offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/regex-tester")))).toBe(true)
    await context.setOffline(true)
    expect((await page.goto("/regex-tester"))?.fromServiceWorker()).toBe(true)
    const workspace = page.getByRole("region", { name: "Regex Tester workspace" })
    await workspace.getByRole("textbox", { name: "Pattern", exact: true }).fill("(cat|dog)")
    await workspace.getByRole("textbox", { name: "Test text", exact: true }).fill("cat and dog")
    const results = workspace.getByRole("region", { name: "Results", exact: true })
    await expect(results.getByRole("status")).toHaveText("2 matches")
    await expect(results.locator("mark")).toHaveText(["cat", "dog"])
  })
})
