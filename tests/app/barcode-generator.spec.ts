import { createHash } from "node:crypto"
import { readFile } from "node:fs/promises"
import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("Barcode Generator preserves presets, Code 128 output, settings, copy, and download", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (value: string) => { document.body.dataset.copiedBarcode = value } },
    })
  })
  const response = await page.goto("/barcode-generator")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("Barcode Generator | Free Online Code 128 Barcode Creator")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/barcode-generator$/)
  const main = page.getByRole("main")
  const input = main.getByRole("textbox", { name: "Barcode value" })
  const output = main.getByRole("textbox", { name: "Barcode SVG markup" })
  const button = (name: string) => main.getByRole("button", { name, exact: true })
  const barcode = main.getByRole("img", { name: /^Barcode for / })
  await expect(input).toHaveValue("M-2026-001")
  await expect(barcode).toHaveAttribute("viewBox", "0 0 322 186")
  await expect(output).toHaveAttribute("readonly", "")
  for (const [preset, value] of [
    ["Asset", "ASSET-LAPTOP-0482"],
    ["Ticket", "TICKET-9F7A-2026"],
    ["URL", /\/order\/12345$/],
    ["Product", "M-2026-001"],
  ] as const) {
    await button(preset).press("Enter")
    await expect(input).toHaveValue(value)
  }

  await input.fill("A")
  await expect(barcode).toHaveAttribute("viewBox", "0 0 124 186")
  const singleCharacter = await output.inputValue()
  expect(createHash("sha256").update(singleCharacter).digest("hex"))
    .toBe("a900f5f954e5bc2fc7661780c1a57d9081e147f6861562842d0f1f41c65af1d8")
  await main.getByRole("spinbutton", { name: "Bar width" }).fill("9")
  await main.getByRole("spinbutton", { name: "Bar height" }).fill("")
  await main.getByRole("spinbutton", { name: "Quiet zone" }).fill("2")
  await main.getByRole("checkbox", { name: "Show readable label" }).press("Space")
  await main.locator("#foreground").fill("#112233")
  await main.locator("#background").fill("#eeeeee")
  await expect(barcode).toHaveAttribute("viewBox", "0 0 292 76")
  await expect(barcode.locator("rect").first()).toHaveAttribute("fill", "#eeeeee")
  await expect(barcode.locator("rect").nth(1)).toHaveAttribute("fill", "#112233")
  await expect(barcode.locator("text")).toHaveCount(0)
  const markup = await output.inputValue()
  await button("Copy SVG").press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-copied-barcode", markup)
  const downloadPending = page.waitForEvent("download")
  await button("Download SVG").press("Enter")
  const download = await downloadPending
  expect(download.suggestedFilename()).toBe("barcode.svg")
  expect(await readFile(await download.path())).toEqual(Buffer.from(markup, "utf8"))

  await input.fill("é")
  await expect(output).toHaveValue("")
  await expect(main.getByRole("status")).toContainText("Code 128-B supports printable ASCII characters only.")
  await input.fill("")
  await expect(main.getByRole("status")).toContainText("Enter a barcode value.")
  await input.fill('<A & "B">')
  await expect(barcode.locator("text")).toHaveCount(0)
  await expect(barcode).toHaveAttribute("aria-label", 'Barcode for <A & "B">')
  await expect(output).toHaveValue(/&lt;A &amp; &quot;B&quot;&gt;/)
})

