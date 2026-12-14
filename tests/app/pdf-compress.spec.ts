import { readFile } from "node:fs/promises"
import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"
import { PDFDocument } from "pdf-lib"

async function fixture(name: string, compact = false) {
  const pdf = await PDFDocument.create({ updateMetadata: false })
  if (!compact) {
    pdf.setTitle("Quarterly report")
    pdf.setAuthor("Example author")
  }
  for (let index = 0; index < (compact ? 1 : 8); index++) pdf.addPage([240 + index, 360])
  return { name, mimeType: "application/pdf", buffer: Buffer.from(await pdf.save({ useObjectStreams: compact })) }
}

async function compress(page: Page, name: string) {
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download Compressed PDF", exact: true }).press("Enter"),
  ])
  expect(download.suggestedFilename()).toBe(name)
  const bytes = await readFile(await download.path())
  return { bytes, pdf: await PDFDocument.load(bytes, { updateMetadata: false }) }
}

test("PDF Compress preserves pages, mode-specific metadata, and no-savings downloads", async ({ page }) => {
  expect((await page.goto("/pdf-compress"))?.status()).toBe(200)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/pdf-compress$/)
  const main = page.getByRole("main")
  const picker = main.locator('input[type="file"][accept="application/pdf,.pdf"]')
  await expect(main.getByRole("button", { name: "Download Compressed PDF" })).toBeDisabled()
  const original = await fixture("report.v1.pdf")
  await picker.setInputFiles(original)
  await expect(main.getByRole("status")).toHaveText("report.v1.pdf loaded with 8 pages.")
  const balanced = await compress(page, "report.v1-compressed.pdf")
  expect(balanced.bytes.length).toBeLessThan(original.buffer.length)
  expect(balanced.pdf.getTitle()).toBe("Quarterly report")
  expect(balanced.pdf.getAuthor()).toBe("Example author")
  const sizes = Array.from({ length: 8 }, (_, index) => ({ width: 240 + index, height: 360 }))
  expect(balanced.pdf.getPages().map((item) => item.getSize())).toEqual(sizes)

  await main.getByRole("button", { name: "Smallest", exact: true }).press("Enter")
  const smallest = await compress(page, "report.v1-compressed.pdf")
  expect(smallest.pdf.getTitle()).toBe("")
  expect(smallest.pdf.getAuthor()).toBe("")
  expect(smallest.pdf.getPages().map((item) => item.getSize())).toEqual(sizes)

  await main.getByRole("button", { name: "Balanced", exact: true }).press("Enter")
  const compact = await fixture("compact.pdf", true)
  await picker.setInputFiles(compact)
  await expect(main.getByRole("status")).toHaveText("compact.pdf loaded with 1 page.")
  const optimized = await compress(page, "compact-compressed.pdf")
  expect(optimized.pdf.getPageCount()).toBe(1)
  expect(optimized.bytes.length).toBeGreaterThanOrEqual(compact.buffer.length)
  await expect(main.getByRole("status")).toContainText("already tightly compressed")
})

test("PDF Compress exposes file errors and size results at narrow widths", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/pdf-compress")
  const main = page.getByRole("main")
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("PDF Compress")
  await expect(main.getByRole("navigation", { name: "Related tools" }).getByRole("link")).toHaveCount(7)
  const workspace = main.getByRole("region", { name: "PDF Compress workspace" })
  const source = workspace.getByRole("region", { name: "Source PDF" })
  const picker = source.getByLabel("Choose PDF", { exact: true })
  const output = workspace.getByRole("region", { name: "Output" })
  await picker.setInputFiles({ name: "broken.pdf", mimeType: "application/pdf", buffer: Buffer.from("invalid") })
  await expect(picker).toHaveAccessibleDescription(/That PDF could not be read/)
  const name = "long-document-name-".repeat(7)
  await picker.setInputFiles(await fixture(name + ".pdf"))
  await expect(source.getByRole("status")).toContainText("loaded with 8 pages")
  await expect(picker).not.toHaveAttribute("aria-invalid", "true")
  await compress(page, name + "-compressed.pdf")
  await expect(output.getByText("Saved", { exact: true })).toBeVisible()
  await expect(output.getByText(/^\d+\.\d%$/)).toBeVisible()
  for (const width of [1280, 768, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
  }
  const checks = await new AxeBuilder({ page }).include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
  await source.getByRole("button", { name: "Clear", exact: true }).press("Enter")
  await expect(picker).toBeFocused()
  await expect(source.getByRole("button", { name: "Download Compressed PDF" })).toBeDisabled()
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached compressor exports an optimized PDF offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/pdf-compress")))).toBe(true)
    await context.setOffline(true)
    expect((await page.goto("/pdf-compress"))?.fromServiceWorker()).toBe(true)
    const original = await fixture("offline.pdf")
    await page.getByLabel("Choose PDF").setInputFiles(original)
    const result = await compress(page, "offline-compressed.pdf")
    expect(result.bytes.length).toBeLessThan(original.buffer.length)
    expect(result.pdf.getPageCount()).toBe(8)
  })
})
