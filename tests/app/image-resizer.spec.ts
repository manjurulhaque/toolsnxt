import { readFile } from "node:fs/promises"
import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"
import JSZip from "jszip"

async function imageFixture(page: Page, name: string) {
  const bytes = await page.evaluate(async () => {
    const canvas = document.createElement("canvas")
    canvas.width = 8
    canvas.height = 4
    const context = canvas.getContext("2d")!
    context.fillStyle = "#ff0000"
    context.fillRect(0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob>((resolve) => canvas.toBlob((result) => resolve(result!), "image/png"))
    return Array.from(new Uint8Array(await blob.arrayBuffer()))
  })
  return { name, mimeType: "image/png", buffer: Buffer.from(bytes) }
}

async function pixels(page: Page, bytes: Buffer | Uint8Array) {
  return page.evaluate(async (data) => {
    const image = await createImageBitmap(new Blob([new Uint8Array(data)], { type: "image/png" }))
    const canvas = document.createElement("canvas")
    canvas.width = image.width
    canvas.height = image.height
    const context = canvas.getContext("2d")!
    context.drawImage(image, 0, 0)
    image.close()
    return { width: canvas.width, height: canvas.height, topLeft: Array.from(context.getImageData(0, 0, 1, 1).data) }
  }, Array.from(bytes))
}

test("image resizer preserves fit, crop, proportional scaling, comparison, and exported files", async ({ page }) => {
  await page.goto("/image-resizer")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/image-resizer$/)
  const picker = page.locator('input[type="file"][accept="image/*"]')
  const button = (name: string) => page.getByRole("button", { name, exact: true })
  const status = page.locator("main").getByRole("status")
  const downloadImage = async (name: string) => {
    const output = page.waitForEvent("download")
    await page.getByRole("article").filter({ hasText: name }).getByRole("button", { name: "Download", exact: true }).click()
    const download = await output
    expect(download.suggestedFilename()).toBe(name)
    return readFile(await download.path())
  }
  await expect(button("Resize Images")).toBeDisabled()
  await picker.setInputFiles({ name: "plain.txt", mimeType: "text/plain", buffer: Buffer.from("plain") })
  await expect(status).toContainText("Choose at least one image file.")
  await picker.setInputFiles([await imageFixture(page, "red.png"), await imageFixture(page, "second.png")])
  await expect(status).toContainText("2 images added.")

  const width = page.getByRole("spinbutton", { name: "Width (px)", exact: true })
  const height = page.getByRole("spinbutton", { name: "Height (px)", exact: true })
  const lock = page.getByRole("checkbox", { name: "Lock aspect ratio while editing dimensions" })
  await expect(lock).toBeChecked()
  await width.fill("8")
  await expect(height).toHaveValue("8")
  await lock.uncheck()
  await height.fill("10")
  await width.fill("12")
  await expect(height).toHaveValue("10")
  await width.fill("8")
  await height.fill("8")
  const format = page.getByRole("combobox", { name: "Output format" })
  await format.selectOption("image/png")
  await expect(page.getByRole("slider", { name: /Quality/ })).toBeDisabled()
  const fit = page.getByRole("combobox", { name: "Fit & Crop Behavior" })
  await expect(fit).toHaveValue("contain")
  await button("Resize Images").click()
  await expect(status).toContainText("Successfully resized all 2 images.")
  expect(await pixels(page, await downloadImage("red-8x8.png"))).toEqual({ width: 8, height: 8, topLeft: [255, 255, 255, 255] })

  await fit.selectOption("cover")
  await button("Resize Images").click()
  await expect(status).toContainText("Successfully resized all 2 images.")
  expect(await pixels(page, await downloadImage("red-8x8.png"))).toEqual({ width: 8, height: 8, topLeft: [255, 0, 0, 255] })
  await page.getByRole("article").filter({ hasText: "red-8x8.png" }).getByRole("button", { name: "Compare", exact: true }).click()
  const comparison = page.getByRole("dialog", { name: /red\.png.*red-8x8\.png/ })
  await expect(comparison).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(comparison).toHaveCount(0)

  await button("Percentage (%)").click()
  await button("50% (Half)").click()
  await button("Resize Images").click()
  await expect(status).toContainText("Successfully resized all 2 images.")
  const zipPromise = page.waitForEvent("download")
  await button("Download All (ZIP)").click()
  const zipDownload = await zipPromise
  expect(zipDownload.suggestedFilename()).toBe("resized-images.zip")
  const zip = await JSZip.loadAsync(await readFile(await zipDownload.path()))
  expect(Object.keys(zip.files).sort()).toEqual(["red-50pct-4x2.png", "second-50pct-4x2.png"])
  expect(await pixels(page, await zip.file("red-50pct-4x2.png")!.async("uint8array"))).toEqual({
    width: 4, height: 2, topLeft: [255, 0, 0, 255],
  })
  await button("Clear").click()
  await expect(button("Resize Images")).toBeDisabled()
  await expect(button("Download All (ZIP)")).toHaveCount(0)
})

