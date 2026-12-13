import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Download } from "@playwright/test"

async function downloadText(download: Download) {
  const stream = await download.createReadStream()
  if (!stream) throw new Error("Download stream unavailable")
  const chunks: Buffer[] = []
  for await (const chunk of stream) chunks.push(chunk)
  return Buffer.concat(chunks).toString("utf8")
}

test("CSV to JSON Converter preserves quoting, trimming, output modes, and exact exports", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: async (value: string) => document.body.setAttribute("data-test-clipboard", value),
    })
  })
  const response = await page.goto("/csv-to-json")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("CSV to JSON Converter | Convert CSV Data Online")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/csv-to-json$/)
  const main = page.getByRole("main")
  const input = main.getByRole("textbox", { name: "CSV input" })
  const output = main.getByRole("textbox", { name: "Result" })
  const button = (name: string) => main.getByRole("button", { name, exact: true })
  const headers = main.getByRole("checkbox", { name: "First row is header" })
  const trim = main.getByRole("checkbox", { name: "Trim values" })
  await expect(input).toHaveValue(/^name,role,active,score/)
  await expect(headers).toBeChecked()
  await expect(trim).toBeChecked()

  await input.fill('name,city,note\n"  Ada  ","Café, Paris","one\n two ""words"""\nBob')
  const objectRows = [
    { name: "Ada", city: "Café, Paris", note: 'one\n two "words"' },
    { name: "Bob", city: "", note: "" },
  ]
  await expect(output).toHaveValue(JSON.stringify(objectRows, null, 2))
  await expect(main.getByText("2 records", { exact: true })).toBeVisible()
  await trim.uncheck()
  await expect(output).toHaveValue(JSON.stringify([{ ...objectRows[0], name: "  Ada  " }, objectRows[1]], null, 2))
  await trim.check()
  await button("Minify").press("Enter")
  const minified = JSON.stringify(objectRows)
  await expect(output).toHaveValue(minified)
  await button("Copy JSON").press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-test-clipboard", minified)
  const [file] = await Promise.all([page.waitForEvent("download"), button("Download").click()])
  expect(file.suggestedFilename()).toBe("data.json")
  expect(await downloadText(file)).toBe(minified)

  await headers.uncheck()
  await expect(output).toHaveValue(JSON.stringify([
    ["name", "city", "note"], ["Ada", "Café, Paris", 'one\n two "words"'], ["Bob"],
  ]))
  await headers.check()
  await button("Objects").click()
  await input.fill("id,id\n1,2")
  await expect(main.getByRole("status")).toContainText('Duplicate header "id".')
  await expect(output).toHaveValue("")
  await expect(button("Download")).toBeDisabled()
  await input.fill("id,name\n1,Ada,extra")
  await expect(main.getByRole("status")).toContainText("Data row 1 has more cells than the header.")
  await button("Rows").click()
  await expect(headers).toHaveCount(0)
  await expect(output).toHaveValue(JSON.stringify([["id", "name"], ["1", "Ada", "extra"]], null, 2))
  await button("Clear").click()
  await expect(output).toHaveValue("")
  await expect(headers).toHaveCount(0)
  await button("Load Sample").click()
  await expect(input).toHaveValue(/^name,role,active,score/)
  await expect(headers).toBeChecked()
  await expect(trim).toBeChecked()
})

test("CSV to JSON Converter exposes validation, focus mode, and a responsive reference table", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/csv-to-json")
  const main = page.getByRole("main")
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("CSV to JSON Converter")
  const workspace = main.getByRole("region", { name: "CSV to JSON Converter workspace" })
  const source = workspace.getByRole("region", { name: "Source" })
  const result = workspace.getByRole("region", { name: "JSON Output" })
  const input = source.getByRole("textbox", { name: "CSV input" })
  const formats = result.getByRole("group", { name: "Output format" })
  await expect(formats.getByRole("button", { name: "Objects", pressed: true })).toBeVisible()
  await input.fill("id,id\n1,2")
  await expect(input).toHaveAttribute("aria-invalid", "true")
  await expect(input).toHaveAccessibleDescription(/Duplicate header "id"/)
  await formats.getByRole("button", { name: "Rows" }).press("Space")
  await expect(formats.getByRole("button", { name: "Rows", pressed: true })).toBeFocused()
  await expect(input).not.toHaveAttribute("aria-invalid", "true")
  const expand = result.getByRole("button", { name: "Expand Result to focus mode" })
  await expand.press("Enter")
  const dialog = page.getByRole("dialog", { name: "Result Focus Mode" })
  const readOnly = dialog.getByRole("textbox", { name: "Result" })
  await expect(readOnly).toHaveAttribute("readonly", "")
  await expect(readOnly).toHaveValue(JSON.stringify([["id", "id"], ["1", "2"]], null, 2))
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)
  await expect(expand).toBeFocused()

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
  const table = main.getByRole("region", { name: "CSV and JSON comparison table" })
  await expect(table.getByRole("rowheader", { name: "Structure" })).toBeVisible()
  await table.focus()
  await expect(table).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect.poll(() => table.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
  const related = main.getByRole("navigation", { name: "Related tools" })
  expect(await related.getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href"))))
    .toEqual(["/json-formatter", "/yaml-json-converter", "/xml-sitemap-generator", "/base64-encoder-decoder", "/url-encoder-decoder", "/regex-tester", "/text-diff-checker"])
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test("the converter reports export failures and retries with the same JSON", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: async (value: string) => {
        if (!document.body.hasAttribute("data-test-export-enabled")) throw new Error("Clipboard denied")
        document.body.setAttribute("data-test-clipboard", value)
      },
    })
    const createObjectURL = URL.createObjectURL
    URL.createObjectURL = (blob) => {
      if (!document.body.hasAttribute("data-test-export-enabled")) throw new Error("Download unavailable")
      return createObjectURL(blob)
    }
  })
  await page.goto("/csv-to-json")
  const result = page.getByRole("region", { name: "JSON Output" })
  const status = result.getByRole("status")
  const copy = result.getByRole("button", { name: "Copy JSON" })
  const download = result.getByRole("button", { name: "Download" })
  const expected = await result.getByRole("textbox", { name: "Result" }).inputValue()
  await copy.press("Enter")
  await expect(status).toContainText("Copy failed.")
  await download.press("Enter")
  await expect(status).toContainText("Could not start the download.")
  await page.evaluate(() => document.body.setAttribute("data-test-export-enabled", ""))
  await copy.press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-test-clipboard", expected)
  const [file] = await Promise.all([page.waitForEvent("download"), download.click()])
  expect(await downloadText(file)).toBe(expected)
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached CSV to JSON Converter can switch to Rows offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/csv-to-json")))).toBe(true)
    await context.setOffline(true)

    const response = await page.goto("/csv-to-json")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    await page.getByRole("textbox", { name: "CSV input" }).fill("id,name\n1,Ada,extra")
    await page.getByRole("button", { name: "Rows", exact: true }).press("Enter")
    await expect(page.getByRole("textbox", { name: "Result" })).toHaveValue(
      JSON.stringify([["id", "name"], ["1", "Ada", "extra"]], null, 2),
    )
  })
})
