import { createHash } from "node:crypto"
import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

const algorithms = ["MD5", "SHA-1", "SHA-256", "SHA-384", "SHA-512"]
const sample = "Hash this text locally in the browser."
const digest = (algorithm: string, input: string) => createHash(algorithm.toLowerCase().replace("-", "")).update(input).digest("hex")

test("Hash Generator preserves algorithm selection, text and file digests, sample, and copy", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (value: string) => { document.body.dataset.copiedHash = value } },
    })
  })
  const response = await page.goto("/hash-generator")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("Hash Generator | MD5, SHA-1, SHA-256, SHA-384 and SHA-512")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/hash-generator$/)
  const main = page.getByRole("main")
  const input = main.getByRole("textbox", { name: "Input text", exact: true })
  const button = (name: string) => main.getByRole("button", { name, exact: true })
  const result = (algorithm: string, value: string) => button(algorithm + " " + value)
  await expect(input).toHaveValue(sample)
  await expect(button("SHA-256")).toHaveAttribute("aria-pressed", "true")
  await expect(button("SHA-512")).toHaveAttribute("aria-pressed", "true")
  await expect(button("MD5")).toHaveAttribute("aria-pressed", "false")
  await expect(result("SHA-256", "Generate to calculate this hash.")).toBeVisible()
  await button("MD5").press("Enter")
  await expect(result("MD5", digest("MD5", sample))).toBeVisible()

  const unicode = "café 👋\nLine 2  "
  await input.fill(unicode)
  await button("Generate").press("Enter")
  await button("SHA-1").press("Enter")
  await button("SHA-384").press("Enter")
  for (const algorithm of algorithms) {
    await expect(result(algorithm, digest(algorithm, unicode))).toBeVisible()
  }
  await result("SHA-256", digest("SHA-256", unicode)).press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-copied-hash", digest("SHA-256", unicode))

  const bytes = Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from("File\r\ncafé\r\n"), Buffer.from([0xff])])
  await main.locator('input[type="file"]').setInputFiles({ name: "fixture.txt", mimeType: "text/plain", buffer: bytes })
  await expect(input).toHaveValue("File\ncafé\n�")
  await expect(main.getByText("fixture.txt loaded and hashed.", { exact: true })).toBeVisible()
  const decoded = "File\r\ncafé\r\n�"
  for (const algorithm of algorithms) {
    await expect(result(algorithm, digest(algorithm, decoded))).toBeVisible()
  }

  await button("Clear").press("Enter")
  await expect(input).toHaveValue("")
  await button("Generate").press("Enter")
  await expect(main.getByText("Add text or choose a file before hashing.", { exact: true })).toBeVisible()
  await button("Load Sample").press("Enter")
  await expect(input).toHaveValue(sample)
  await expect(result("SHA-256", digest("SHA-256", sample))).toBeVisible()
  await button("SHA-256").press("Enter")
  await expect(result("SHA-256", digest("SHA-256", sample))).toHaveCount(0)
  await button("SHA-256").press("Enter")
  await expect(result("SHA-256", digest("SHA-256", sample))).toBeVisible()
})

