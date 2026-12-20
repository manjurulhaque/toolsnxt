import { readFile } from "node:fs/promises"
import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("XML Sitemap Generator preserves URL resolution, metadata, and exact exports", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (value: string) => { document.body.dataset.copiedXml = value } },
    })
  })
  const response = await page.goto("/xml-sitemap-generator")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("XML Sitemap Generator | Create Valid sitemap.xml for SEO")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/xml-sitemap-generator$/)
  const main = page.getByRole("main")
  const base = main.getByRole("textbox", { name: "Base URL", exact: true })
  const paths = main.getByRole("textbox", { name: "URLs or paths", exact: true })
  const output = main.getByRole("textbox", { name: "Generated XML sitemap", exact: true })
  const frequency = main.getByRole("combobox", { name: "Change frequency", exact: true })
  const priority = main.getByRole("spinbutton", { name: "Priority", exact: true })
  const includeDate = main.getByRole("checkbox", { name: "Last modified", exact: true })
  const date = main.getByLabel("Date", { exact: true })
  const button = (name: string) => main.getByRole("button", { name, exact: true })
  const sampleBase = await base.inputValue()
  const samplePaths = "/\n/about\n/tools/image-converter\n/blog/first-post"
  await expect(paths).toHaveValue(samplePaths)
  await expect(frequency).toHaveValue("weekly")
  await expect(priority).toHaveValue("0.8")
  await expect(includeDate).toBeChecked()
  await expect(output).toHaveAttribute("readonly", "")

  await base.fill("fixture.example///")
  await paths.fill(" /about\nabout\n\n/search?q=x&sort=y\nhttps://elsewhere.example/contact\n")
  await frequency.selectOption("monthly")
  await priority.fill("2")
  await date.fill("2024-03-01")
  const expectedXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...["https://fixture.example/about", "https://fixture.example/search?q=x&amp;sort=y", "https://elsewhere.example/contact"]
      .flatMap((url) => [
        "  <url>",
        `    <loc>${url}</loc>`,
        "    <lastmod>2024-03-01</lastmod>",
        "    <changefreq>monthly</changefreq>",
        "    <priority>1.0</priority>",
        "  </url>",
      ]),
    "</urlset>",
  ].join("\n")
  await expect(output).toHaveValue(expectedXml)
  await button("Copy XML").press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-copied-xml", expectedXml)
  const downloadPending = page.waitForEvent("download")
  await button("Download").press("Enter")
  const download = await downloadPending
  expect(download.suggestedFilename()).toBe("sitemap.xml")
  expect(await readFile(await download.path())).toEqual(Buffer.from(expectedXml, "utf8"))

  await includeDate.press("Space")
  await expect(date).toBeDisabled()
  await expect(output).toHaveValue(expectedXml.replaceAll("    <lastmod>2024-03-01</lastmod>\n", ""))
  await base.fill("")
  await expect(output).not.toHaveValue(/fixture\.example/)
  await expect(output).toHaveValue(/<loc>https:\/\/elsewhere\.example\/contact<\/loc>/)
  await button("Clear").press("Enter")
  await expect(paths).toHaveValue("")
  await expect(output).not.toHaveValue(/<loc>/)
  await expect(main.getByText("0 URLs", { exact: true })).toBeVisible()
  await button("Copy XML").press("Enter")
  await expect(main.getByText("Add at least one valid URL or path before copying.", { exact: true })).toBeVisible()
  await button("Load Sample").press("Enter")
  await expect(base).toHaveValue(sampleBase)
  await expect(paths).toHaveValue(samplePaths)
  await expect(frequency).toHaveValue("weekly")
  await expect(priority).toHaveValue("0.8")
  await expect(includeDate).toBeChecked()
})

