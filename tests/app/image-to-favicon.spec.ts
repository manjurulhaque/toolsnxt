import { expect, test, type Download, type Page } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"
import JSZip from "jszip"

async function uploadLogo(page: Page) {
  const png = await page.evaluate(() => {
    const canvas = document.createElement("canvas")
    canvas.width = 80
    canvas.height = 40
    const context = canvas.getContext("2d")!
    context.fillStyle = "#123456"
    context.fillRect(0, 0, 80, 40)
    context.fillStyle = "#fedcba"
    context.fillRect(0, 0, 24, 40)
    return canvas.toDataURL("image/png").split(",")[1]
  })
  await page.getByRole("main").locator('input[type="file"]').setInputFiles({
    name: "test-logo.png",
    mimeType: "image/png",
    buffer: Buffer.from(png, "base64"),
  })
}

async function readDownload(file: Download) {
  const stream = await file.createReadStream()
  if (!stream) throw new Error("Download stream unavailable")
  const chunks: Buffer[] = []
  for await (const chunk of stream) chunks.push(chunk)
  return Buffer.concat(chunks)
}

test("Image to Favicon preserves framing, ICO entries, PNG sizes, and package contents", async ({ page }) => {
  const response = await page.goto("/image-to-favicon")
  expect(response?.status()).toBe(200)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/image-to-favicon$/)
  const main = page.getByRole("main")
  await expect(main.getByRole("button", { name: "Generate Favicons" })).toBeDisabled()
  await uploadLogo(page)
  await expect(main.getByRole("img", { name: "test-logo.png", exact: true })).toBeVisible()
  await expect(main.getByRole("status").filter({ hasText: "Wide logo detected" })).toBeVisible()
  await expect(main.getByLabel("Site / App Name")).toHaveValue("Test Logo")
  await main.getByRole("button", { name: "Square Crop", exact: true }).click()
  await expect(main.getByText("Mode: Square Crop", { exact: true })).toBeVisible()
  await main.getByRole("button", { name: "Generate Favicons" }).press("Enter")
  await expect(main.getByText(/8 files \/ /)).toBeVisible()

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    main.getByRole("button", { name: "Download All (ZIP)", exact: true }).click(),
  ])
  expect(download.suggestedFilename()).toBe("favicon-package.zip")
  const zip = await JSZip.loadAsync(await readDownload(download))
  const pngSizes = {
    "favicon-16x16.png": 16,
    "favicon-32x32.png": 32,
    "favicon-48x48.png": 48,
    "apple-touch-icon.png": 180,
    "android-chrome-192x192.png": 192,
    "android-chrome-512x512.png": 512,
  }
  for (const [name, size] of Object.entries(pngSizes)) {
    const png = await zip.file(name)!.async("nodebuffer")
    expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a")
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([size, size])
  }
  const ico = await zip.file("favicon.ico")!.async("nodebuffer")
  expect(ico.readUInt16LE(2)).toBe(1)
  expect(ico.readUInt16LE(4)).toBe(3)
  for (const [index, size] of [16, 32, 48].entries()) {
    const entry = 6 + index * 16
    expect(ico[entry]).toBe(size)
    expect(ico[entry + 1]).toBe(size)
    const offset = ico.readUInt32LE(entry + 12)
    expect(ico.subarray(offset, offset + ico.readUInt32LE(entry + 8)))
      .toEqual(await zip.file("favicon-" + size + "x" + size + ".png")!.async("nodebuffer"))
  }
  expect(JSON.parse(await zip.file("site.webmanifest")!.async("string"))).toMatchObject({
    name: "Test Logo", short_name: "Test", theme_color: "#ffffff",
  })
  expect(await zip.file("html-head-tags.html")!.async("string")).toContain('/favicon.ico')
  expect(Object.keys(zip.files).some((name) => /^readme/i.test(name))).toBe(true)
})

