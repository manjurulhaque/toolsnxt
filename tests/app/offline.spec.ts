import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

const cachedToolPaths = [
  "/image-to-pdf", "/pdf-merge", "/pdf-split", "/pdf-page-organizer", "/pdf-compress", "/pdf-to-images",
  "/image-converter", "/image-resizer", "/batch-image-compressor", "/image-to-favicon", "/image-to-ascii-art", "/qr-code-generator",
]

test("the offline page preserves its indexing rules and cached tool order", async ({ page, request }) => {
  const response = await page.goto("/offline")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle(/^Offline Mode \| /)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow")
  const main = page.getByRole("main")
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("You Are Browsing Offline")
  await expect(main.getByRole("link", { name: "Go to Home Directory" })).toHaveAttribute("href", "/")
  await expect(main.getByRole("button", { name: "Retry Connection" })).toBeVisible()
  expect(await main.locator('a[href]:not([href="/"])').evaluateAll((links) => links.map((link) => link.getAttribute("href"))))
    .toEqual(cachedToolPaths)

  const [robots, sitemap] = await Promise.all([request.get("/robots.txt"), request.get("/sitemap.xml")])
  expect(await robots.text()).toContain("Disallow: /offline")
  expect(await sitemap.text()).not.toMatch(/\/offline<\/loc>/)
})

test("recovery actions and cached tools are accessible at narrow widths", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/offline")
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  const recovery = main.getByRole("region", { name: "You Are Browsing Offline" })
  const tools = main.getByRole("navigation", { name: "Cached Offline Utilities" })
  await expect(main.getByRole("heading", { level: 1 })).toHaveCount(1)
  await expect(tools.getByRole("link")).toHaveCount(cachedToolPaths.length)

  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
  }

  await page.setViewportSize({ width: 320, height: 900 })
  await page.getByRole("link", { name: "Skip to main content" }).press("Enter")
  await expect(page.locator("#main-content")).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(recovery.getByRole("link", { name: "Go to Home Directory" })).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(recovery.getByRole("button", { name: "Retry Connection" })).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(tools.getByRole("link", { name: /^Image to PDF/ })).toBeFocused()

  const results = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(results.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("an uncached request gets the offline page and retry reloads the requested tool", async ({ page, context }) => {
    const requestedPath = "/percentage-calculator"
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/offline")))).toBe(true)
    const wasCached = await page.evaluate(async (path) => {
      for (const name of await caches.keys()) {
        if (name.startsWith("webtools-pages-")) {
          const cache = await caches.open(name)
          if (await cache.delete(path)) return true
        }
      }
      return false
    }, requestedPath)
    expect(wasCached).toBe(true)

    await context.setOffline(true)
    const fallback = await page.goto(requestedPath)
    expect(fallback?.status()).toBe(503)
    expect(fallback?.fromServiceWorker()).toBe(true)
    await expect(page).toHaveURL(new RegExp(`${requestedPath}$`))
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("You Are Browsing Offline")

    await context.setOffline(false)
    const reloaded = page.waitForResponse((response) =>
      response.request().isNavigationRequest() && new URL(response.url()).pathname === requestedPath,
    )
    await page.getByRole("button", { name: "Retry Connection" }).press("Enter")
    expect((await reloaded).status()).toBe(200)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Percentage Calculator")
  })

  test("a cached tool opens from the offline page without a connection", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/image-to-pdf")))).toBe(true)
    await context.setOffline(true)
    await page.reload()
    await page.getByRole("main").getByRole("link", { name: /Image to PDF/i }).press("Enter")
    await expect(page).toHaveURL(/\/image-to-pdf$/)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Image to PDF Converter")
  })
})
