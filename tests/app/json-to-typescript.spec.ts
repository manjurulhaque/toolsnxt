import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

const example = '{"meta":{"active":true},"x-y":[1,"a"],"optional":null}'
const expected = [
  "export type ApiResponseMeta = {",
  "  readonly active: boolean;",
  "}",
  "",
  "export type ApiResponse = {",
  "  readonly meta: ApiResponseMeta;",
  '  readonly "x-y": (number | string)[];',
  "  readonly optional?: null;",
  "}",
].join("\n")

test("JSON to TypeScript preserves inference, settings, reset, and exact copying", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: async (value: string) => document.body.setAttribute("data-test-clipboard", value),
    })
  })
  const response = await page.goto("/json-to-typescript")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("JSON to TypeScript Converter | Generate TypeScript Types")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/json-to-typescript$/)
  const main = page.getByRole("main")
  const input = main.getByRole("textbox", { name: "JSON input", exact: true })
  const output = main.getByRole("textbox", { name: "Generated TypeScript", exact: true })
  const root = main.getByRole("textbox", { name: "Root type name" })
  const declaration = main.getByRole("combobox", { name: "Declaration" })
  const readonly = main.getByRole("checkbox", { name: "Use readonly properties" })
  await expect(output).toHaveValue(/export interface Root \{/)
  await input.fill(example)
  await root.fill("123-api response")
  await declaration.selectOption("type")
  await readonly.check()
  await expect(output).toHaveValue(expected)
  await expect(main.getByText("2 types", { exact: true })).toBeVisible()
  await main.getByRole("button", { name: "Copy Types" }).press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-test-clipboard", expected)

  await input.fill("{")
  await expect(output).toHaveValue("")
  await expect(main.getByText("Invalid JSON", { exact: true })).toBeVisible()
  await main.getByRole("button", { name: "Clear" }).click()
  await expect(input).toHaveValue("")
  await expect(root).toHaveValue("123-api response")
  await expect(declaration).toHaveValue("type")
  await expect(readonly).toBeChecked()
  await main.getByRole("button", { name: "Load Sample" }).click()
  await expect(root).toHaveValue("Root")
  await expect(declaration).toHaveValue("interface")
  await expect(readonly).not.toBeChecked()
  await expect(output).toHaveValue(/export interface Root \{/)
})

test("the converter exposes input errors, restores editor focus, and reflows with large text", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/json-to-typescript")
  const main = page.getByRole("main")
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("JSON to TypeScript Converter")
  const workspace = main.getByRole("region", { name: "JSON to TypeScript Converter workspace" })
  const source = workspace.getByRole("region", { name: "Source" })
  const result = workspace.getByRole("region", { name: "TypeScript Output" })
  const input = source.getByRole("textbox", { name: "JSON input" })
  await input.fill("{")
  await expect(input).toHaveAttribute("aria-invalid", "true")
  const error = await result.getByRole("status").innerText()
  expect(error).toMatch(/JSON|property name/i)
  await expect(input).toHaveAccessibleDescription(error)

  const longKey = "field".repeat(60)
  await input.fill(JSON.stringify({ [longKey]: 1 }))
  await expect(input).not.toHaveAttribute("aria-invalid", "true")
  const expand = result.getByRole("button", { name: "Expand Generated TypeScript to focus mode" })
  await expand.press("Enter")
  const dialog = page.getByRole("dialog", { name: "Generated TypeScript Focus Mode" })
  const editor = dialog.getByRole("textbox", { name: "Generated TypeScript" })
  await expect(editor).toHaveAttribute("readonly", "")
  await expect(editor).toHaveValue(new RegExp(longKey + ": number;"))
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
  const comparison = main.getByRole("region", { name: "JSON and TypeScript comparison table" })
  await expect(comparison.getByRole("rowheader", { name: "Purpose" })).toBeVisible()
  await comparison.focus()
  await page.keyboard.press("ArrowRight")
  await expect.poll(() => comparison.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
  const checks = await new AxeBuilder({ page }).include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test("clipboard denial leaves the generated declarations available for retry", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: async (value: string) => {
        if (!document.body.hasAttribute("data-test-copy-enabled")) throw new Error("Clipboard denied")
        document.body.setAttribute("data-test-clipboard", value)
      },
    })
  })
  await page.goto("/json-to-typescript")
  const result = page.getByRole("region", { name: "TypeScript Output" })
  const copy = result.getByRole("button", { name: "Copy Types" })
  const original = await result.getByRole("textbox", { name: "Generated TypeScript" }).inputValue()
  await copy.press("Enter")
  await expect(result.getByRole("status")).toContainText("Copy failed.")
  await page.evaluate(() => document.body.setAttribute("data-test-copy-enabled", ""))
  await copy.press("Enter")
  await expect(result.getByRole("status")).toContainText("TypeScript copied.")
  await expect(page.locator("body")).toHaveAttribute("data-test-clipboard", original)
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached converter generates TypeScript offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/json-to-typescript")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/json-to-typescript")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    await page.getByRole("textbox", { name: "JSON input", exact: true }).fill('{"count":1}')
    await expect(page.getByRole("textbox", { name: "Generated TypeScript", exact: true })).toHaveValue(
      "export interface Root {\n  count: number;\n}",
    )
  })
})
