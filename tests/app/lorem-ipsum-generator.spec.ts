import { readFile } from "node:fs/promises"
import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("Lorem Ipsum Generator preserves settings, quantities, and exact exports", async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0.25
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (value: string) => { document.body.dataset.copiedLorem = value } },
    })
  })
  const pageErrors: string[] = []
  page.on("pageerror", (error) => pageErrors.push(error.message))
  const response = await page.goto("/lorem-ipsum-generator")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("Lorem Ipsum Generator | Placeholder Text Online")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/lorem-ipsum-generator$/)

  const main = page.getByRole("main")
  const button = (name: string) => main.getByRole("button", { name, exact: true })
  const quantity = main.getByRole("spinbutton", { name: "Quantity" })
  const wordSet = main.getByRole("combobox", { name: "Word set" })
  const openingPhrase = main.getByRole("checkbox", { name: "Start with lorem ipsum" })
  const output = main.getByRole("textbox", { name: "Generated text", exact: true })
  await expect(quantity).toHaveValue("4")
  await expect(quantity).toHaveAttribute("inputmode", "decimal")
  await expect(wordSet).toHaveValue("classic")
  await expect(openingPhrase).toBeChecked()
  await expect(output).toHaveAttribute("readonly", "")
  await expect(output).toHaveValue(/^Lorem ipsum /)
  const paragraphs = (await output.inputValue()).split("\n\n")
  expect(paragraphs.map((text) => (text.match(/\./g) ?? []).length)).toEqual([3, 4, 5, 3])

  await button("50 Words").press("Enter")
  await expect(quantity).toHaveValue("50")
  const countWords = () => output.inputValue().then((text) => text.split(" ").length)
  await expect.poll(countWords).toBe(50)
  await quantity.fill("900")
  await expect.poll(countWords).toBe(500)
  await quantity.fill("")
  await expect.poll(countWords).toBe(1)
  await quantity.fill("4.9")
  await expect(output).toHaveValue("lorem ipsum nisi sit")
  await openingPhrase.press("Space")
  await expect(output).toHaveValue("incididunt minim nisi sit")

  await wordSet.selectOption("editorial")
  await expect(output).toHaveValue("portrait volume culture reader")
  await button("Sentences").press("Enter")
  await expect(quantity).toHaveAttribute("max", "50")
  await quantity.fill("2")
  const sentences = (await output.inputValue()).split(". ").map((text) => text.split(" ").length)
  expect(sentences).toEqual([10, 10])
  await button("Product UI").press("Enter")
  await expect(quantity).toHaveValue("3")
  await expect(wordSet).toHaveValue("product")
  await expect(openingPhrase).not.toBeChecked()
  await expect(output).toHaveValue(/^Report /)
  const currentText = await output.inputValue()
  expect(currentText.split("\n\n")).toHaveLength(3)

  await button("Copy Text").press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-copied-lorem", currentText)
  const downloadPending = page.waitForEvent("download")
  await button("Download").press("Enter")
  const download = await downloadPending
  expect(download.suggestedFilename()).toBe("lorem-ipsum.txt")
  expect(await readFile(await download.path())).toEqual(Buffer.from(currentText, "utf8"))
  expect(pageErrors).toEqual([])
})

test("the text generator reflows and reports failed copy and download attempts before retry", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("webtools_text_size", "xlarge")
    let copies = 0
    let downloads = 0
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          if (++copies === 1) throw new Error("Permission denied")
          document.body.dataset.copiedLorem = value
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
  await page.goto("/lorem-ipsum-generator")
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Lorem Ipsum Generator")
  const workspace = main.getByRole("region", { name: "Lorem Ipsum Generator workspace" })
  const settings = workspace.getByRole("region", { name: "Generation settings" })
  const result = workspace.getByRole("region", { name: "Generated Text" })
  const modes = settings.getByRole("group", { name: "Output mode" })
  const output = result.getByRole("textbox", { name: "Generated text", exact: true })
  await expect(modes.getByRole("button", { name: "Paragraphs", exact: true })).toHaveAttribute("aria-pressed", "true")
  await settings.getByRole("group", { name: "Presets" }).getByRole("button", { name: "50 Words", exact: true }).press("Enter")
  await expect(modes.getByRole("button", { name: "Words", exact: true })).toHaveAttribute("aria-pressed", "true")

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
  const expand = result.getByRole("button", { name: "Expand Generated text to focus mode" })
  const currentText = await output.inputValue()
  await expand.press("Enter")
  const dialog = page.getByRole("dialog", { name: "Generated text Focus Mode" })
  const dialogOutput = dialog.getByRole("textbox", { name: "Generated text" })
  await expect(dialogOutput).toBeFocused()
  await expect(dialogOutput).toHaveAttribute("readonly", "")
  await expect(dialogOutput).toHaveValue(currentText)
  await page.keyboard.press("Escape")
  await expect(expand).toBeFocused()

  const status = result.getByRole("status")
  const copy = result.getByRole("button", { name: "Copy Text", exact: true })
  await copy.press("Enter")
  await expect(status).toHaveText("Copy failed. Select the text and copy it manually.")
  await copy.press("Enter")
  await expect(status).toHaveText("Placeholder text copied.")
  await expect(page.locator("body")).toHaveAttribute("data-copied-lorem", currentText)

  const downloadButton = result.getByRole("button", { name: "Download", exact: true })
  await downloadButton.press("Enter")
  await expect(status).toHaveText("Could not start the text download.")
  await expect(output).toHaveValue(currentText)
  const downloadPending = page.waitForEvent("download")
  await downloadButton.press("Enter")
  const download = await downloadPending
  expect(await readFile(await download.path())).toEqual(Buffer.from(currentText, "utf8"))
  await expect(status).toHaveText("lorem-ipsum.txt download started.")

  const related = main.getByRole("navigation", { name: "Related tools" })
  expect(await related.getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href")))).toEqual([
    "/word-character-counter", "/case-converter", "/markdown-previewer",
    "/html-to-markdown", "/json-formatter", "/qr-code-generator",
  ])
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached generator creates placeholder words offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/lorem-ipsum-generator")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/lorem-ipsum-generator")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    const output = page.getByRole("textbox", { name: "Generated text", exact: true })
    await expect(output).toHaveValue(/^Lorem ipsum /)
    await page.getByRole("button", { name: "50 Words", exact: true }).press("Enter")
    expect((await output.inputValue()).split(" ")).toHaveLength(50)
  })
})
