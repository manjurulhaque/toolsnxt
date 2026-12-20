import { expect, test, type Page } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"
import JSZip from "jszip"
import { readFile } from "node:fs/promises"

// A 1×1 APNG with two frames, one red and one blue.
const animatedPng = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACGFjVEwAAAACAAAAAPONk3AAAAAaZmNUTAAAAAAAAAABAAAAAQAAAAAAAAAAAAEACgAAWn8w0AAAAA1JREFUeJxj+M/A8B8ABQAB/4mZPR0AAAAaZmNUTAAAAAEAAAABAAAAAQAAAAAAAAAAAAEACgAAwQzaBAAAABFmZEFUAAAAAnicY2Bg+P8fAAMCAf/1e6XXAAAAAElFTkSuQmCC",
  "base64",
)

async function stillPng(page: Page) {
  const data = await page.evaluate(() => {
    const canvas = document.createElement("canvas")
    canvas.width = 160
    canvas.height = 120
    const context = canvas.getContext("2d")!
    const gradient = context.createLinearGradient(0, 0, 120, 120)
    gradient.addColorStop(0, "#455eee")
    gradient.addColorStop(1, "#f06925")
    context.fillStyle = gradient
    context.fillRect(0, 0, 120, 120)
    return canvas.toDataURL().split(",")[1]
  })
  return Buffer.from(data, "base64")
}

test("compresses still images, keeps animation, and packages the ready files", async ({ page }) => {
  expect((await page.goto("/batch-image-compressor"))?.status()).toBe(200)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/batch-image-compressor$/)
  const workspace = page.getByRole("region", { name: "Batch Image Compressor workspace" })
  const picker = workspace.getByLabel("Choose images")
  const compress = workspace.getByRole("button", { name: "Compress images", exact: true })
  const quality = workspace.getByRole("slider", { name: /^Image quality/ })
  await expect(compress).toBeDisabled()
  await expect(quality).toHaveValue("80")
  const source = await stillPng(page)
  await picker.setInputFiles([
    { name: "sample.png", mimeType: "image/png", buffer: source },
    { name: "sample.PNG", mimeType: "image/png", buffer: source },
    { name: "animation.png", mimeType: "image/png", buffer: animatedPng },
    { name: "broken.png", mimeType: "image/png", buffer: Buffer.from("invalid image") },
  ])
  await compress.press("Enter")
  await expect(workspace.getByRole("status")).toHaveText("3 ready to download. 1 failed.")
  await expect(workspace.getByText("Saved as WebP", { exact: true })).toHaveCount(2)
  await expect(workspace.getByText("Original kept to preserve animation", { exact: true })).toBeVisible()
  await expect(workspace.getByText(/Could not compress this file/)).toBeVisible()
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    workspace.getByRole("button", { name: "Download ZIP" }).click(),
  ])
  expect(download.suggestedFilename()).toBe("compressed-images.zip")
  const zip = await JSZip.loadAsync(await readFile(await download.path()))
  expect(Object.keys(zip.files).sort()).toEqual(["animation.png", "sample-2.webp", "sample.webp"])
  expect(await zip.file("animation.png")!.async("nodebuffer")).toEqual(animatedPng)
  const bytes = await zip.file("sample.webp")!.async("nodebuffer")
  expect(bytes.length).toBeLessThan(source.length)
  expect(await zip.file("sample-2.webp")!.async("nodebuffer")).toEqual(bytes)
  expect(await page.evaluate(async (data) => {
    const image = new Image()
    image.src = "data:image/webp;base64," + data
    await image.decode()
    const canvas = document.createElement("canvas")
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    const context = canvas.getContext("2d")!
    context.drawImage(image, 0, 0)
    return [canvas.width, canvas.height, context.getImageData(159, 60, 1, 1).data[3]]
  }, bytes.toString("base64"))).toEqual([160, 120, 0])

  await quality.press("ArrowLeft")
  await expect(quality).toHaveValue("79")
  await expect(workspace.getByRole("button", { name: "Download ZIP" })).toHaveCount(0)
  await workspace.getByRole("button", { name: "Remove broken.png" }).click()
  await expect(workspace.getByText(/broken\.png/)).toHaveCount(0)
  await workspace.getByRole("button", { name: "Clear all" }).click()
  await expect(compress).toBeDisabled()
})

test("shows progress, keeps equal-size output, and reflows with enlarged text", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("webtools_text_size", "xlarge")
    const encode = HTMLCanvasElement.prototype.toBlob
    HTMLCanvasElement.prototype.toBlob = function (callback, type, quality) {
      document.documentElement.dataset.encoderReady = "true"
      window.addEventListener("release-encoder", () => encode.call(this, callback, type, quality), { once: true })
    }
  })
  await page.goto("/batch-image-compressor")
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Batch Image Compressor")
  const related = main.getByRole("navigation", { name: "Related tools" })
  await expect(related.getByRole("link")).toHaveCount(3)
  await expect(related.getByRole("link", { name: /Choose a specific output format/ })).toHaveAttribute("href", "/image-converter")

  const workspace = main.getByRole("region", { name: "Batch Image Compressor workspace" })
  const settings = workspace.getByRole("region", { name: "Batch settings" })
  const results = workspace.getByRole("region", { name: "Images", exact: true })
  const picker = settings.getByLabel("Choose images")
  const name = "a-very-long-image-name-".repeat(5) + ".webp"
  const tinyWebp = await page.evaluate(() => {
    const tile = document.createElement("canvas")
    tile.width = tile.height = 1
    return tile.toDataURL("image/webp", 0.8).split(",")[1]
  })
  await picker.setInputFiles({ name, mimeType: "image/webp", buffer: Buffer.from(tinyWebp, "base64") })
  await settings.getByRole("button", { name: "Compress images", exact: true }).press("Enter")
  await expect(settings.getByRole("progressbar", { name: "Compression progress" })).toBeVisible()
  await expect(settings.getByRole("slider", { name: "Image quality", exact: true })).toBeDisabled()
  await expect(picker).toBeDisabled()
  await expect(results.getByRole("button", { name: "Remove " + name })).toBeDisabled()
  await expect.poll(async () => page.evaluate(() => document.documentElement.dataset.encoderReady)).toBe("true")
  await page.evaluate(() => window.dispatchEvent(new Event("release-encoder")))
  await expect(settings.getByRole("status")).toHaveText("1 ready to download. 0 failed.")
  await expect(results.getByText("Original kept because it was already smaller or the same size")).toBeVisible()
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    results.getByRole("link", { name: "Download " + name }).press("Enter"),
  ])
  expect(await readFile(await download.path())).toEqual(Buffer.from(tinyWebp, "base64"))

  for (const width of [1280, 768, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
  }
  const checks = await new AxeBuilder({ page }).include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
  await results.getByRole("button", { name: "Remove " + name }).press("Enter")
  await expect(picker).toBeFocused()
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached compressor downloads a ZIP offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/batch-image-compressor")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/batch-image-compressor")
    expect(response?.fromServiceWorker()).toBe(true)
    await page.getByLabel("Choose images").setInputFiles({
      name: "offline.png", mimeType: "image/png", buffer: await stillPng(page),
    })
    await page.getByRole("button", { name: "Compress images", exact: true }).press("Enter")
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Download ZIP", exact: true }).click(),
    ])
    const zip = await JSZip.loadAsync(await readFile(await download.path()))
    expect(Object.keys(zip.files)).toEqual(["offline.webp"])
  })
})
