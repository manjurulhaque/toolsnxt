import { readFile } from "node:fs/promises"
import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"
import JSZip from "jszip"
import { PDFDocument } from "pdf-lib"

async function imageFixture(page: Page, name: string, width: number, height: number) {
  const bytes = await page.evaluate(async ({ width, height }) => {
    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext("2d")!
    context.fillStyle = "#ff0000"
    context.fillRect(0, 0, width, height)
    const blob = await new Promise<Blob>((resolve) => canvas.toBlob((result) => resolve(result!), "image/png"))
    return Array.from(new Uint8Array(await blob.arrayBuffer()))
  }, { width, height })
  return { name, mimeType: "image/png", buffer: Buffer.from(bytes) }
}

test("Image to PDF preserves image order, settings, preview, and merged output", async ({ page }) => {
  await page.goto("/image-to-pdf")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/image-to-pdf$/)
  const picker = page.locator('input[type="file"][accept="image/*"]')
  const button = (name: string) => page.getByRole("button", { name, exact: true })
  const card = (name: string) => page.getByRole("article").filter({ has: page.getByRole("img", { name, exact: true }) })
  await expect(button("Download PDF")).toBeDisabled()
  await picker.setInputFiles({ name: "plain.txt", mimeType: "text/plain", buffer: Buffer.from("plain") })
  await expect(page.getByText("Choose at least one image file.", { exact: true })).toBeVisible()
  await picker.setInputFiles([await imageFixture(page, "first.png", 8, 4), await imageFixture(page, "second.png", 12, 6)])
  await expect(card("first.png")).toContainText("Page 1 of 2")
  await card("second.png").dragTo(card("first.png"))
  await expect(card("second.png")).toContainText("Page 1 of 2")
  await card("second.png").getByRole("button", { name: /^Down/ }).press("Enter")
  await expect(card("second.png")).toContainText("Page 2 of 2")
  await card("first.png").getByRole("button", { name: /^\+90°/ }).press("Enter")
  await card("first.png").getByRole("button", { name: /^Copy/ }).press("Enter")
  await expect(card("second.png")).toContainText("Page 3 of 3")
  await card("first.png").nth(1).getByRole("button", { name: /^Remove/ }).press("Enter")
  await expect(card("second.png")).toContainText("Page 2 of 2")
  await page.getByRole("combobox", { name: "Page size", exact: true }).selectOption("fit")
  await page.getByRole("combobox", { name: "Margin", exact: true }).selectOption("none")
  await page.getByRole("combobox", { name: "Image format & compression", exact: true }).selectOption("png")
  await expect(page.getByRole("slider", { name: "Image quality", exact: true })).toBeDisabled()
  await page.getByRole("textbox", { name: "Output PDF filename", exact: true }).fill("ordered")
  await button("Preview PDF").press("Enter")
  const preview = page.getByRole("dialog", { name: "ordered.pdf" })
  await expect(preview).toBeVisible()
  await expect(preview.locator("iframe")).toHaveAttribute("src", /^blob:/)
  await page.keyboard.press("Escape")
  await expect(preview).toHaveCount(0)

  const downloadEvent = page.waitForEvent("download")
  await button("Download PDF").press("Enter")
  const download = await downloadEvent
  expect(download.suggestedFilename()).toBe("ordered.pdf")
  const pdf = await PDFDocument.load(await readFile(await download.path()))
  expect(pdf.getPages().map((item) => item.getSize())).toEqual([{ width: 4, height: 8 }, { width: 12, height: 6 }])
  await button("Clear").press("Enter")
  await expect(button("Download PDF")).toBeDisabled()
  await expect(page.getByRole("combobox", { name: "Page size", exact: true })).toHaveValue("fit")
})

test("Image to PDF preserves separate preview navigation and ZIP contents", async ({ page }) => {
  await page.goto("/image-to-pdf")
  await page.locator('input[type="file"][accept="image/*"]').setInputFiles([
    await imageFixture(page, "scan.png", 8, 4),
    await imageFixture(page, "scan.png", 4, 6),
  ])
  await page.getByRole("combobox", { name: "Conversion mode" }).selectOption("separate")
  await page.getByRole("textbox", { name: "Output ZIP filename" }).fill("scans")
  await page.getByRole("button", { name: "Preview PDFs", exact: true }).press("Enter")
  const preview = page.getByRole("dialog", { name: "scans.zip" })
  await expect(preview.getByText("scan.pdf (1/2)", { exact: true })).toBeVisible()
  await preview.getByTitle("Next PDF").press("Enter")
  await expect(preview.getByText("scan_2.pdf (2/2)", { exact: true })).toBeVisible()
  const downloadEvent = page.waitForEvent("download")
  await preview.getByRole("button", { name: "Download ZIP", exact: true }).press("Enter")
  const download = await downloadEvent
  expect(download.suggestedFilename()).toBe("scans.zip")
  const zip = await JSZip.loadAsync(await readFile(await download.path()))
  expect(Object.keys(zip.files)).toEqual(["scan.pdf", "scan_2.pdf"])
  for (const [name, landscape] of [["scan.pdf", true], ["scan_2.pdf", false]] as const) {
    const pdf = await PDFDocument.load(await zip.file(name)!.async("uint8array"))
    expect(pdf.getPageCount()).toBe(1)
    expect(pdf.getPage(0).getWidth() > pdf.getPage(0).getHeight()).toBe(landscape)
  }
})

