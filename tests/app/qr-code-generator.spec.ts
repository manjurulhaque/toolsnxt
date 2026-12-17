import { readFile } from "node:fs/promises"
import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"
import jsQR from "jsqr"

test("QR generator preserves presets, byte limits, dimensions, copy, and decodable SVG", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (text: string) => { document.body.dataset.copiedText = text } },
    })
  })
  await page.goto("/qr-code-generator")
  const content = page.getByRole("textbox", { name: "Content", exact: true })
  const source = page.getByRole("textbox", { name: "QR code SVG markup", exact: true })
  const preview = page.getByRole("img", { name: "QR code", exact: true })
  const initialContent = await content.inputValue()
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/qr-code-generator$/)
  await expect(source).toHaveAttribute("readonly", "")
  await expect(preview).toBeVisible()
  expect(initialContent).toMatch(/^https?:\/\//)

  for (const [name, expected] of [
    ["Text", /^Hello from /],
    ["Email", "mailto:hello@example.com?subject=Hello"],
    ["Phone", "tel:+15551234567"],
    ["Wi-Fi", "WIFI:T:WPA;S:NetworkName;P:password123;;"],
    ["URL", initialContent],
  ] as const) {
    await page.getByRole("button", { name, exact: true }).press("Enter")
    await expect(content).toHaveValue(expected)
    await expect(preview).toBeVisible()
  }

  await content.fill("é".repeat(116))
  await expect(preview).toBeVisible()
  await content.fill("é".repeat(117))
  await expect(page.getByText(/Try 232 UTF-8 bytes or fewer/)).toBeVisible()
  await expect(preview).toHaveCount(0)
  await expect(source).toHaveValue("")
  await content.fill("")
  await expect(page.getByText("Add content before generating.", { exact: true })).toBeVisible()

  const payload = "Café QR"
  await content.fill(payload)
  const quietZone = page.getByRole("spinbutton", { name: "Quiet zone", exact: true })
  const moduleSize = page.getByRole("spinbutton", { name: "Module size", exact: true })
  await moduleSize.fill("99")
  await quietZone.fill("99")
  await expect(preview).toHaveAttribute("width", "984")
  await quietZone.fill("4")
  await moduleSize.fill("8.9")
  await expect(preview).toHaveAttribute("width", "232")
  const colorText = page.locator("#foreground + input, #foreground-value")
  await colorText.fill("#123456")
  await expect(source).toHaveValue(/<g fill="#123456">/)
  await page.getByRole("button", { name: "Copy SVG", exact: true }).press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-copied-text", await source.inputValue())

  const downloadPromise = page.waitForEvent("download")
  await page.getByRole("button", { name: "Download SVG", exact: true }).press("Enter")
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe("qr-code.svg")
  const svg = await readFile(await download.path(), "utf8")
  expect(svg).toBe(await source.inputValue())
  const { pixels, width, height } = await page.evaluate(async (markup) => {
    const image = new Image()
    image.src = `data:image/svg+xml,${encodeURIComponent(markup)}`
    await image.decode()
    const canvas = document.createElement("canvas")
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    const context = canvas.getContext("2d")!
    context.drawImage(image, 0, 0)
    return {
      pixels: Array.from(context.getImageData(0, 0, canvas.width, canvas.height).data),
      width: canvas.width,
      height: canvas.height,
    }
  }, svg)
  expect(jsQR(new Uint8ClampedArray(pixels), width, height)?.data).toBe(payload)
  await page.reload()
  await expect(content).toHaveValue(initialContent)
})

test("generator keeps large previews in view and lets users retry failed copy and download", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("webtools_text_size", "xlarge")
    let calls = 0
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async () => { if (++calls === 1) throw new Error("Permission denied") } },
    })
  })
  await page.goto("/qr-code-generator")
  const main = page.getByRole("main")
  const workspace = main.getByRole("region", { name: "QR Code Generator workspace" })
  const settings = workspace.getByRole("region", { name: "QR settings", exact: true })
  const result = workspace.getByRole("region", { name: "QR Preview", exact: true })
  const preview = result.getByRole("img", { name: "QR code" })
  const status = result.getByRole("status")
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("QR Code Generator")
  await expect(workspace).toHaveAttribute("id", "qr-workspace")
  await expect(main.getByRole("heading", { name: "How the QR Code Generator Works" })).toBeVisible()
  await expect(main.getByRole("navigation", { name: "Related tools" }).getByRole("link")).toHaveText([
    "Barcode Generator", "URL Encoder / Decoder", "Base64 Encoder / Decoder", "Image Converter",
  ])
  await settings.getByRole("textbox", { name: "Content" }).fill("x".repeat(232))
  await settings.getByRole("spinbutton", { name: "Quiet zone" }).fill("10")
  await settings.getByRole("spinbutton", { name: "Module size" }).fill("24")
  await expect(settings.getByLabel("Foreground", { exact: true })).toHaveAttribute("type", "color")
  await expect(settings.getByRole("textbox", { name: "Foreground color value" })).toBeVisible()
  await expect(preview).toHaveCSS("shape-rendering", /^crispedges$/i)
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    const previewBox = await preview.boundingBox()
    const resultBox = await result.boundingBox()
    expect(previewBox!.width).toBeLessThan(resultBox!.width)
    expect(previewBox!.width).toBeCloseTo(previewBox!.height, 0)
  }
  const copy = result.getByRole("button", { name: "Copy SVG", exact: true })
  const download = result.getByRole("button", { name: "Download SVG", exact: true })
  await copy.press("Enter")
  await expect(status).toContainText("Copy failed")
  await expect(copy).toBeFocused()
  await copy.press("Enter")
  await expect(status).toHaveText("SVG markup copied.")
  await page.evaluate(() => {
    const create = URL.createObjectURL.bind(URL)
    let fail = true
    URL.createObjectURL = (object) => {
      if (object instanceof Blob && object.type.startsWith("image/svg+xml") && fail) {
        fail = false
        throw new Error("Simulated download failure")
      }
      return create(object)
    }
  })
  await download.press("Enter")
  await expect(status).toHaveText("Could not start the SVG download.")
  const retry = page.waitForEvent("download")
  await download.press("Enter")
  expect((await retry).suggestedFilename()).toBe("qr-code.svg")
  await expect(status).toHaveText("QR SVG download started.")
  await page.emulateMedia({ forcedColors: "active" })
  expect(await download.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe("solid")
  await page.emulateMedia({ forcedColors: "none" })

  await page.setViewportSize({ width: 320, height: 900 })
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached QR generator creates and exports an updated SVG offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/qr-code-generator")))).toBe(true)
    await context.setOffline(true)
    expect((await page.goto("/qr-code-generator"))?.fromServiceWorker()).toBe(true)
    const workspace = page.getByRole("region", { name: "QR Code Generator workspace" })
    const source = workspace.getByRole("textbox", { name: "QR code SVG markup" })
    const initial = await source.inputValue()
    await workspace.getByRole("textbox", { name: "Content", exact: true }).fill("Offline QR example")
    await expect(source).not.toHaveValue(initial)
    await expect(workspace.getByRole("img", { name: "QR code", exact: true })).toBeVisible()
    const downloadEvent = page.waitForEvent("download")
    await workspace.getByRole("button", { name: "Download SVG", exact: true }).press("Enter")
    const download = await downloadEvent
    expect(download.suggestedFilename()).toBe("qr-code.svg")
    expect(await readFile(await download.path(), "utf8")).toBe(await source.inputValue())
  })
})
