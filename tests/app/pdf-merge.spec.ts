import { readFile } from "node:fs/promises"
import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"
import { PDFDocument } from "pdf-lib"

async function pdfFixture(name: string, sizes: [number, number][]) {
  const pdf = await PDFDocument.create()
  for (const size of sizes) pdf.addPage(size)
  return { name, mimeType: "application/pdf", buffer: Buffer.from(await pdf.save()) }
}

async function downloadMerge(page: Page) {
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download Merged PDF", exact: true }).press("Enter"),
  ])
  expect(download.suggestedFilename()).toBe("merged.pdf")
  const result = await PDFDocument.load(await readFile(await download.path()))
  return result.getPages().map((entry) => [entry.getWidth(), entry.getHeight()])
}

test("PDF Merge preserves append, reorder, removal, and every page in the output", async ({ page }) => {
  expect((await page.goto("/pdf-merge"))?.status()).toBe(200)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/pdf-merge$/)
  const main = page.getByRole("main")
  const picker = main.getByLabel("Choose PDFs")
  const merge = main.getByRole("button", { name: "Download Merged PDF", exact: true })
  await expect(merge).toBeDisabled()
  await picker.setInputFiles(await pdfFixture("first.pdf", [[201, 301], [202, 302]]))
  await expect(main.getByRole("status")).toHaveText("1 PDF added.")
  await expect(merge).toBeDisabled()
  await picker.setInputFiles([
    await pdfFixture("second.pdf", [[401, 501]]),
    await pdfFixture("discard.pdf", [[601, 701]]),
  ])
  await expect(main.getByRole("status")).toHaveText("2 PDFs added.")
  await expect(main.getByText(/\/ 2 pages$/)).toBeVisible()
  await main.getByRole("button", { name: "Move second.pdf up", exact: true }).press("Enter")
  await main.getByRole("button", { name: "Remove discard.pdf", exact: true }).press("Enter")
  await expect(main.getByRole("button", { name: "Move second.pdf up", exact: true })).toBeDisabled()
  expect(await downloadMerge(page)).toEqual([[401, 501], [201, 301], [202, 302]])
  await expect(main.getByRole("status")).toHaveText("Merged 2 PDFs into 3 pages.")
  await main.getByRole("button", { name: "Clear", exact: true }).press("Enter")
  await expect(merge).toBeDisabled()
})

test("the workspace describes file errors, recovers from a failed merge, and reflows", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/pdf-merge")
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("PDF Merge")
  await expect(main.getByRole("navigation", { name: "Related tools" }).getByRole("link")).toHaveCount(8)
  const workspace = main.getByRole("region", { name: "PDF Merge workspace" })
  const settings = workspace.getByRole("region", { name: "Merge settings" })
  const order = workspace.getByRole("list", { name: "PDF merge order" })
  const picker = settings.getByLabel("Choose PDFs")
  await picker.setInputFiles({ name: "plain.txt", mimeType: "text/plain", buffer: Buffer.from("text") })
  await expect(picker).toHaveAccessibleDescription(/Choose at least one PDF file/)
  const name = "long-file-name-".repeat(10) + ".pdf"
  await picker.setInputFiles([
    await pdfFixture(name, [[201, 301]]),
    { name: "broken.pdf", mimeType: "application/pdf", buffer: Buffer.from("invalid PDF") },
    await pdfFixture("final.pdf", [[401, 501]]),
  ])
  await expect(picker).not.toHaveAttribute("aria-invalid", "true")
  await expect(order.getByRole("listitem").filter({ hasText: "broken.pdf" })).toContainText("Page count unavailable")
  await settings.getByRole("button", { name: "Download Merged PDF" }).press("Enter")
  await expect(settings.getByRole("status")).toContainText("Something went wrong while merging")
  await order.getByRole("button", { name: "Remove broken.pdf" }).press("Enter")
  await expect(order).toBeFocused()
  await order.getByRole("button", { name: "Move final.pdf up" }).press("Enter")
  await expect(order).toBeFocused()
  await expect(settings.getByRole("status")).toHaveText("Moved final.pdf to position 1 of 2.")
  expect(await downloadMerge(page)).toEqual([[401, 501], [201, 301]])

  for (const width of [1280, 768, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
  }
  const checks = await new AxeBuilder({ page }).include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
  await settings.getByRole("button", { name: "Clear", exact: true }).press("Enter")
  await expect(picker).toBeFocused()
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached tool merges and downloads local PDFs offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/pdf-merge")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/pdf-merge")
    expect(response?.fromServiceWorker()).toBe(true)
    await page.getByLabel("Choose PDFs").setInputFiles([
      await pdfFixture("first.pdf", [[100, 200]]),
      await pdfFixture("second.pdf", [[300, 400]]),
    ])
    await expect(page.getByRole("main").getByRole("status")).toHaveText("2 PDFs added.")
    expect(await downloadMerge(page)).toEqual([[100, 200], [300, 400]])
  })
})
