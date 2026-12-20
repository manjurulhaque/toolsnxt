import { readFile } from "node:fs/promises"
import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Download } from "@playwright/test"
import { PDFDocument } from "pdf-lib"

const sizes: [number, number][] = [[200, 300], [400, 500], [600, 700]]

async function pdfFixture(name: string) {
  const pdf = await PDFDocument.create()
  sizes.forEach((size) => pdf.addPage(size))
  return { name, mimeType: "application/pdf", buffer: Buffer.from(await pdf.save()) }
}

async function readSizes(download: Download) {
  const pdf = await PDFDocument.load(await readFile(await download.path()))
  return pdf.getPages().map((page) => [page.getWidth(), page.getHeight()])
}

test("PDF Split preserves range clamping, page order, and individual PDF names", async ({ page }) => {
  expect((await page.goto("/pdf-split"))?.status()).toBe(200)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/pdf-split$/)
  const main = page.getByRole("main")
  const picker = main.getByLabel(/^Choose PDF/)
  const downloadRange = main.getByRole("button", { name: "Download Range", exact: true })
  await expect(downloadRange).toBeDisabled()
  await picker.setInputFiles(await pdfFixture("packet.v1.pdf"))
  await expect(main.getByRole("status")).toHaveText("packet.v1.pdf loaded with 3 pages.")
  const start = main.getByRole("spinbutton", { name: "Start page" })
  const end = main.getByRole("spinbutton", { name: "End page" })
  await expect(start).toHaveValue("1")
  await expect(end).toHaveValue("3")
  await start.fill("3")
  await end.fill("1")
  await downloadRange.press("Enter")
  await expect(main.getByText("Start page must be before or equal to end page.", { exact: true })).toBeVisible()
  await start.fill("2")
  await end.fill("99")
  const [range] = await Promise.all([page.waitForEvent("download"), downloadRange.press("Enter")])
  expect(range.suggestedFilename()).toBe("packet.v1-pages-2-3.pdf")
  expect(await readSizes(range)).toEqual(sizes.slice(1))
  await expect(main.getByRole("status")).toHaveText("Downloaded 2 selected pages.")

  await main.getByRole("button", { name: "Every page", exact: true }).press("Enter")
  const downloads: Download[] = []
  const recordDownload = (download: Download) => downloads.push(download)
  page.on("download", recordDownload)
  await main.getByRole("button", { name: "Download Pages", exact: true }).press("Enter")
  await expect.poll(() => downloads.length).toBe(3)
  page.off("download", recordDownload)
  expect(downloads.map((download) => download.suggestedFilename())).toEqual([
    "packet.v1-page-01.pdf", "packet.v1-page-02.pdf", "packet.v1-page-03.pdf",
  ])
  expect(await Promise.all(downloads.map(readSizes))).toEqual(sizes.map((size) => [size]))
  await main.getByRole("button", { name: "Clear", exact: true }).press("Enter")
  await expect(main.getByRole("button", { name: "Download Pages", exact: true })).toBeDisabled()
})

test("the workspace describes invalid input and reflows with enlarged text", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/pdf-split")
  const main = page.getByRole("main")
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("PDF Split")
  await expect(main.getByRole("navigation", { name: "Related tools" }).getByRole("link")).toHaveCount(8)
  const workspace = main.getByRole("region", { name: "PDF Split workspace" })
  const source = workspace.getByRole("region", { name: "Source PDF" })
  const output = workspace.getByRole("region", { name: "Output" })
  const picker = source.getByLabel("Choose PDF", { exact: true })
  const downloadRange = source.getByRole("button", { name: "Download Range", exact: true })
  await picker.setInputFiles({ name: "broken.pdf", mimeType: "application/pdf", buffer: Buffer.from("not a PDF") })
  await expect(picker).toHaveAccessibleDescription(/That PDF could not be read/)
  await expect(downloadRange).toBeDisabled()
  const empty = await PDFDocument.create()
  await picker.setInputFiles({
    name: "empty.pdf", mimeType: "application/pdf", buffer: Buffer.from(await empty.save({ addDefaultPage: false })),
  })
  await expect(picker).toHaveAccessibleDescription(/This PDF contains no pages/)
  await expect(downloadRange).toBeDisabled()
  const name = "very-long-document-name-".repeat(8) + ".pdf"
  await picker.setInputFiles(await pdfFixture(name))
  await expect(picker).not.toHaveAttribute("aria-invalid", "true")
  const start = output.getByRole("spinbutton", { name: "Start page", exact: true })
  const end = output.getByRole("spinbutton", { name: "End page", exact: true })
  await start.fill("3")
  await end.fill("2")
  await expect(start).toHaveAccessibleDescription("Start page must be before or equal to end page.")
  await expect(end).toHaveAttribute("aria-invalid", "true")
  await downloadRange.press("Enter")
  await expect(start).toBeFocused()
  for (const width of [1280, 768, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
  }
  const checks = await new AxeBuilder({ page }).include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
  await end.fill("3")
  await expect(end).not.toHaveAttribute("aria-invalid", "true")
  await expect(start).toHaveAccessibleDescription("Output will contain 1 page.")
  await source.getByRole("button", { name: "Remove " + name, exact: true }).press("Enter")
  await expect(picker).toBeFocused()
  await expect(downloadRange).toBeDisabled()
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached tool extracts pages and downloads a PDF offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/pdf-split")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/pdf-split")
    expect(response?.fromServiceWorker()).toBe(true)
    const main = page.getByRole("main")
    await main.getByLabel("Choose PDF").setInputFiles(await pdfFixture("offline.pdf"))
    await expect(main.getByRole("status")).toHaveText("offline.pdf loaded with 3 pages.")
    await main.getByRole("spinbutton", { name: "End page" }).fill("1")
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      main.getByRole("button", { name: "Download Range", exact: true }).press("Enter"),
    ])
    expect(download.suggestedFilename()).toBe("offline-pages-1-1.pdf")
    expect(await readSizes(download)).toEqual([sizes[0]])
  })
})