test("the multi-step workspace reflows, returns focus, and recovers from a failed conversion", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/image-to-pdf")
  const main = page.getByRole("main")
  const workspace = main.getByRole("region", { name: "Image to PDF Converter workspace" })
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Image to PDF Converter")
  await expect(workspace).toHaveAttribute("id", "image-pdf-workspace")
  await expect(main.getByRole("navigation", { name: "Breadcrumbs" }).getByRole("link", { name: "Home" })).toHaveAttribute("href", "/")
  await expect(main.getByRole("heading", { name: "How to Use the Image to PDF Converter" })).toBeVisible()
  await expect(main.getByRole("navigation", { name: "Related tools" }).getByRole("link")).toHaveText([
    "PDF Merge", "PDF Split", "PDF Compress", "PDF to Images", "Image Resizer",
    "Image Converter", "Base64 Encoder / Decoder", "QR Code Generator",
  ])
  await expect(workspace.getByRole("heading", { level: 2 })).toHaveText([
    "1. Choose and order images", "2. Configure the PDF", "3. Preview and download",
  ])
  const picker = workspace.getByLabel("Choose images", { exact: true })
  await picker.setInputFiles({ name: "plain.txt", mimeType: "text/plain", buffer: Buffer.from("text") })
  await expect(picker).toHaveAccessibleDescription(/Choose at least one image file/)
  const chooserPromise = page.waitForEvent("filechooser")
  await picker.press("Space")
  const chooser = await chooserPromise
  await chooser.setFiles({ name: "broken.png", mimeType: "image/png", buffer: Buffer.from("invalid") })
  const previewButton = workspace.getByRole("button", { name: "Preview PDF", exact: true })
  await previewButton.press("Enter")
  await expect(workspace.getByRole("status")).toContainText("Something went wrong while converting.")
  await expect(previewButton).toBeEnabled()
  await workspace.getByRole("button", { name: "Remove broken.png" }).press("Enter")
  await expect(picker).toBeFocused()

  const longName = "scan-" + "a".repeat(100) + ".png"
  await picker.setInputFiles([await imageFixture(page, longName, 8, 4), await imageFixture(page, "other.png", 4, 6)])
  await expect(picker).not.toHaveAttribute("aria-invalid")
  const gallery = workspace.getByRole("list", { name: "PDF page order" })
  await expect(gallery.getByRole("listitem")).toHaveCount(2)
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
  }

  await page.setViewportSize({ width: 320, height: 900 })
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])

  const filename = "preview-" + "b".repeat(96)
  await workspace.getByRole("textbox", { name: "Output PDF filename" }).fill(filename)
  await previewButton.press("Enter")
  const preview = workspace.getByRole("dialog", { name: filename + ".pdf", exact: true })
  await expect(preview.getByRole("button", { name: "Close preview" })).toBeFocused()
  await expect.poll(() => preview.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
  await page.keyboard.press("Tab")
  await expect(preview.getByRole("link", { name: "Open in tab" })).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(preview).toHaveCount(0)
  await expect(previewButton).toBeFocused()
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached Image to PDF converter exports PDF and ZIP files offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/image-to-pdf")))).toBe(true)
    await context.setOffline(true)
    expect((await page.goto("/image-to-pdf"))?.fromServiceWorker()).toBe(true)
    const workspace = page.getByRole("region", { name: "Image to PDF Converter workspace" })
    await workspace.getByLabel("Choose images", { exact: true }).setInputFiles(await imageFixture(page, "offline.png", 8, 4))
    await workspace.getByRole("combobox", { name: "Page size", exact: true }).selectOption("fit")
    await workspace.getByRole("combobox", { name: "Margin", exact: true }).selectOption("none")
    await workspace.getByRole("textbox", { name: "Output PDF filename", exact: true }).fill("offline")
    const downloadEvent = page.waitForEvent("download")
    await workspace.getByRole("button", { name: "Download PDF", exact: true }).press("Enter")
    const download = await downloadEvent
    expect(download.suggestedFilename()).toBe("offline.pdf")
    const pdf = await PDFDocument.load(await readFile(await download.path()))
    expect(pdf.getPages().map((item) => item.getSize())).toEqual([{ width: 8, height: 4 }])

    await workspace.getByRole("combobox", { name: "Conversion mode" }).selectOption("separate")
    await workspace.getByRole("textbox", { name: "Output ZIP filename" }).fill("offline-batch")
    const zipEvent = page.waitForEvent("download")
    await workspace.getByRole("button", { name: "Download ZIP", exact: true }).press("Enter")
    const zipDownload = await zipEvent
    expect(zipDownload.suggestedFilename()).toBe("offline-batch.zip")
    const zip = await JSZip.loadAsync(await readFile(await zipDownload.path()))
    expect(Object.keys(zip.files)).toEqual(["offline.pdf"])
    const archivedPdf = await PDFDocument.load(await zip.file("offline.pdf")!.async("uint8array"))
    expect(archivedPdf.getPages().map((item) => item.getSize())).toEqual([{ width: 8, height: 4 }])
  })
})
