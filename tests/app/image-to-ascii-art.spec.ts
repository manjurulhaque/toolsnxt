import { expect, test, type Page } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"
import { readFile } from "node:fs/promises"

async function uploadImage(page: Page) {
  const png = await page.evaluate(() => {
    const canvas = document.createElement("canvas")
    canvas.width = 80
    canvas.height = 40
    const context = canvas.getContext("2d")!
    context.fillStyle = "black"
    context.fillRect(0, 0, 40, 40)
    context.fillStyle = "white"
    context.fillRect(40, 0, 40, 40)
    return canvas.toDataURL().split(",")[1]
  })
  await page.locator('main input[type="file"]').setInputFiles({
    name: "two-tones.png", mimeType: "image/png", buffer: Buffer.from(png, "base64"),
  })
}

test("Image to ASCII Art preserves conversion, previews, and exports", async ({ page }) => {
  expect((await page.goto("/image-to-ascii-art"))?.status()).toBe(200)
  await page.getByRole("checkbox", { name: /Live Auto-Update/ }).uncheck()
  await uploadImage(page)
  await expect(page.getByRole("img", { name: "two-tones.png", exact: true })).toBeVisible()
  await page.getByRole("button", { name: "40 (Mobile)", exact: true }).click()
  await page.getByRole("button", { name: "Generate ASCII", exact: true }).press("Enter")
  await expect(page.getByRole("status").filter({ hasText: "Generated 40×10 ASCII art" })).toBeVisible()
  await page.getByRole("button", { name: /Raw Text/ }).click()
  const raw = page.getByRole("textbox", { name: "Raw ASCII text" })
  await expect(raw).toHaveAttribute("readonly", "")
  const ascii = await raw.inputValue()
  expect(ascii.split("\n")).toEqual(Array(10).fill(" ".repeat(20) + "@".repeat(20)))
  const files: Record<string, string> = {
    TXT: "two-tones.txt", HTML: "two-tones.html", ANSI: "two-tones.ansi",
    PNG: "two-tones-ascii.png", SVG: "two-tones.svg",
  }
  for (const [format, filename] of Object.entries(files)) {
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Download " + format, exact: true }).click(),
    ])
    expect(download.suggestedFilename()).toBe(filename)
    const bytes = await readFile(await download.path())
    if (format === "TXT") expect(bytes.toString()).toBe(ascii)
    if (format === "HTML") expect(bytes.toString()).toContain("<pre")
    if (format === "ANSI") expect(bytes.toString()).toContain("\u001b[38;2;")
    if (format === "PNG") expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a")
    if (format === "SVG") expect(bytes.toString()).toContain("<svg")
  }
})

test("the studio supports keyboard fullscreen, clipboard retry, and narrow screens", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("webtools_text_size", "xlarge")
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: async (value: string) => {
        if (!document.body.hasAttribute("data-test-copy-enabled")) throw new Error("Clipboard denied")
        document.body.setAttribute("data-test-clipboard", value)
      },
    })
  })
  await page.goto("/image-to-ascii-art")
  await uploadImage(page)
  const main = page.getByRole("main")
  const picker = main.getByLabel("Choose image")
  await expect(main.getByRole("img", { name: "two-tones.png", exact: true })).toBeVisible()
  await picker.setInputFiles({ name: "broken.png", mimeType: "image/png", buffer: Buffer.from("not an image") })
  await expect(picker).toHaveAccessibleDescription(/This image could not be opened/)
  await expect(main.getByRole("img", { name: "two-tones.png", exact: true })).toBeVisible()

  const columns = main.getByRole("spinbutton", { name: "Output columns" })
  await columns.fill("120")
  await expect(main.getByRole("status").filter({ hasText: "Generated 120×29 ASCII art" })).toBeVisible()
  const terminal = main.getByRole("region", { name: "ASCII Terminal & Export" })
  const fullscreen = terminal.getByRole("button", { name: "Fullscreen", exact: true })
  await fullscreen.press("Enter")
  const dialog = page.getByRole("dialog", { name: "Fullscreen terminal" })
  await expect(dialog.getByRole("button", { name: "Exit fullscreen" })).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)
  await expect(fullscreen).toBeFocused()

  for (const width of [1280, 768, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
  }
  const viewport = terminal.getByRole("region", { name: "Scrollable terminal preview" })
  await viewport.focus()
  await page.keyboard.press("ArrowRight")
  await expect.poll(() => viewport.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
  const checks = await new AxeBuilder({ page }).include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])

  await terminal.getByRole("button", { name: "Raw Text", exact: true }).press("Enter")
  const ascii = await terminal.getByRole("textbox", { name: "Raw ASCII text" }).inputValue()
  const copy = terminal.getByRole("button", { name: "Copy text", exact: true })
  await copy.press("Enter")
  await expect(terminal.getByRole("status")).toContainText("Could not copy Plain Text")
  await page.evaluate(() => document.body.setAttribute("data-test-copy-enabled", ""))
  await copy.press("Enter")
  await expect(terminal.getByRole("status")).toHaveText("Plain Text copied.")
  await expect(page.locator("body")).toHaveAttribute("data-test-clipboard", ascii)
})

test("clearing a source discards a running worker result", async ({ page }) => {
  await page.addInitScript(() => {
    const postMessage = Worker.prototype.postMessage
    Worker.prototype.postMessage = function (payload: unknown, options?: Transferable[] | StructuredSerializeOptions) {
      if (!document.body.hasAttribute("data-worker-pending")) {
        document.body.setAttribute("data-worker-pending", "")
        window.addEventListener("release-worker", () => {
          this.addEventListener("message", () => document.body.setAttribute("data-worker-finished", ""), { once: true })
          if (Array.isArray(options)) postMessage.call(this, payload, { transfer: options })
          else postMessage.call(this, payload, options)
        }, { once: true })
        return
      }
      if (Array.isArray(options)) postMessage.call(this, payload, { transfer: options })
      else postMessage.call(this, payload, options)
    }
  })
  await page.goto("/image-to-ascii-art")
  await uploadImage(page)
  await expect(page.locator("body")).toHaveAttribute("data-worker-pending", "")
  await page.getByRole("button", { name: "Clear", exact: true }).click()
  await page.evaluate(() => window.dispatchEvent(new Event("release-worker")))
  await expect(page.locator("body")).toHaveAttribute("data-worker-finished", "")
  await expect(page.getByText("Upload an image to preview and export ASCII art.")).toBeVisible()
  await expect(page.getByRole("button", { name: "Generate ASCII", exact: true })).toBeDisabled()
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached tool converts a local image and a Braille sample offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/image-to-ascii-art")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/image-to-ascii-art")
    expect(response?.fromServiceWorker()).toBe(true)
    await uploadImage(page)
    await expect(page.getByRole("status").filter({ hasText: "Generated 100×24 ASCII art" })).toBeVisible()
    const sample = page.getByRole("button", { name: /Night Falcon/ })
    await sample.press("Enter")
    await expect(sample).toHaveAttribute("aria-pressed", "true")
    await page.getByRole("button", { name: "Raw Text", exact: true }).click()
    const result = page.getByRole("textbox", { name: "Raw ASCII text" })
    await expect(result).toHaveValue(/[\u2801-\u28ff]/u)
  })
})
