import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("Base64 Encoder / Decoder preserves text, data URLs, file bytes, and exact exports", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: async (text: string) => document.body.setAttribute("data-test-clipboard", text),
    })
  })
  const response = await page.goto("/base64-encoder-decoder")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("Base64 Encoder Decoder | Encode and Decode Base64 Online")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/base64-encoder-decoder$/)
  const main = page.getByRole("main")
  const input = main.getByRole("textbox", { name: "Input", exact: true })
  const output = main.getByRole("textbox", { name: "Result", exact: true })
  const button = (name: string) => main.getByRole("button", { name, exact: true })
  const text = "  café ☕\n"
  const base64 = Buffer.from(text, "utf8").toString("base64")
  await expect(input).toHaveValue("Fast browser utilities")
  await input.fill(text)
  await expect(output).toHaveValue(base64)
  await button("Data URL").press("Enter")
  await expect(output).toHaveValue("data:text/plain;base64," + base64)
  await button("Swap").click()
  await expect(input).toHaveValue("data:text/plain;base64," + base64)
  await expect(output).toHaveValue(text)
  await button("Copy Result").press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-test-clipboard", text)
  await input.fill("   " + base64.slice(0, 4) + "\n" + base64.slice(4) + " ")
  await expect(output).toHaveValue(text)
  await input.fill("%%%")
  await expect(output).toHaveValue("")
  await expect(main.getByText("Input is not valid Base64.", { exact: true })).toBeVisible()

  const bytes = Buffer.from([0, 9, 65, 255])
  const file64 = bytes.toString("base64")
  await main.locator('input[type="file"]').setInputFiles({ name: "sample.bin", mimeType: "application/octet-stream", buffer: bytes })
  await expect(input).toHaveValue(file64)
  await expect(output).toHaveValue(file64)
  await button("Data URL").click()
  await expect(output).toHaveValue("data:application/octet-stream;base64," + file64)
  await button("Decode").click()
  const [download] = await Promise.all([page.waitForEvent("download"), button("Download Decoded Bytes").click()])
  expect(download.suggestedFilename()).toBe("decoded-sample.bin")
  const stream = await download.createReadStream()
  if (!stream) throw new Error("Download stream unavailable")
  const content: Buffer[] = []
  for await (const chunk of stream) content.push(chunk)
  expect(Buffer.concat(content)).toEqual(bytes)

  await button("Clear").click()
  await expect(input).toHaveValue("")
  await expect(output).toHaveValue("")
  await button("Load Sample").click()
  await expect(input).toHaveValue("Fast browser utilities")
  await expect(output).toHaveValue(Buffer.from("Fast browser utilities").toString("base64"))
})

test("the workspace exposes errors, file input, focus mode, and clipboard retry", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("webtools_text_size", "xlarge")
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: async (text: string) => {
        if (!document.body.hasAttribute("data-test-copy-enabled")) throw new Error("Clipboard denied")
        document.body.setAttribute("data-test-clipboard", text)
      },
    })
  })
  await page.goto("/base64-encoder-decoder")
  const main = page.getByRole("main")
  const workspace = main.getByRole("region", { name: "Base64 Encoder / Decoder workspace" })
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Base64 Encoder / Decoder")
  const source = workspace.getByRole("region", { name: "Source" })
  const result = workspace.getByRole("region", { name: "Output", exact: true })
  await expect(source.getByLabel("Choose file")).toHaveAccessibleDescription("Convert file bytes into Base64 text")
  const modes = workspace.getByRole("group", { name: "Conversion mode" })
  await expect(modes.getByRole("button", { name: "Encode", pressed: true })).toBeVisible()
  const decode = modes.getByRole("button", { name: "Decode", exact: true })
  await decode.press("Space")
  await expect(decode).toHaveAttribute("aria-pressed", "true")
  const input = source.getByRole("textbox", { name: "Input" })
  await input.fill("%%%")
  await expect(input).toHaveAttribute("aria-invalid", "true")
  await expect(input).toHaveAccessibleDescription("Input is not valid Base64.")
  await input.fill("SGVsbG8=")
  await expect(input).not.toHaveAttribute("aria-invalid", "true")
  const expand = result.getByRole("button", { name: "Expand Result to focus mode" })
  await expand.press("Enter")
  const dialog = page.getByRole("dialog", { name: "Result Focus Mode" })
  await expect(dialog.getByRole("textbox", { name: "Result" })).toHaveAttribute("readonly", "")
  await expect(dialog.getByRole("textbox", { name: "Result" })).toHaveValue("Hello")
  await page.keyboard.press("Escape")
  await expect(expand).toBeFocused()
  const copy = result.getByRole("button", { name: "Copy Result" })
  await copy.press("Enter")
  await expect(result.getByRole("status")).toContainText("Copy failed.")
  await page.evaluate(() => document.body.setAttribute("data-test-copy-enabled", ""))
  await copy.press("Enter")
  await expect(result.getByRole("status")).toContainText("Result copied.")
  await expect(page.locator("body")).toHaveAttribute("data-test-clipboard", "Hello")
  for (const width of [1280, 768, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    const sourceBox = (await source.boundingBox())!
    const resultBox = (await result.boundingBox())!
    if (width < 1024) {
      expect(sourceBox.y + sourceBox.height).toBeLessThanOrEqual(resultBox.y)
    } else {
      expect(sourceBox.x + sourceBox.width).toBeLessThanOrEqual(resultBox.x)
    }
  }
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test("a late file read does not overwrite newer text", async ({ page }) => {
  await page.addInitScript(() => {
    const readAsDataURL = FileReader.prototype.readAsDataURL
    FileReader.prototype.readAsDataURL = function (blob) {
      this.addEventListener("loadend", () => document.body.setAttribute("data-test-file-finished", ""), { once: true })
      document.addEventListener("test-release-file", () => readAsDataURL.call(this, blob), { once: true })
      document.body.setAttribute("data-test-file-started", "")
    }
  })
  await page.goto("/base64-encoder-decoder")
  await page.getByLabel("Choose file").setInputFiles({ name: "sample.txt", mimeType: "text/plain", buffer: Buffer.from("old") })
  await expect(page.locator("body")).toHaveAttribute("data-test-file-started", "")
  await page.getByRole("textbox", { name: "Input", exact: true }).fill("new")
  await page.evaluate(() => document.dispatchEvent(new Event("test-release-file")))
  await expect(page.locator("body")).toHaveAttribute("data-test-file-finished", "")
  await expect(page.getByRole("textbox", { name: "Result" })).toHaveValue("bmV3")
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached converter can encode a file and decode its data URL offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/base64-encoder-decoder")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/base64-encoder-decoder")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    await page.getByLabel("Choose file").setInputFiles({ name: "local.txt", mimeType: "text/plain", buffer: Buffer.from("Hello") })
    const output = page.getByRole("textbox", { name: "Result" })
    await expect(output).toHaveValue("SGVsbG8=")
    await page.getByRole("button", { name: "Data URL" }).press("Enter")
    await expect(output).toHaveValue("data:text/plain;base64,SGVsbG8=")
    await page.getByRole("button", { name: "Swap" }).press("Enter")
    await expect(output).toHaveValue("Hello")
  })
})