test("Barcode Generator scales the preview and recovers from validation and export failures", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("webtools_text_size", "xlarge")
    let copies = 0
    let downloads = 0
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          if (++copies === 1) throw new Error("Permission denied")
          document.body.dataset.copiedBarcode = value
        },
      },
    })
    const createObjectURL = URL.createObjectURL.bind(URL)
    URL.createObjectURL = (object) => {
      if (object instanceof Blob && object.type === "image/svg+xml;charset=utf-8" && ++downloads === 1) {
        throw new Error("Blob URL unavailable")
      }
      return createObjectURL(object)
    }
  })
  await page.goto("/barcode-generator")
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Barcode Generator")
  const workspace = main.getByRole("region", { name: "Barcode Generator workspace" })
  const settings = workspace.getByRole("region", { name: "Barcode settings" })
  const preview = workspace.getByRole("region", { name: "Barcode Preview" })
  const source = workspace.getByRole("region", { name: "SVG Source" })
  const input = settings.getByRole("textbox", { name: "Barcode value" })
  const image = preview.getByRole("img", { name: /^Barcode for / })
  const output = source.getByRole("textbox", { name: "Barcode SVG markup" })
  const status = preview.getByRole("status")
  await input.fill("é")
  await expect(input).toHaveAttribute("aria-invalid", "true")
  await expect(input).toHaveAccessibleDescription("Code 128-B supports printable ASCII characters only.")
  await expect(status).toContainText("Code 128-B supports printable ASCII characters only.")
  await expect(image).toHaveCount(0)
  await expect(output).toHaveValue("")
  await input.fill("long-barcode-".repeat(15))
  await expect(input).not.toHaveAttribute("aria-invalid", "true")
  await expect(image).toBeVisible()

  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    await expect.poll(() => image.evaluate((element) => {
      const bounds = element.getBoundingClientRect()
      const parent = element.parentElement!.getBoundingClientRect()
      return bounds.width > 0 && bounds.width <= parent.width
    })).toBe(true)
    const settingsBox = (await settings.boundingBox())!
    const previewBox = (await preview.boundingBox())!
    if (width < 1024) {
      expect(settingsBox.y + settingsBox.height).toBeLessThanOrEqual(previewBox.y)
    } else {
      expect(settingsBox.x + settingsBox.width).toBeLessThanOrEqual(previewBox.x)
    }
  }

  await page.setViewportSize({ width: 320, height: 900 })
  await input.fill("A-123")
  const markup = await output.inputValue()
  const expand = source.getByRole("button", { name: "Expand Barcode SVG markup to focus mode" })
  await expand.press("Enter")
  const dialog = page.getByRole("dialog", { name: "Barcode SVG markup Focus Mode" })
  const expanded = dialog.getByRole("textbox", { name: "Barcode SVG markup" })
  await expect(expanded).toBeFocused()
  await expect(expanded).toHaveAttribute("readonly", "")
  await expect(expanded).toHaveValue(markup)
  await page.keyboard.press("Escape")
  await expect(expand).toBeFocused()

  const copy = preview.getByRole("button", { name: "Copy SVG", exact: true })
  await copy.press("Enter")
  await expect(status).toHaveText("Copy failed. Select the SVG markup and copy it manually.")
  await copy.press("Enter")
  await expect(status).toHaveText("Barcode SVG copied.")
  await expect(page.locator("body")).toHaveAttribute("data-copied-barcode", markup)

  const downloadButton = preview.getByRole("button", { name: "Download SVG", exact: true })
  await downloadButton.press("Enter")
  await expect(status).toHaveText("Could not start the SVG download.")
  await expect(output).toHaveValue(markup)
  const downloadPending = page.waitForEvent("download")
  await downloadButton.press("Enter")
  const download = await downloadPending
  expect(await readFile(await download.path())).toEqual(Buffer.from(markup, "utf8"))
  await expect(status).toHaveText("Barcode SVG download started.")

  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached generator renders a fresh barcode offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/barcode-generator")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/barcode-generator")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    await page.getByRole("textbox", { name: "Barcode value" }).fill("OFFLINE-128")
    await expect(page.getByRole("img", { name: "Barcode for OFFLINE-128" })).toBeVisible()
    await expect(page.getByRole("textbox", { name: "Barcode SVG markup" })).toHaveValue(/Barcode for OFFLINE-128/)
  })
})
