import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("JSON Formatter preserves indentation, recursive sorting, validation, counts, and copy", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (text: string) => { document.body.dataset.copiedText = text } },
    })
  })
  await page.goto("/json-formatter")
  const input = page.getByRole("textbox", { name: "JSON input", exact: true })
  const output = page.getByRole("textbox", { name: "Result", exact: true })
  const status = page.locator("main").getByRole("status")
  const format = (name: string) => page.getByRole("button", { name, exact: true })
  const sort = page.getByRole("checkbox", { name: "Sort object keys" })
  const sample = await input.inputValue()
  const value = { z: { b: 2, a: 1 }, a: [{ y: 3, b: 4 }, false], n: null }
  const sorted = { a: [{ b: 4, y: 3 }, false], n: null, z: { a: 1, b: 2 } }
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/json-formatter$/)
  await expect(output).toHaveAttribute("readonly", "")
  await expect(output).toHaveValue(JSON.stringify(JSON.parse(sample), null, 2))

  await input.fill(JSON.stringify(value))
  await expect(output).toHaveValue(JSON.stringify(value, null, 2))
  for (const [label, indentation] of [["4 spaces", 4], ["Tabs", "\t"], ["Minify", 0]] as const) {
    await format(label).press("Enter")
    await expect(output).toHaveValue(JSON.stringify(value, null, indentation))
  }
  await sort.press("Space")
  await expect(sort).toBeChecked()
  await expect(output).toHaveValue(JSON.stringify(sorted))
  for (const [label, count] of [["Objects", 3], ["Arrays", 1], ["Keys", 7]]) {
    await expect(page.locator("div").filter({ hasText: new RegExp(`^${label}\\s*${count}$`) }).first()).toBeVisible()
  }
  await format("Copy JSON").press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-copied-text", JSON.stringify(sorted))
  await expect(status).toContainText("Formatted JSON copied.")

  await input.fill('{"broken":}')
  await expect(page.getByText("Invalid JSON", { exact: true })).toBeVisible()
  await expect(output).toHaveValue("")
  await expect(status).not.toContainText("Paste JSON to begin.")
  await expect(status).not.toBeEmpty()
  await input.fill("null")
  await expect(output).toHaveValue("null")
  await expect(page.getByText("Valid JSON", { exact: true })).toBeVisible()
  await format("Clear").press("Enter")
  await expect(input).toHaveValue("")
  await expect(output).toHaveValue("")
  await expect(status).toHaveText("Paste JSON to begin.")
  await format("Load Sample").press("Enter")
  await expect(input).toHaveValue(sample)
  await expect(output).toHaveValue(/^\{"local":true,"project":/)
  expect(JSON.parse(await output.inputValue())).toEqual(JSON.parse(sample))
  await expect(sort).toBeChecked()
  await page.reload()
  await expect(output).toHaveValue(JSON.stringify(JSON.parse(sample), null, 2))
  await expect(sort).not.toBeChecked()
})

test("JSON focus mode edits live source and exposes a read-only result", async ({ page }) => {
  await page.goto("/json-formatter")
  await page.getByRole("button", { name: /^Expand (textarea|JSON input) to focus mode$/i }).first().press("Enter")
  const sourceDialog = page.getByRole("dialog", { name: "JSON input Focus Mode", exact: true })
  await sourceDialog.getByRole("textbox").fill('{"focus":true}')
  await page.keyboard.press("Escape")
  await expect(sourceDialog).toHaveCount(0)
  await expect(page.getByRole("textbox", { name: "JSON input", exact: true })).toHaveValue('{"focus":true}')
  await page.getByRole("button", { name: /^Expand (textarea|Result) to focus mode$/i }).last().press("Enter")
  const resultDialog = page.getByRole("dialog", { name: "Result Focus Mode", exact: true })
  await expect(resultDialog.getByRole("textbox")).toHaveValue('{\n  "focus": true\n}')
  await expect(resultDialog.getByRole("textbox")).toHaveAttribute("readonly", "")
  await resultDialog.getByRole("button", { name: "Exit focus mode", exact: true }).press("Enter")
  await expect(resultDialog).toHaveCount(0)
})