test("the workspace recovers from unreadable files and reflows with enlarged text", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/image-to-favicon")
  const main = page.getByRole("main")
  const input = main.locator('input[type="file"]')
  const generate = main.getByRole("button", { name: "Generate Favicons" })
  await input.setInputFiles({ name: "broken.png", mimeType: "image/png", buffer: Buffer.from("not a PNG") })
  await expect(input).toHaveAccessibleDescription(/This image could not be opened/)
  await expect(generate).toBeDisabled()
  await uploadLogo(page)
  await expect(input).not.toHaveAccessibleDescription(/This image could not be opened/)
  const crop = main.getByRole("button", { name: "Square Crop", exact: true })
  await crop.press("Enter")
  await expect(crop).toHaveAttribute("aria-pressed", "true")
  await generate.press("Enter")
  await expect(main.getByText(/8 files \/ /)).toBeVisible()
  const pixels = main.locator('canvas[aria-label^="Magnified favicon pixels"]')
  await pixels.press("ArrowRight")
  await expect(main.locator("#favicon-pixel-readout")).toContainText("(1, 0)")
  const ios = main.getByRole("button", { name: "iOS Home" })
  await ios.press("Enter")
  await expect(ios).toHaveAttribute("aria-pressed", "true")
  for (const width of [1280, 768, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => [...element.querySelectorAll("*")]
      .filter((child) => child.clientWidth > 0 && child.getBoundingClientRect().right > element.getBoundingClientRect().right + 1)
      .map((child) => child.classList.value).slice(0, 10))).toEqual([])
    expect(await main.evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(width)
  }
  const checks = await new AxeBuilder({ page }).include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test("clearing the source discards a pending render", async ({ page }) => {
  await page.addInitScript(() => {
    const createBitmap = window.createImageBitmap.bind(window)
    const gate = new Promise<void>((resolve) => window.addEventListener("release-bitmap", () => resolve(), { once: true }))
    window.createImageBitmap = async (image: ImageBitmapSource) => {
      document.body.dataset.bitmap = "waiting"
      await gate
      const bitmap = await createBitmap(image)
      document.body.dataset.bitmap = "ready"
      return bitmap
    }
  })
  await page.goto("/image-to-favicon")
  await uploadLogo(page)
  await page.getByRole("button", { name: "Generate Favicons" }).click()
  await expect(page.locator("body")).toHaveAttribute("data-bitmap", "waiting")
  await page.getByRole("button", { name: "Clear", exact: true }).click()
  await page.evaluate(() => window.dispatchEvent(new Event("release-bitmap")))
  await expect(page.locator("body")).toHaveAttribute("data-bitmap", "ready")
  await expect(page.getByText("Awaiting generation")).toBeVisible()
  await expect(page.getByRole("button", { name: "Generate Favicons" })).toBeDisabled()
  await uploadLogo(page)
  await page.getByRole("button", { name: "Generate Favicons" }).click()
  await expect(page.getByText(/8 files \/ /)).toBeVisible()
})

test("integration code stays available when clipboard access fails", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: async (value: string) => {
        if (!document.body.hasAttribute("data-test-copy-enabled")) throw new Error("Clipboard denied")
        document.body.setAttribute("data-test-clipboard", value)
      },
    })
  })
  await page.goto("/image-to-favicon")
  await uploadLogo(page)
  await page.getByRole("button", { name: "Generate Favicons" }).click()
  const integration = page.getByRole("region", { name: "Ready-to-Paste Integration Code" })
  await integration.getByRole("button", { name: "site.webmanifest" }).press("Enter")
  const manifest = integration.getByRole("textbox", { name: "public/site.webmanifest" })
  const original = await manifest.inputValue()
  expect(JSON.parse(original)).toMatchObject({ name: "Test Logo", short_name: "Test" })
  await expect(manifest).toHaveAttribute("readonly", "")
  const copy = integration.getByRole("button", { name: "Copy Code" })
  await copy.press("Enter")
  await expect(integration.getByRole("status")).toContainText("Copy failed.")
  await page.evaluate(() => document.body.setAttribute("data-test-copy-enabled", ""))
  await copy.press("Enter")
  await expect(integration.getByRole("status")).toHaveText("Code copied.")
  await expect(page.locator("body")).toHaveAttribute("data-test-clipboard", original)
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached tool generates favicons offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/image-to-favicon")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/image-to-favicon")
    expect(response?.fromServiceWorker()).toBe(true)
    await uploadLogo(page)
    await page.getByRole("button", { name: "Generate Favicons" }).click()
    await expect(page.getByText(/8 files \/ /)).toBeVisible()
  })
})
