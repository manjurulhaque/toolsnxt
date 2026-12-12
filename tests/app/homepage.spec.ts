import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("the homepage preserves its introduction, directory, and supporting content order", async ({ page }) => {
  await page.goto("/")
  await expect(page).toHaveTitle(/Free Browser Tools for PDFs, Images & More$/)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /^https?:\/\/[^/]+\/?$/)
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Free browser tools for everyday tasks.")
  await expect(main.getByRole("heading", { level: 2 })).toHaveText([
    "Browse by Category",
    "Why In-Browser Utilities Outperform Traditional Cloud Tools",
    "Comprehensive Browser Utilities Across 7 Disciplines",
    "Frequently Asked Questions",
    "Popular Free Web Utilities",
  ])
  const popular = main.getByRole("navigation", { name: "Popular tools" })
  await expect(popular.getByRole("link").first()).toHaveAttribute("href", "/pdf-merge")
  const question = main.locator("summary").filter({ hasText: "Can I use these web tools offline" })
  await question.press("Enter")
  await expect(main.getByText(/wait for the offline-ready message/)).toBeVisible()
})

test("the homepage keeps search, category filters, favorites, and history working", async ({ page }) => {
  await page.goto("/")
  const main = page.getByRole("main")
  const search = main.getByRole("searchbox", { name: "Search tools" })
  await search.fill("JSON Formatter")
  await expect(main.getByRole("heading", { name: /Search Results for/ })).toBeVisible()
  await expect(main.getByRole("article").getByRole("link", { name: /JSON Formatter/ })).toHaveAttribute("href", "/json-formatter")
  await main.getByRole("button", { name: /^PDF \(\d+\)$/ }).press("Enter")
  await expect(main.getByText("No matching tools found")).toBeVisible()
  await main.getByRole("button", { name: "Reset Filters" }).press("Enter")
  await expect(search).toHaveValue("")
  await expect(main.getByRole("heading", { name: "Browse by Category" })).toBeVisible()

  await main.getByRole("button", { name: "Favorite PDF Merge", exact: true }).press("Enter")
  await main.getByRole("button", { name: "Favorites (1)", exact: true }).press("Enter")
  await expect(main.getByRole("heading", { name: "Your Favorite Tools" })).toBeVisible()
  await expect(main.getByRole("article").getByRole("link", { name: /PDF Merge/ })).toHaveAttribute("href", "/pdf-merge")
  await main.getByRole("button", { name: "Compact list view" }).press("Enter")
  await expect(main.getByRole("button", { name: "Compact list view" })).toHaveAttribute("aria-pressed", "true")

  await page.goto("/json-formatter")
  await expect.poll(() => page.evaluate(() => localStorage.getItem("webtools_recents"))).toContain("/json-formatter")
  await page.goto("/")
  await expect(main.getByRole("heading", { name: "Pinned Favorites" })).toBeVisible()
  await expect(main.getByRole("heading", { name: "Recently Visited" })).toBeVisible()
  await expect(main.getByRole("button", { name: "Compact list view" })).toHaveAttribute("aria-pressed", "true")
  await main.getByRole("button", { name: "Clear history" }).press("Enter")
  await expect(main.getByRole("heading", { name: "Recently Visited" })).toHaveCount(0)
  await expect(main.getByRole("heading", { name: "Pinned Favorites" })).toBeVisible()
})

test("the homepage template supports skip-link navigation and narrow reflow", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/")
  const main = page.getByRole("main")
  const directory = main.getByRole("region", { name: "Tool directory" })
  const search = directory.getByRole("searchbox", { name: "Search tools" })
  const hasNoHorizontalOverflow = () => main.evaluate((element) => element.scrollWidth <= element.clientWidth)
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(hasNoHorizontalOverflow).toBe(true)
  }
  await page.setViewportSize({ width: 320, height: 900 })
  await page.getByRole("link", { name: "Skip to main content", exact: true }).press("Enter")
  await expect(page.locator("#main-content")).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(search).toBeFocused()
  await search.fill("a".repeat(200))
  await expect(directory.getByText("No matching tools found")).toBeVisible()
  await expect.poll(hasNoHorizontalOverflow).toBe(true)
  await directory.getByRole("button", { name: "Reset Filters" }).press("Enter")

  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})
