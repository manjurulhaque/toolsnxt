import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

const pages = [
  { path: "privacy", title: "Privacy Policy", fragments: ["core-principle", "data-handled", "local-storage", "analytics-telemetry", "advertising-policy", "infrastructure-security", "data-retention-sharing", "gdpr-ccpa-rights", "children-privacy", "security-measures", "updates-contact"] },
  { path: "terms", title: "Terms of Use", fragments: ["acceptance", "service-nature", "acceptable-use", "ownership", "platform-ip", "precision-limits", "warranty-disclaimer", "liability-limits", "indemnification", "open-source", "modifications", "governing-law"] },
  { path: "cookies", title: "Cookie & Web Storage Policy", fragments: ["overview", "cookies-vs-storage", "inventory", "advertising-policy", "analytics", "management-guide", "privacy-signals", "updates-contact"] },
  { path: "disclaimer", title: "Disclaimer & Professional Limits", fragments: ["general-scope", "medical-health", "financial-loan", "security-crypto", "developer-minifiers", "units-timezones", "no-professional-rel", "verification-duty"] },
] as const

for (const { path, title, fragments } of pages) {
  test(`${title} preserves its route, dates, and section links`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const response = await page.goto(`/${path}`)
    expect(response?.status()).toBe(200)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`/${path}$`))
    const main = page.getByRole("main")
    await expect(main).toHaveCount(1)
    await expect(main.getByRole("heading", { level: 1 })).toHaveText(title)
    await expect(main.getByText("Effective: July 2, 2026", { exact: true })).toBeVisible()
    await expect(main.getByText("Last Reviewed: October 2026", { exact: true })).toBeVisible()

    const article = main.getByRole("article")
    for (const fragment of fragments) {
      await expect(main.locator(`a[href="#${fragment}"]`)).toBeVisible()
      await expect(article.locator(`#${fragment}`).getByRole("heading", { level: 2 })).toBeVisible()
    }
    if (path === "privacy") {
      await expect(article.locator("#children-privacy").getByRole("heading")).toHaveText("Children's Privacy (COPPA Compliance)")
    }
    if (path === "terms") {
      await expect(article.locator("#warranty-disclaimer").getByRole("heading")).toHaveText("Disclaimer of Warranties (\"AS-IS\" Basis)")
    }
    const last = fragments[fragments.length - 1]
    await main.locator(`a[href="#${last}"]`).press("Enter")
    await expect(page).toHaveURL(new RegExp(`/${path}#${last}$`))
    const footer = article.getByRole("navigation", { name: "Legal documents", exact: true })
    await expect(footer.locator(`a[href="/${path}"]`)).toHaveAttribute("aria-current", "page")
    await expect(footer.getByRole("link", { name: "Contact & Support", exact: true })).toHaveAttribute("href", "/contact")
  })

  test(`${title} reflows and supports keyboard access to the document`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
    await page.goto(`/${path}`)
    const main = page.getByRole("main")
    const contents = main.getByRole("navigation", { name: "On This Page", exact: true })
    const article = main.getByRole("article", { name: title, exact: true })
    const links = contents.getByRole("link")
    await expect(links).toHaveCount(fragments.length)
    expect(await links.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href"))))
      .toEqual(fragments.map((fragment) => `#${fragment}`))

    for (const width of [320, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 })
      await expect(contents).toBeVisible()
      await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    }

    await page.setViewportSize({ width: 320, height: 900 })
    await page.getByRole("link", { name: "Skip to main content", exact: true }).press("Enter")
    await expect(page.locator("#main-content")).toBeFocused()
    await page.keyboard.press("Tab")
    await expect(main.getByRole("navigation", { name: "Breadcrumbs" }).getByRole("link", { name: "Home" })).toBeFocused()

    const last = fragments[fragments.length - 1]
    await links.last().press("Enter")
    await expect(page).toHaveURL(new RegExp(`#${last}$`))
    await expect(article.locator(`#${last}`)).toBeFocused()

    if (path === "privacy" || path === "cookies") {
      const tableLabel = path === "privacy" ? "Local storage table" : "Client storage keys table"
      const scrollRegion = article.getByRole("region", { name: tableLabel, exact: true })
      await expect(scrollRegion.getByRole("table").getByRole("columnheader")).toHaveCount(path === "privacy" ? 4 : 5)
      await scrollRegion.press("ArrowRight")
      await expect(scrollRegion).toBeFocused()
      await expect.poll(() => scrollRegion.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
    }

    const results = await new AxeBuilder({ page })
      .include("main")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze()
    expect(results.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
  })
}
