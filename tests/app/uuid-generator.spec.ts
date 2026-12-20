import { readFile } from "node:fs/promises"
import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

const uuidV4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

test("UUID Generator preserves v4 batches, formatting, quantity limits, and exact exports", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (value: string) => { document.body.dataset.copiedUuids = value } },
    })
  })
  const pageErrors: string[] = []
  page.on("pageerror", (error) => pageErrors.push(error.message))
  const response = await page.goto("/uuid-generator")
  expect(response?.status()).toBe(200)
  expect(await response!.text()).toMatch(/<textarea\b[^>]*\bid="uuid-output"[^>]*><\/textarea>/)
  await expect(page).toHaveTitle("UUID Generator | Free Online UUID v4 Generator")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/uuid-generator$/)

  const main = page.getByRole("main")
  const quantity = main.getByRole("spinbutton", { name: "Quantity" })
  const output = main.getByRole("textbox", { name: "Generated UUID output", exact: true })
  const uppercase = main.getByRole("checkbox", { name: "Uppercase letters" })
  const hyphens = main.getByRole("checkbox", { name: "Remove hyphens" })
  const generate = main.getByRole("button", { name: "Generate UUIDs", exact: true })
  const copy = main.getByRole("button", { name: "Copy", exact: true })
  await expect(quantity).toHaveValue("10")
  await expect(output).toHaveAttribute("readonly", "")
  await expect(output).not.toHaveValue("")
  const initialOutput = await output.inputValue()
  const defaults = initialOutput.split("\n")
  expect(defaults).toHaveLength(10)
  expect(defaults.every((value) => uuidV4.test(value))).toBe(true)
  expect(new Set(defaults).size).toBe(10)
  await copy.press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-copied-uuids", initialOutput)

  await quantity.fill("3.9")
  expect((await output.inputValue()).split("\n")).toHaveLength(10)
  await generate.press("Enter")
  await expect(quantity).toHaveValue("3")
  const canonical = await output.inputValue()
  expect(canonical.split("\n")).toHaveLength(3)
  expect(canonical.split("\n").every((value) => uuidV4.test(value))).toBe(true)
  await uppercase.press("Space")
  await expect(output).toHaveValue(canonical.toUpperCase())
  await hyphens.press("Space")
  const reformatted = canonical.toUpperCase().replaceAll("-", "")
  await expect(output).toHaveValue(reformatted)
  await expect(main.locator("div").filter({ hasText: /^Length\s*32$/ }).first()).toBeVisible()
  await expect(main.locator("div").filter({ hasText: /^Chars\s*98$/ }).first()).toBeVisible()
  await copy.press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-copied-uuids", reformatted)
  const downloadPending = page.waitForEvent("download")
  await main.getByRole("button", { name: "Download", exact: true }).press("Enter")
  const download = await downloadPending
  expect(download.suggestedFilename()).toBe("uuids.txt")
  expect(await readFile(await download.path())).toEqual(Buffer.from(reformatted, "utf8"))

  await hyphens.press("Space")
  await uppercase.press("Space")
  await expect(output).toHaveValue(canonical)
  await quantity.fill("")
  await generate.press("Enter")
  await expect(quantity).toHaveValue("1")
  await expect(output).toHaveValue(uuidV4)
  await quantity.fill("501")
  await generate.press("Enter")
  await expect(quantity).toHaveValue("500")
  const bulk = (await output.inputValue()).split("\n")
  expect(bulk).toHaveLength(500)
  expect(new Set(bulk).size).toBe(500)
  expect(bulk.every((value) => uuidV4.test(value))).toBe(true)
  expect(pageErrors).toEqual([])
})

test("the UUID workspace reflows and preserves the batch after failed copy and download", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("webtools_text_size", "xlarge")
    let copies = 0
    let downloads = 0
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          if (++copies === 1) throw new Error("Permission denied")
          document.body.dataset.copiedUuids = value
        },
      },
    })
    const createObjectURL = URL.createObjectURL.bind(URL)
    URL.createObjectURL = (object) => {
      if (object instanceof Blob && object.type === "text/plain;charset=utf-8" && ++downloads === 1) {
        throw new Error("Blob URL unavailable")
      }
      return createObjectURL(object)
    }
  })
  await page.goto("/uuid-generator")
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("UUID Generator")
  const workspace = main.getByRole("region", { name: "UUID Generator workspace" })
  const settings = workspace.getByRole("region", { name: "Generation settings" })
  const result = workspace.getByRole("region", { name: "Generated IDs" })
  const output = result.getByRole("textbox", { name: "Generated UUID output", exact: true })
  await expect(output).not.toHaveValue("")

  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    const settingsBox = (await settings.boundingBox())!
    const resultBox = (await result.boundingBox())!
    if (width < 1024) {
      expect(settingsBox.y + settingsBox.height).toBeLessThanOrEqual(resultBox.y)
    } else {
      expect(settingsBox.x + settingsBox.width).toBeLessThanOrEqual(resultBox.x)
    }
  }

  await page.setViewportSize({ width: 320, height: 900 })
  const currentText = await output.inputValue()
  const expand = result.getByRole("button", { name: "Expand Generated UUID output to focus mode" })
  await expand.press("Enter")
  const dialog = page.getByRole("dialog", { name: "Generated UUID output Focus Mode" })
  const editor = dialog.getByRole("textbox", { name: "Generated UUID output" })
  await expect(editor).toBeFocused()
  await expect(editor).toHaveAttribute("readonly", "")
  await expect(editor).toHaveValue(currentText)
  await page.keyboard.press("Escape")
  await expect(expand).toBeFocused()

  const status = result.getByRole("status")
  const copy = result.getByRole("button", { name: "Copy", exact: true })
  await copy.press("Enter")
  await expect(status).toHaveText("Copy failed. Select the UUIDs and copy them manually.")
  await copy.press("Enter")
  await expect(status).toHaveText("UUIDs copied.")
  await expect(page.locator("body")).toHaveAttribute("data-copied-uuids", currentText)
  const downloadButton = result.getByRole("button", { name: "Download", exact: true })
  await downloadButton.press("Enter")
  await expect(status).toHaveText("Could not start the UUID download.")
  await expect(output).toHaveValue(currentText)
  const downloadPending = page.waitForEvent("download")
  await downloadButton.press("Enter")
  const download = await downloadPending
  expect(await readFile(await download.path())).toEqual(Buffer.from(currentText, "utf8"))
  await expect(status).toHaveText("uuids.txt download started.")

  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached generator creates fresh UUIDs offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/uuid-generator")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/uuid-generator")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    const output = page.getByRole("textbox", { name: "Generated UUID output", exact: true })
    await expect(output).not.toHaveValue("")
    const initial = await output.inputValue()
    await page.getByRole("spinbutton", { name: "Quantity" }).fill("1")
    await page.getByRole("button", { name: "Generate UUIDs", exact: true }).press("Enter")
    await expect(output).toHaveValue(uuidV4)
    expect(initial.split("\n")).not.toContain(await output.inputValue())
  })
})