test("image workspace reflows, reports cancellation, and returns focus from comparison", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("webtools_text_size", "xlarge")
    const create = window.createImageBitmap.bind(window)
    let pause = true
    window.createImageBitmap = async (source: ImageBitmapSource) => {
      if (source instanceof File && pause) {
        pause = false
        document.body.dataset.imageDecodePaused = "yes"
        await new Promise<void>((resolve) => window.addEventListener("resume-image-decode", () => resolve(), { once: true }))
      }
      return create(source)
    }
  })
  await page.goto("/image-resizer")
  const main = page.getByRole("main")
  const workspace = main.getByRole("region", { name: "Image Resizer workspace" })
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Image Resizer")
  await expect(workspace).toHaveAttribute("id", "image-editor-workspace")
  await expect(main.getByRole("heading", { name: "How to Use the Image Resizer" })).toBeVisible()
  await expect(main.getByRole("navigation", { name: "Related tools" }).getByRole("link")).toHaveText([
    "Image Converter", "Batch Image Compressor", "Image to PDF Converter", "PDF to Images",
    "Image to Favicon", "Image to ASCII Art", "PDF Compress", "SVG Optimizer",
    "Base64 Encoder / Decoder", "QR Code Generator", "Color Converter",
  ])
  const settings = workspace.getByRole("region", { name: "Image settings", exact: true })
  const result = workspace.getByRole("region", { name: "Resized Images", exact: true })
  const picker = settings.getByLabel("Choose images", { exact: true })
  const chooser = page.waitForEvent("filechooser")
  await picker.press("Space")
  await (await chooser).setFiles([await imageFixture(page, "one.png"), await imageFixture(page, "two.png")])

  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
  }
  await settings.getByRole("button", { name: "Percentage (%)", exact: true }).press("Enter")
  const scale = settings.getByRole("slider", { name: "Scale percentage", exact: true })
  await scale.press("ArrowRight")
  await expect(settings.getByRole("spinbutton", { name: "Scale Factor" })).toHaveValue("51")
  await settings.getByRole("button", { name: "50% (Half)", exact: true }).press("Enter")
  const format = settings.getByRole("combobox", { name: "Output format" })
  await format.selectOption("image/jpeg")
  const quality = settings.getByRole("slider", { name: /Quality/ })
  await expect(quality).toBeEnabled()
  await quality.press("End")
  await expect(quality).toHaveValue("1")
  await format.selectOption("image/png")
  await expect(quality).toBeDisabled()
  await settings.getByRole("button", { name: "Resize Images", exact: true }).press("Enter")
  await expect(settings.getByRole("progressbar", { name: "Image resizing progress" })).toBeVisible()
  await expect(page.locator("body")).toHaveAttribute("data-image-decode-paused", "yes")
  await expect(picker).toBeDisabled()
  await settings.getByRole("button", { name: /Cancel Resizing/ }).press("Enter")
  await page.evaluate(() => window.dispatchEvent(new Event("resume-image-decode")))
  await expect(settings.getByRole("status")).toContainText("Resizing stopped by user. 1 of 2 images resized.")
  await expect(picker).toBeEnabled()
  const compare = result.getByRole("button", { name: "Compare", exact: true })
  await page.setViewportSize({ width: 320, height: 900 })
  await compare.press("Enter")
  const dialog = workspace.getByRole("dialog")
  await expect(dialog).toBeVisible()
  await expect(dialog.locator(":focus")).toHaveCount(1)
  const split = dialog.getByRole("button", { name: "Split Slider", exact: true })
  const sideBySide = dialog.getByRole("button", { name: "Side by Side", exact: true })
  await expect(split).toHaveAttribute("aria-pressed", "true")
  await expect.poll(async () => {
    const [before, after, preview] = await Promise.all([
      dialog.getByText("Before (8×4)", { exact: true }).boundingBox(),
      dialog.getByText("After (4×2)", { exact: true }).boundingBox(),
      dialog.getByRole("img", { name: "Resized: one-50pct-4x2.png" }).boundingBox(),
    ])
    return before && after && preview && before.x + before.width <= after.x &&
      Math.max(before.y + before.height, after.y + after.height) <= preview.y
  }).toBe(true)
  await sideBySide.press("Enter")
  await expect(sideBySide).toHaveAttribute("aria-pressed", "true")
  await expect(split).toHaveAttribute("aria-pressed", "false")
  await expect(dialog.getByRole("img", { name: /^Original: one\.png$/ })).toBeVisible()
  await expect(dialog.getByRole("img", { name: /^Resized: one-50pct-4x2\.png$/ })).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)
  await expect(compare).toBeFocused()

  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached Image Resizer resizes and exports a PNG offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/image-resizer")))).toBe(true)
    await context.setOffline(true)
    expect((await page.goto("/image-resizer"))?.fromServiceWorker()).toBe(true)
    const workspace = page.getByRole("region", { name: "Image Resizer workspace" })
    await workspace.getByLabel("Choose images", { exact: true }).setInputFiles(await imageFixture(page, "offline.png"))
    await workspace.getByRole("button", { name: "Percentage (%)", exact: true }).press("Enter")
    await workspace.getByRole("button", { name: "50% (Half)", exact: true }).press("Enter")
    await workspace.getByRole("combobox", { name: "Output format" }).selectOption("image/png")
    await workspace.getByRole("button", { name: "Resize Images", exact: true }).press("Enter")
    const result = workspace.getByRole("region", { name: "Resized Images", exact: true })
    const downloadEvent = page.waitForEvent("download")
    await result.getByRole("button", { name: "Download", exact: true }).press("Enter")
    const download = await downloadEvent
    expect(download.suggestedFilename()).toBe("offline-50pct-4x2.png")
    expect(await pixels(page, await readFile(await download.path()))).toEqual({
      width: 4, height: 2, topLeft: [255, 0, 0, 255],
    })
  })
})
