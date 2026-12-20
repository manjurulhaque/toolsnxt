import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Download } from "@playwright/test"

test.use({ locale: "en-US" })

async function downloadText(download: Download) {
  const stream = await download.createReadStream()
  const chunks: Buffer[] = []
  for await (const chunk of stream!) chunks.push(chunk)
  return Buffer.concat(chunks).toString("utf8")
}

test("YAML JSON Converter preserves directions, indentation, sorting, and exact exports", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: async (value: string) => document.body.setAttribute("data-test-clipboard", value),
    })
  })
  const response = await page.goto("/yaml-json-converter")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("YAML to JSON Converter | Convert YAML to JSON & JSON to YAML Online")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/yaml-json-converter$/)
  const main = page.getByRole("main")
  const input = main.getByRole("textbox", { name: /^(YAML|JSON) input$/ })
  const output = main.getByRole("textbox", { name: "Result", exact: true })
  const button = (name: string) => main.getByRole("button", { name, exact: true })
  await expect(input).toHaveValue(/^project:/)
  const data = { z: { b: 2, a: 1 }, a: ["café", true] }
  await input.fill("z: {b: 2, a: 1}\na: [café, true]\n")
  await expect(output).toHaveValue(JSON.stringify(data, null, 2))
  await button("4 spaces").press("Enter")
  await expect(output).toHaveValue(JSON.stringify(data, null, 4))
  await button("Tabs").press("Enter")
  await expect(output).toHaveValue(JSON.stringify(data, null, "\t"))
  await button("Minify").press("Enter")
  await expect(output).toHaveValue(JSON.stringify(data))
  await main.getByRole("checkbox", { name: "Sort object keys" }).check()
  const sortedJson = '{"a":["café",true],"z":{"a":1,"b":2}}'
  await expect(output).toHaveValue(sortedJson)
  await button("Copy Output").press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-test-clipboard", sortedJson)
  const [jsonDownload] = await Promise.all([page.waitForEvent("download"), button("Download").click()])
  expect(jsonDownload.suggestedFilename()).toBe("converted.json")
  expect(await downloadText(jsonDownload)).toBe(sortedJson)

  await button("JSON to YAML").press("Enter")
  await expect(input).toHaveValue(sortedJson)
  const sortedYaml = "a:\n  - café\n  - true\nz:\n  a: 1\n  b: 2\n"
  await expect(output).toHaveValue(sortedYaml)
  const [yamlDownload] = await Promise.all([page.waitForEvent("download"), button("Download").click()])
  expect(yamlDownload.suggestedFilename()).toBe("converted.yaml")
  expect(await downloadText(yamlDownload)).toBe(sortedYaml)

  await input.fill("{")
  await expect(output).toHaveValue("")
  await expect(main.getByText("Check input", { exact: true })).toBeVisible()
  await button("YAML to JSON").press("Enter")
  await expect(input).toHaveValue("")
  await expect(main.getByText("Paste input to begin.", { exact: true })).toBeVisible()
  await button("Load Sample").click()
  await expect(input).toHaveValue(/^project:/)
  await expect(main.getByText(/Sample YAML loaded/)).toBeVisible()
  await button("Clear").click()
  await expect(input).toHaveValue("")
  await expect(output).toHaveValue("")
})

test("YAML JSON Converter exposes validation, keyboard focus mode, and a responsive reference table", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/yaml-json-converter")
  const main = page.getByRole("main")
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("YAML JSON Converter")
  const workspace = main.getByRole("region", { name: "YAML JSON Converter workspace" })
  const source = workspace.getByRole("region", { name: "Source" })
  const result = workspace.getByRole("region", { name: "JSON Output" })
  const input = source.getByRole("textbox", { name: "YAML input" })
  await input.fill("items: [one, two")
  await expect(input).toHaveAttribute("aria-invalid", "true")
  await expect(input).toHaveAccessibleDescription(/unexpected end/i)
  await expect(result.getByRole("status")).toContainText(/unexpected end/i)
  await input.fill("message: " + "a".repeat(160))
  await expect(input).not.toHaveAttribute("aria-invalid", "true")
  const expand = result.getByRole("button", { name: "Expand Result to focus mode" })
  await expand.press("Enter")
  const dialog = page.getByRole("dialog", { name: "Result Focus Mode" })
  await expect(dialog.getByRole("textbox", { name: "Result" })).toHaveAttribute("readonly", "")
  await expect(dialog.getByRole("textbox", { name: "Result" })).toHaveValue(/"message"/)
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
  const direction = workspace.getByRole("group", { name: "Conversion direction" })
  await expect(direction.getByRole("button", { name: "YAML to JSON", pressed: true })).toBeVisible()
  const indentation = result.getByRole("group", { name: "JSON indentation" })
  await expect(indentation.getByRole("button", { name: "2 spaces", pressed: true })).toBeVisible()
  const table = main.getByRole("region", { name: "YAML and JSON comparison table" })
  await expect(table.getByRole("rowheader", { name: "Syntax Style" })).toBeVisible()
  await table.focus()
  await expect(table).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect.poll(() => table.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
  const related = main.getByRole("navigation", { name: "Related tools" })
  expect(await related.getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href"))))
    .toEqual(["/json-formatter", "/json-to-typescript", "/csv-to-json", "/text-diff-checker", "/html-css-js-minifier", "/base64-encoder-decoder"])

  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test("the converter reports failed exports and preserves the output for retry", async ({ page }) => {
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
  await page.goto("/yaml-json-converter")
  const output = page.getByRole("region", { name: "JSON Output" })
  const status = output.getByRole("status")
  const copy = output.getByRole("button", { name: "Copy Output" })
  const download = output.getByRole("button", { name: "Download" })
  const expected = await output.getByRole("textbox", { name: "Result" }).inputValue()
  await copy.press("Enter")
  await expect(status).toContainText("Copy failed.")
  await download.press("Enter")
  await expect(status).toContainText("Could not start the download. Try again.")
  await expect(output.getByRole("textbox", { name: "Result" })).toHaveValue(expected)
  await page.evaluate(() => document.body.setAttribute("data-test-export-enabled", ""))
  await copy.press("Enter")
  await expect(status).toContainText("Converted output copied.")
  await expect(page.locator("body")).toHaveAttribute("data-test-clipboard", expected)
  const [file] = await Promise.all([page.waitForEvent("download"), download.click()])
  expect(await downloadText(file)).toBe(expected)
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached YAML JSON Converter converts in both directions offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/yaml-json-converter")))).toBe(true)
    await context.setOffline(true)

    const response = await page.goto("/yaml-json-converter")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    await page.getByRole("textbox", { name: "YAML input" }).fill("topics: [yaml, json]")
    await expect(page.getByRole("textbox", { name: "Result" })).toHaveValue(JSON.stringify({ topics: ["yaml", "json"] }, null, 2))
    await page.getByRole("button", { name: "JSON to YAML" }).press("Enter")
    await expect(page.getByRole("textbox", { name: "Result" })).toHaveValue("topics:\n  - yaml\n  - json\n")
  })
})
