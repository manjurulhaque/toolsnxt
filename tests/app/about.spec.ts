import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

const sections = [
  ["mission", "Our Mission & Purpose"],
  ["zero-server-tech", "The Zero-Server Technology Architecture"],
  ["domains", "What You Can Do with the Tools"],
  ["editorial-standards", "Editorial Standards & Formula Accuracy"],
  ["accessibility-commitment", "Digital Accessibility & WCAG Standards"],
  ["publisher-contact", "Publisher Transparency & Contact Channels"],
] as const

test("About preserves its publishing details, sections, and navigation", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const response = await page.goto("/about")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle(/^About Us \| Mission & In-Browser Technology \| /)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/about$/)

  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("About Us")
  await expect(main.getByText("Effective: July 2, 2026", { exact: true })).toBeVisible()
  await expect(main.locator('time[datetime="2026-12-20"]')).toHaveText("December 20, 2026")
  await expect(main.getByText("Last modified: December 20, 2026", { exact: true })).toBeVisible()
  await expect(main.getByText("100% Local", { exact: true })).toBeVisible()
  await expect(main.getByRole("article").getByRole("heading", { name: "Questions or Clarifications?" })).toBeVisible()

  for (const [id, title] of sections) {
    const fragment = main.locator('a[href="#' + id + '"]')
    await expect(fragment).toContainText(title)
    await expect(main.locator("#" + id).getByRole("heading", { name: title, exact: true })).toBeVisible()
  }

  await main.locator('a[href="#publisher-contact"]').press("Enter")
  await expect(page).toHaveURL(/\/about#publisher-contact$/)
  const publisher = main.locator("#publisher-contact")
  await expect(publisher.getByRole("link", { name: "Contact & Support page" })).toHaveAttribute("href", "/contact")
  await expect(publisher.locator('a[href^="mailto:"]')).toHaveCount(1)
  await expect(main.getByRole("navigation", { name: "Legal documents", exact: true }).getByRole("link", { name: "Privacy Policy", exact: true })).toHaveAttribute("href", "/privacy")
  await publisher.getByRole("link", { name: "Contact & Support page" }).press("Enter")
  await expect(page).toHaveURL(/\/contact$/)
})

test("the About template exposes contents navigation at every width", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/about")
  const main = page.getByRole("main")
  const contents = main.getByRole("navigation", { name: "On This Page", exact: true })
  const article = main.getByRole("article", { name: "About Us", exact: true })
  const skipLink = page.getByRole("link", { name: "Skip to main content", exact: true })
  await skipLink.press("Enter")
  await expect(page.locator("#main-content")).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(main.getByRole("navigation", { name: "Breadcrumbs" }).getByRole("link", { name: "Home" })).toBeFocused()
  await expect(contents.getByRole("link")).toHaveText(sections.map(([, title]) => title))
  await expect(article.getByRole("heading", { level: 2 })).toHaveText([
    ...sections.map(([, title]) => title), "Questions or Clarifications?",
  ])

  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect(contents).toBeVisible()
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    const contentsBox = await contents.boundingBox()
    const articleBox = await article.boundingBox()
    if (width < 1024) {
      expect(contentsBox!.y + contentsBox!.height).toBeLessThanOrEqual(articleBox!.y)
    } else {
      expect(contentsBox!.x + contentsBox!.width).toBeLessThanOrEqual(articleBox!.x)
    }
  }

  await page.setViewportSize({ width: 320, height: 900 })
  const [id, title] = sections[sections.length - 1]
  await contents.getByRole("link", { name: title, exact: true }).press("Enter")
  await expect(page).toHaveURL(new RegExp(`#${id}$`))
  await expect(article.getByRole("region", { name: title, exact: true })).toBeFocused()
  const footerLinks = article.getByRole("navigation", { name: "Legal documents", exact: true })
  await expect(footerLinks.getByRole("link", { name: "About Us", exact: true })).toHaveAttribute("aria-current", "page")
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})
