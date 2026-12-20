import { readFile } from "node:fs/promises"
import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("Robots.txt Generator preserves presets, directive formatting, and exact exports", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (value: string) => { document.body.dataset.copiedRobots = value } },
    })
  })
  const response = await page.goto("/robots-txt-generator")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("Robots.txt Generator | Create Custom robots.txt Online for SEO")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/robots-txt-generator$/)
  const main = page.getByRole("main")
  const input = (name: string) => main.getByRole("textbox", { name, exact: true })
  const button = (name: string) => main.getByRole("button", { name, exact: true })
  const output = main.locator("textarea[readonly]")
  const sampleSitemap = await input("Sitemap URL").inputValue()
  const sampleHost = await input("Host").inputValue()
  await expect(output).toHaveValue([
    "User-agent: *", "Allow: /", "Disallow: /admin", "Disallow: /api", "Disallow: /private",
    "", `Sitemap: ${sampleSitemap}`, `Host: ${sampleHost}`,
  ].join("\n"))
  await button("Block All").press("Enter")
  await expect(output).toHaveValue(/User-agent: \*\nDisallow: \/\n\nSitemap:/)
  await button("Public").press("Enter")
  await expect(output).toHaveValue(/User-agent: \*\nAllow: \/\n\nSitemap:/)
  await button("Private").press("Enter")
  await expect(input("Disallow paths")).toHaveValue("/admin\n/api\n/private")

  await input("User-agent").fill(" ExampleBot ")
  await input("Allow paths").fill(" docs\n/docs\n café\n\n*")
  await input("Disallow paths").fill("/admin\nadmin\n/*.pdf$")
  await input("Crawl delay").fill("-1")
  await expect(output).not.toHaveValue(/Crawl-delay/)
  await input("Crawl delay").fill(" 2.50 ")
  await input("Sitemap URL").fill(" https://fixture.example/sitemap.xml ")
  await input("Host").fill(" fixture.example ")
  const expectedOutput = [
    "User-agent: ExampleBot", "Allow: /docs", "Allow: /café", "Allow: *",
    "Disallow: /admin", "Disallow: /*.pdf$", "Crawl-delay: 2.5", "",
    "Sitemap: https://fixture.example/sitemap.xml", "Host: fixture.example",
  ].join("\n")
  await expect(output).toHaveValue(expectedOutput)
  await expect(main.getByText("2 blocked paths listed. A sitemap reference is included.")).toBeVisible()
  await button("Copy").press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-copied-robots", expectedOutput)
  const downloadPending = page.waitForEvent("download")
  await button("Download").press("Enter")
  const download = await downloadPending
  expect(download.suggestedFilename()).toBe("robots.txt")
  expect(await readFile(await download.path())).toEqual(Buffer.from(expectedOutput, "utf8"))

  await button("Block All").press("Enter")
  await expect(input("Sitemap URL")).toHaveValue(" https://fixture.example/sitemap.xml ")
  await expect(output).toHaveValue(/User-agent: \*\nDisallow: \/\nCrawl-delay: 2\.5/)
  await button("Clear").press("Enter")
  await expect(output).toHaveValue("User-agent: *")
  await expect(main.getByText("1 directive", { exact: true })).toBeVisible()
  await button("Load Sample").press("Enter")
  await expect(output).toHaveValue("User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api\nDisallow: /private")
})

test("the robots.txt workspace reflows and reports failed exports before retry", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("webtools_text_size", "xlarge")
    let copies = 0
    let downloads = 0
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          if (++copies === 1) throw new Error("Permission denied")
          document.body.dataset.copiedRobots = value
        },
      },
    })
    const createObjectURL = URL.createObjectURL.bind(URL)
    URL.createObjectURL = (object) => {
      if (object instanceof Blob && object.type === "text/plain;charset=utf-8" && ++downloads === 1) {
        throw new Error("Blob URL unavailable")
      }
      return createObjectURL(object)
    }
  })
  await page.goto("/robots-txt-generator")
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Robots.txt Generator")
  const workspace = main.getByRole("region", { name: "Robots.txt Generator workspace" })
  const settings = workspace.getByRole("region", { name: "Crawler rules" })
  const result = workspace.getByRole("region", { name: "Generated robots.txt" })
  const output = result.getByRole("textbox", { name: "robots.txt output" })
  const status = result.getByRole("status")
  await expect(result.getByText("7 directives", { exact: true })).toBeVisible()
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    const settingsBox = (await settings.boundingBox())!
    const resultBox = (await result.boundingBox())!
    if (width < 1024) {
      expect(settingsBox.y + settingsBox.height).toBeLessThanOrEqual(resultBox.y)
    } else {
      expect(settingsBox.x + settingsBox.width).toBeLessThanOrEqual(resultBox.x)
    }
  }

  await page.setViewportSize({ width: 320, height: 900 })
  const outputText = await output.inputValue()
  const expand = result.getByRole("button", { name: "Expand robots.txt output to focus mode" })
  await expand.press("Enter")
  const dialog = page.getByRole("dialog", { name: "robots.txt output Focus Mode" })
  const dialogOutput = dialog.getByRole("textbox", { name: "robots.txt output" })
  await expect(dialogOutput).toBeFocused()
  await expect(dialogOutput).toHaveAttribute("readonly", "")
  await expect(dialogOutput).toHaveValue(outputText)
  await page.keyboard.press("Escape")
  await expect(expand).toBeFocused()
  const copy = result.getByRole("button", { name: "Copy", exact: true })
  await copy.press("Enter")
  await expect(status).toHaveText("Copy failed. Select the robots.txt output and copy it manually.")
  await copy.press("Enter")
  await expect(status).toHaveText("robots.txt copied.")
  await expect(page.locator("body")).toHaveAttribute("data-copied-robots", outputText)
  const downloadButton = result.getByRole("button", { name: "Download", exact: true })
  await downloadButton.press("Enter")
  await expect(status).toHaveText("Could not start the robots.txt download.")
  await expect(output).toHaveValue(outputText)
  const downloadPending = page.waitForEvent("download")
  await downloadButton.press("Enter")
  const download = await downloadPending
  expect(await readFile(await download.path())).toEqual(Buffer.from(outputText, "utf8"))
  await expect(status).toHaveText("robots.txt download started.")
  const table = main.getByRole("region", { name: "Robots.txt directives table" })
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

  test("the cached generator updates crawler rules offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/robots-txt-generator")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/robots-txt-generator")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    await page.getByRole("button", { name: "Clear", exact: true }).press("Enter")
    await page.getByRole("textbox", { name: "Disallow paths" }).fill("offline")
    await expect(page.getByRole("textbox", { name: "robots.txt output" })).toHaveValue("User-agent: *\nDisallow: /offline")
  })
})