test("the sitemap workspace initializes the date in the browser, reflows, and supports export retry", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2032-02-29T23:30:00Z"))
  await page.addInitScript(() => {
    localStorage.setItem("webtools_text_size", "xlarge")
    let copies = 0
    let downloads = 0
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          if (++copies === 1) throw new Error("Permission denied")
          document.body.dataset.copiedXml = value
        },
      },
    })
    const createObjectURL = URL.createObjectURL.bind(URL)
    URL.createObjectURL = (object) => {
      if (object instanceof Blob && object.type === "application/xml;charset=utf-8" && ++downloads === 1) {
        throw new Error("Blob URL unavailable")
      }
      return createObjectURL(object)
    }
  })
  const pageErrors: string[] = []
  page.on("pageerror", (error) => pageErrors.push(error.message))
  const response = await page.goto("/xml-sitemap-generator")
  expect(response?.status()).toBe(200)
  expect(await response!.text()).toMatch(/<input\b[^>]*\bid="last-modified"[^>]*\bvalue=""[^>]*>/)
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("XML Sitemap Generator")
  const workspace = main.getByRole("region", { name: "XML Sitemap Generator workspace" })
  const settings = workspace.getByRole("region", { name: "Sitemap settings" })
  const result = workspace.getByRole("region", { name: "Generated XML", exact: true })
  const output = result.getByRole("textbox", { name: "Generated XML sitemap", exact: true })
  await expect(settings.getByLabel("Date", { exact: true })).toHaveValue("2032-02-29")
  await expect(output).toHaveValue(/<lastmod>2032-02-29<\/lastmod>/)
  await expect(result.getByText("4 URLs", { exact: true })).toBeVisible()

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
  const expand = result.getByRole("button", { name: "Expand Generated XML sitemap to focus mode" })
  await expand.press("Enter")
  const dialog = page.getByRole("dialog", { name: "Generated XML sitemap Focus Mode" })
  const editor = dialog.getByRole("textbox", { name: "Generated XML sitemap" })
  await expect(editor).toBeFocused()
  await expect(editor).toHaveAttribute("readonly", "")
  await expect(editor).toHaveValue(outputText)
  await page.keyboard.press("Escape")
  await expect(expand).toBeFocused()

  const status = result.getByRole("status")
  const copy = result.getByRole("button", { name: "Copy XML", exact: true })
  await copy.press("Enter")
  await expect(status).toHaveText("Copy failed. Select the XML and copy it manually.")
  await copy.press("Enter")
  await expect(status).toHaveText("Sitemap XML copied.")
  await expect(page.locator("body")).toHaveAttribute("data-copied-xml", outputText)
  const downloadButton = result.getByRole("button", { name: "Download", exact: true })
  await downloadButton.press("Enter")
  await expect(status).toHaveText("Could not start the sitemap download.")
  await expect(output).toHaveValue(outputText)
  const downloadPending = page.waitForEvent("download")
  await downloadButton.press("Enter")
  const download = await downloadPending
  expect(await readFile(await download.path())).toEqual(Buffer.from(outputText, "utf8"))
  await expect(status).toHaveText("sitemap.xml download started.")

  const table = main.getByRole("region", { name: "Sitemap XML schema table" })
  await table.focus()
  await table.press("ArrowRight")
  await expect.poll(() => table.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
  expect(pageErrors).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached sitemap generator resolves paths using the current UTC date offline", async ({ page, context }) => {
    await page.clock.setFixedTime(new Date("2032-03-01T00:30:00Z"))
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/xml-sitemap-generator")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/xml-sitemap-generator")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    await expect(page.getByLabel("Date", { exact: true })).toHaveValue("2032-03-01")
    await page.getByRole("textbox", { name: "Base URL", exact: true }).fill("offline.example")
    await page.getByRole("textbox", { name: "URLs or paths", exact: true }).fill("/ready")
    const output = page.getByRole("textbox", { name: "Generated XML sitemap" })
    await expect(output).toHaveValue(/<loc>https:\/\/offline\.example\/ready<\/loc>\n    <lastmod>2032-03-01<\/lastmod>/)
  })
})
