import { expect, test, type Page } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"
import JSZip from "jszip"
import { readFile } from "node:fs/promises"

async function addImages(page: Page, names: string[]) {
  const png = await page.evaluate(() => {
    const canvas = document.createElement("canvas")
    canvas.width = 80
    canvas.height = 40
    const context = canvas.getContext("2d")!
    context.fillStyle = "#d02030"
    context.fillRect(0, 0, 40, 40)
    return canvas.toDataURL().split(",")[1]
  })
  await page.getByLabel("Choose images").setInputFiles(names.map((name) => ({
    name, mimeType: "image/png", buffer: Buffer.from(png, "base64"),
  })))
}

async function sampleTransparentSide(page: Page, bytes: Buffer, type: string) {
  return page.evaluate(async (url) => {
    const image = new Image()
    image.src = url
    await image.decode()
    const canvas = document.createElement("canvas")
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    const context = canvas.getContext("2d")!
    context.drawImage(image, 0, 0)
    return {
      size: [canvas.width, canvas.height],
      pixel: Array.from(context.getImageData(canvas.width - 2, 2, 1, 1).data),
    }
  }, "data:" + type + ";base64," + bytes.toString("base64"))
}

test("preserves batch resize, transparency, comparison, and ZIP naming", async ({ page }) => {
  const response = await page.goto("/image-converter")
  expect(response?.status()).toBe(200)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/image-converter$/)
  const main = page.getByRole("main")
  const generate = main.getByRole("button", { name: "Convert Images", exact: true })
  await expect(generate).toBeDisabled()
  await addImages(page, ["badge.png", "badge.PNG"])
  await main.getByLabel("Output format").selectOption("image/png")
  await expect(main.getByRole("slider", { name: "Quality" })).toBeDisabled()
  await main.getByLabel("Max width").fill("40")
  await generate.press("Enter")
  await expect(main.getByRole("status")).toContainText("Successfully converted all 2 images")

  await main.getByRole("button", { name: "Compare", exact: true }).first().click()
  const dialog = page.getByRole("dialog", { name: "badge.png → badge.png" })
  const split = dialog.getByRole("slider", { name: "Split slider percentage" })
  await split.press("ArrowRight")
  await expect(split).toHaveValue("51")
  await dialog.getByRole("button", { name: "Side by Side" }).click()
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)
  await main.getByLabel("Batch ZIP Archive Filename").fill("badges.zip")
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    main.getByRole("button", { name: "Download All (ZIP)", exact: true }).click(),
  ])
  expect(download.suggestedFilename()).toBe("badges.zip")
  const zip = await JSZip.loadAsync(await readFile(await download.path()))
  expect(Object.keys(zip.files).sort()).toEqual(["badge-2.png", "badge.png"])
  for (const file of Object.values(zip.files)) {
    const bytes = await file.async("nodebuffer")
    expect(await sampleTransparentSide(page, bytes, "image/png")).toEqual({ size: [40, 20], pixel: [0, 0, 0, 0] })
  }
})

test("uses the selected JPEG matte when exporting a transparent image", async ({ page }) => {
  await page.goto("/image-converter")
  await addImages(page, ["badge.png"])
  await page.getByLabel("Output format").selectOption("image/jpeg")
  await page.getByRole("button", { name: "Black", exact: true }).click()
  await page.getByRole("button", { name: "Convert Images", exact: true }).click()
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download", exact: true }).click(),
  ])
  expect(download.suggestedFilename()).toBe("badge.jpg")
  const sample = await sampleTransparentSide(page, await readFile(await download.path()), "image/jpeg")
  expect(sample.size).toEqual([80, 40])
  expect(sample.pixel.slice(0, 3).every((channel) => channel <= 2)).toBe(true)
  expect(sample.pixel[3]).toBe(255)
})

test("the tool template reflows and the comparison restores keyboard focus", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/image-converter")
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  const heading = main.getByRole("heading", { level: 1 })
  await expect(heading).toHaveText("Image Converter")
  const workspace = main.getByRole("region", { name: "Image Converter workspace" })
  const settings = workspace.getByRole("region", { name: "Conversion settings" })
  const output = workspace.getByRole("region", { name: "Converted Images" })
  const related = main.getByRole("navigation", { name: "Related tools" })
  await expect(related.getByRole("link")).toHaveCount(10)
  await expect(main.getByRole("heading", { name: "Frequently Asked Questions" })).toBeVisible()
  const name = "long-file-name-".repeat(10) + ".png"
  await addImages(page, [name, "badge.png"])
  await settings.getByRole("button", { name: "Convert Images", exact: true }).click()
  await expect(output.getByRole("button", { name: "Compare", exact: true })).toHaveCount(2)
  for (const width of [1280, 768, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
  }
  const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]
  const checks = await new AxeBuilder({ page }).include("main").withTags(tags).analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])

  const compare = output.getByRole("button", { name: "Compare", exact: true }).first()
  await compare.press("Enter")
  const dialog = page.getByRole("dialog")
  await expect(dialog).toBeVisible()
  await expect(dialog).toHaveAccessibleName(new RegExp(name))
  await page.keyboard.press("Tab")
  expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true)
  await expect.poll(() => dialog.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
  const dialogChecks = await new AxeBuilder({ page }).include("dialog").withTags(tags).analyze()
  expect(dialogChecks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)
  await expect(compare).toBeFocused()
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached converter exports a local image offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/image-converter")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/image-converter")
    expect(response?.fromServiceWorker()).toBe(true)
    await addImages(page, ["badge.png"])
    await page.getByLabel("Output format").selectOption("image/png")
    await page.getByRole("button", { name: "Convert Images", exact: true }).press("Enter")
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Download", exact: true }).click(),
    ])
    expect(await sampleTransparentSide(page, await readFile(await download.path()), "image/png"))
      .toEqual({ size: [80, 40], pixel: [0, 0, 0, 0] })
  })
})