test("code editor identifies parse errors, restores modal focus, and retries failed copy", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("webtools_text_size", "xlarge")
    let calls = 0
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          if (++calls === 1) throw new Error("Permission denied")
          document.body.dataset.copiedText = text
        },
      },
    })
  })
  await page.goto("/json-formatter")
  const main = page.getByRole("main")
  const workspace = main.getByRole("region", { name: "JSON Formatter workspace" })
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("JSON Formatter")
  await expect(workspace).toHaveAttribute("id", "json-workspace")
  await expect(main.getByRole("heading", { name: "How to Use the JSON Formatter" })).toBeVisible()
  await expect(main.getByRole("navigation", { name: "Related tools" }).getByRole("link")).toHaveText([
    "JSON to TypeScript Converter", "CSV to JSON Converter", "YAML JSON Converter", "JWT Decoder",
    "Base64 Encoder / Decoder", "Regex Tester", "HTML, CSS & JavaScript Minifier",
  ])
  const source = workspace.getByRole("region", { name: "Source", exact: true })
  const result = workspace.getByRole("region", { name: "Formatted Output", exact: true })
  const input = source.getByRole("textbox", { name: "JSON input", exact: true })
  const output = result.getByRole("textbox", { name: "Result", exact: true })
  const status = result.getByRole("status")
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    const sourceBox = await source.boundingBox()
    const resultBox = await result.boundingBox()
    if (width < 1024) {
      expect(sourceBox!.y + sourceBox!.height).toBeLessThanOrEqual(resultBox!.y)
    } else {
      expect(sourceBox!.x + sourceBox!.width).toBeLessThanOrEqual(resultBox!.x)
    }
  }

  await input.fill('{"bad":}')
  await expect(input).toHaveAttribute("aria-invalid", "true")
  await expect(input).toHaveAccessibleDescription((await status.textContent())!.trim())
  await input.fill("")
  await expect(input).not.toHaveAttribute("aria-invalid", "true")
  await expect(status).toHaveText("Paste JSON to begin.")
  const opener = source.getByRole("button", { name: "Expand JSON input to focus mode" })
  await opener.press("Enter")
  const dialog = workspace.getByRole("dialog", { name: "JSON input Focus Mode" })
  const editor = dialog.getByRole("textbox", { name: "JSON input" })
  await expect(editor).toBeFocused()
  await editor.fill('{"valid":true}')
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)
  await expect(opener).toBeFocused()
  await expect(output).toHaveValue('{\n  "valid": true\n}')
  await expect(result.getByRole("button", { name: "2 spaces" })).toHaveAttribute("aria-pressed", "true")
  const copy = result.getByRole("button", { name: "Copy JSON" })
  await copy.press("Enter")
  await expect(status).toContainText("Copy failed. Select the result and copy it manually.")
  await expect(copy).toBeFocused()
  await copy.press("Enter")
  await expect(status).toContainText("Formatted JSON copied.")
  await expect(page.locator("body")).toHaveAttribute("data-copied-text", '{\n  "valid": true\n}')

  await page.setViewportSize({ width: 320, height: 900 })
  const guideTable = main.getByRole("region", { name: "JSON formatting mode comparison" })
  await expect(guideTable.getByRole("rowheader")).toHaveText(["2 spaces", "4 spaces", "Tabs", "Minify"])
  await guideTable.press("ArrowRight")
  await expect(guideTable).toBeFocused()
  await expect.poll(() => guideTable.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)

  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached JSON Formatter sorts and minifies edited input offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/json-formatter")))).toBe(true)
    await context.setOffline(true)
    expect((await page.goto("/json-formatter"))?.fromServiceWorker()).toBe(true)
    const workspace = page.getByRole("region", { name: "JSON Formatter workspace" })
    await workspace.getByRole("textbox", { name: "JSON input", exact: true }).fill('{"z":1,"a":{"b":2,"a":3}}')
    await workspace.getByRole("checkbox", { name: "Sort object keys" }).check()
    await workspace.getByRole("button", { name: "Minify", exact: true }).press("Enter")
    await expect(workspace.getByRole("textbox", { name: "Result", exact: true })).toHaveValue('{"a":{"a":3,"b":2},"z":1}')
  })
})
