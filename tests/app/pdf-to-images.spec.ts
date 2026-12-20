import { readFile } from "node:fs/promises"
import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Download, type Page } from "@playwright/test"
import { PDFDocument, degrees, rgb } from "pdf-lib"

async function fixture(name = "packet.v1.pdf") {
  const pdf = await PDFDocument.create()
  pdf.addPage([64, 48])
  const second = pdf.addPage([80, 40])
  second.setRotation(degrees(90))
  second.drawRectangle({ x: 0, y: 0, width: 25, height: 25, color: rgb(0.8, 0.2, 0.2) })
  pdf.addPage([100, 70])
  return { name, mimeType: "application/pdf", buffer: Buffer.from(await pdf.save()) }
}

async function readImage(page: Page, download: Download, type: string) {
  const bytes = await readFile(await download.path())
  const dimensions = await page.evaluate(async (url) => {
    const image = new Image()
    image.src = url
    await image.decode()
    return [image.naturalWidth, image.naturalHeight]
  }, "data:" + type + ";base64," + bytes.toString("base64"))
  return { dimensions, signature: bytes.subarray(0, type === "image/png" ? 8 : 3).toString("hex") }
}

test("PDF to Images preserves page ranges, scale, rotation, and PNG and JPEG downloads", async ({ page }) => {
  expect((await page.goto("/pdf-to-images"))?.status()).toBe(200)
  const main = page.getByRole("main")
  const render = main.getByRole("button", { name: "Render Images", exact: true })
  await expect(render).toBeDisabled()
  await main.locator('input[type="file"][accept="application/pdf,.pdf"]').setInputFiles(await fixture())
  await expect(main.getByRole("status")).toHaveText("packet.v1.pdf loaded with 3 pages.")
  await main.getByRole("spinbutton", { name: "Start page" }).fill("2")
  await main.getByRole("spinbutton", { name: "End page" }).fill("99")
  await main.getByRole("combobox", { name: /^Scale/ }).selectOption("1.5")
  await render.press("Enter")
  await expect(main.getByRole("status")).toHaveText("Rendered 2 images.")
  await expect(main.getByRole("img", { name: "Page 2", exact: true })).toBeVisible()
  await expect(main.getByRole("img", { name: "Page 1", exact: true })).toHaveCount(0)
  const downloads: Download[] = []
  const record = (download: Download) => downloads.push(download)
  page.on("download", record)
  await main.getByRole("button", { name: "Download All Images", exact: true }).press("Enter")
  await expect.poll(() => downloads.length).toBe(2)
  page.off("download", record)
  expect(downloads.map((download) => download.suggestedFilename())).toEqual(["packet.v1-page-02.png", "packet.v1-page-03.png"])
  expect(await readImage(page, downloads[0], "image/png")).toEqual({ dimensions: [60, 120], signature: "89504e470d0a1a0a" })
  expect(await readImage(page, downloads[1], "image/png")).toEqual({ dimensions: [150, 105], signature: "89504e470d0a1a0a" })

  await main.getByRole("combobox", { name: /^Format/ }).selectOption("jpeg")
  const quality = main.getByRole("slider", { name: /^JPEG quality/ })
  await quality.press("ArrowLeft")
  await expect(quality).toHaveValue("0.89")
  await main.getByRole("spinbutton", { name: "End page" }).fill("2")
  await main.getByRole("combobox", { name: /^Scale/ }).selectOption("1")
  await render.press("Enter")
  await expect(main.getByRole("status")).toHaveText("Rendered 1 image.")
  const [jpeg] = await Promise.all([
    page.waitForEvent("download"),
    main.getByRole("button", { name: /^Download(?: page 2)?$/i }).press("Enter"),
  ])
  expect(jpeg.suggestedFilename()).toBe("packet.v1-page-02.jpg")
  expect(await readImage(page, jpeg, "image/jpeg")).toEqual({ dimensions: [40, 80], signature: "ffd8ff" })
})

test("the workspace explains invalid inputs and recovers from a partial render failure", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/pdf-to-images")
  const main = page.getByRole("main")
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("PDF to Images")
  const workspace = main.getByRole("region", { name: "PDF to Images workspace" })
  const source = workspace.getByRole("region", { name: "Source PDF" })
  const picker = source.getByLabel("Choose PDF", { exact: true })
  const render = source.getByRole("button", { name: "Render Images", exact: true })
  await picker.setInputFiles({ name: "broken.pdf", mimeType: "application/pdf", buffer: Buffer.from("invalid PDF") })
  await expect(picker).toHaveAccessibleDescription(/That PDF could not be read/)
  await expect(render).toBeDisabled()
  const name = "long-document-name-".repeat(7) + ".pdf"
  await picker.setInputFiles(await fixture(name))
  const start = workspace.getByRole("spinbutton", { name: "Start page" })
  const end = workspace.getByRole("spinbutton", { name: "End page" })
  await start.fill("3")
  await end.fill("2")
  await expect(end).toHaveAccessibleDescription("Start page must be before or equal to end page.")
  await render.press("Enter")
  await expect(start).toBeFocused()
  await start.fill("1")

  await page.evaluate(() => {
    const encode = HTMLCanvasElement.prototype.toBlob
    const create = URL.createObjectURL.bind(URL)
    const revoke = URL.revokeObjectURL.bind(URL)
    let passes = 0
    let preview: string | undefined
    HTMLCanvasElement.prototype.toBlob = function (callback, type, quality) {
      if (type === "image/png" && ++passes === 2) callback(null)
      else encode.call(this, callback, type, quality)
    }
    URL.createObjectURL = (blob) => {
      const url = create(blob)
      if (blob instanceof Blob && blob.type === "image/png") preview ??= url
      return url
    }
    URL.revokeObjectURL = (url) => {
      if (url === preview) document.body.dataset.previewReleased = "true"
      revoke(url)
    }
  })
  await render.press("Enter")
  await expect(source.getByRole("status")).toContainText("Something went wrong while rendering")
  await expect(page.locator("body")).toHaveAttribute("data-preview-released", "true")
  await expect(workspace.getByRole("img", { name: /^Page \d/ })).toHaveCount(0)
  await render.press("Enter")
  await expect(source.getByRole("status")).toHaveText("Rendered 2 images.")

  for (const width of [1280, 768, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
  }
  const checks = await new AxeBuilder({ page }).include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
  await source.getByRole("button", { name: "Clear", exact: true }).press("Enter")
  await expect(picker).toBeFocused()
  await expect(render).toBeDisabled()
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached tool renders and downloads a PDF page offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/pdf-to-images")))).toBe(true)
    await context.setOffline(true)
    expect((await page.goto("/pdf-to-images"))?.fromServiceWorker()).toBe(true)
    const workspace = page.getByRole("region", { name: "PDF to Images workspace" })
    await workspace.getByLabel("Choose PDF").setInputFiles(await fixture("offline.pdf"))
    await workspace.getByRole("spinbutton", { name: "End page" }).fill("1")
    await workspace.getByRole("button", { name: "Render Images", exact: true }).press("Enter")
    await expect(workspace.getByRole("img", { name: "Page 1", exact: true })).toBeVisible()
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      workspace.getByRole("button", { name: "Download page 1", exact: true }).press("Enter"),
    ])
    expect(download.suggestedFilename()).toBe("offline-page-01.png")
    expect(await readImage(page, download, "image/png")).toEqual({ dimensions: [128, 96], signature: "89504e470d0a1a0a" })
  })
})