test("the hash workspace reflows, supports keyboard focus, and reports clipboard failure", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("webtools_text_size", "xlarge")
    let attempts = 0
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          if (++attempts === 1) throw new Error("Permission denied")
          document.body.dataset.copiedHash = value
        },
      },
    })
  })
  await page.goto("/hash-generator")
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Hash Generator")
  const workspace = main.getByRole("region", { name: "Hash Generator workspace" })
  const source = workspace.getByRole("region", { name: "Source", exact: true })
  const hashes = workspace.getByRole("region", { name: "Generated Hashes" })
  await expect(source.getByLabel("Choose a text file", { exact: true })).toBeVisible()
  const expand = source.getByRole("button", { name: "Expand Input text to focus mode" })
  await expand.press("Enter")
  const dialog = page.getByRole("dialog", { name: "Input text Focus Mode" })
  const editor = dialog.getByRole("textbox", { name: "Input text" })
  await expect(editor).toBeFocused()
  await editor.fill("Keyboard fixture")
  await page.keyboard.press("Escape")
  await expect(expand).toBeFocused()
  await expect(source.getByRole("textbox", { name: "Input text" })).toHaveValue("Keyboard fixture")
  await source.getByRole("button", { name: "Generate", exact: true }).press("Enter")
  const sha512 = digest("SHA-512", "Keyboard fixture")
  const copy = hashes.getByRole("button", { name: "SHA-512 " + sha512, exact: true })
  await expect(copy).toBeVisible()

  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    const sourceBox = (await source.boundingBox())!
    const resultBox = (await hashes.boundingBox())!
    if (width < 1024) {
      expect(sourceBox.y + sourceBox.height).toBeLessThanOrEqual(resultBox.y)
    } else {
      expect(sourceBox.x + sourceBox.width).toBeLessThanOrEqual(resultBox.x)
    }
  }

  await page.setViewportSize({ width: 320, height: 900 })
  const status = hashes.getByRole("status")
  await copy.press("Enter")
  await expect(status).toHaveText("Copy failed. Select the hash and copy it manually.")
  await copy.press("Enter")
  await expect(status).toHaveText("SHA-512 copied.")
  await expect(page.locator("body")).toHaveAttribute("data-copied-hash", sha512)
  const algorithmsGroup = hashes.getByRole("group", { name: "Visible hash algorithms" })
  for (const name of ["SHA-256", "SHA-512"]) {
    await algorithmsGroup.getByRole("button", { name, exact: true }).press("Enter")
  }
  await expect(hashes.getByText("Choose at least one hash to display.")).toBeVisible()
  await algorithmsGroup.getByRole("button", { name: "SHA-512", exact: true }).press("Enter")
  await expect(copy).toBeVisible()
  const table = main.getByRole("region", { name: "Hash algorithm comparison table" })
  await table.focus()
  await table.press("ArrowRight")
  await expect.poll(() => table.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test("clearing invalidates pending hashes and a digest failure can be retried", async ({ page }) => {
  await page.addInitScript(() => {
    const digest = crypto.subtle.digest.bind(crypto.subtle)
    const releases: (() => void)[] = []
    let delayed = true
    let settled = 0
    let fail = false
    window.addEventListener("release-digests", () => {
      delayed = false
      releases.forEach((release) => release())
    }, { once: true })
    window.addEventListener("fail-next-digest", () => { fail = true })
    crypto.subtle.digest = async (algorithm, data) => {
      const input = new TextDecoder().decode(data)
      if (input === "retry fixture" && fail) {
        fail = false
        throw new Error("Digest unavailable")
      }
      const result = await digest(algorithm, data)
      if (input === "deferred fixture") {
        if (delayed) await new Promise<void>((resolve) => releases.push(resolve))
        document.body.dataset.settledDigests = String(++settled)
      }
      return result
    }
  })
  await page.goto("/hash-generator")
  const main = page.getByRole("main")
  const input = main.getByRole("textbox", { name: "Input text" })
  const generate = main.getByRole("button", { name: "Generate", exact: true })
  const status = main.getByRole("status")
  await input.fill("deferred fixture")
  await generate.press("Enter")
  await expect(status).toHaveText("Generating hashes.")
  await main.getByRole("button", { name: "Clear", exact: true }).press("Enter")
  await page.evaluate(() => window.dispatchEvent(new Event("release-digests")))
  await expect(page.locator("body")).toHaveAttribute("data-settled-digests", "4")
  await expect(status).toHaveText("Workspace cleared.")
  await expect(main.getByRole("button", { name: "SHA-256 Generate to calculate this hash.", exact: true })).toBeVisible()

  await input.fill("retry fixture")
  await page.evaluate(() => window.dispatchEvent(new Event("fail-next-digest")))
  await generate.press("Enter")
  await expect(status).toHaveText("Could not generate hashes. Try again.")
  await expect(input).toHaveValue("retry fixture")
  await generate.press("Enter")
  await expect(main.getByRole("button", { name: "SHA-256 " + digest("SHA-256", "retry fixture"), exact: true })).toBeVisible()
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached generator hashes text offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/hash-generator")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/hash-generator")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    await page.getByRole("textbox", { name: "Input text" }).fill("offline fixture")
    await page.getByRole("button", { name: "Generate", exact: true }).press("Enter")
    await expect(page.getByRole("button", { name: "SHA-256 " + digest("SHA-256", "offline fixture"), exact: true })).toBeVisible()
  })
})
