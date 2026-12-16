import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("case converter preserves live transforms, counts, sample, clear, and copy", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (text: string) => { document.body.dataset.copiedText = text } },
    })
  })
  await page.goto("/case-converter")
  const input = page.getByRole("textbox", { name: "Input text", exact: true })
  const output = page.getByRole("textbox", { name: "Converted text", exact: true })
  const mode = (name: string) => page.getByRole("button", { name, exact: true })
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/case-converter$/)
  await expect(input).toHaveValue("Make every word land in the right shape.")
  await expect(output).toHaveValue("Make Every Word Land In The Right Shape")
  await expect(output).toHaveAttribute("readonly", "")

  await input.fill("helloWorld foo BAR")
  for (const [name, expected] of [
    ["Sentence", "Helloworld foo bar"],
    ["lowercase", "helloworld foo bar"],
    ["UPPERCASE", "HELLOWORLD FOO BAR"],
    ["Title Case", "Hello World Foo Bar"],
    ["camelCase", "helloWorldFooBar"],
    ["PascalCase", "HelloWorldFooBar"],
    ["snake_case", "hello_world_foo_bar"],
    ["kebab-case", "hello-world-foo-bar"],
    ["CONSTANT_CASE", "HELLO_WORLD_FOO_BAR"],
  ]) {
    await mode(name).press("Enter")
    await expect(output).toHaveValue(expected)
  }

  await input.fill("Café Æon Straße")
  await mode("UPPERCASE").press("Enter")
  await expect(output).toHaveValue("CAFÉ ÆON STRASSE")
  await mode("Title Case").press("Enter")
  await expect(output).toHaveValue("Caf On Stra E")
  await input.fill("hello. woRLD!\nnext? yes")
  await mode("Sentence").press("Enter")
  await expect(output).toHaveValue("Hello. World!\nNext? Yes")
  for (const [label, value] of [["Characters", "23"], ["Words", "5"], ["Lines", "2"]]) {
    await expect(page.locator("div").filter({ hasText: new RegExp(`^${label}\\s*${value}$`) }).first()).toBeVisible()
  }

  await mode("Copy Result").press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-copied-text", "Hello. World!\nNext? Yes")
  await expect(page.locator("main").getByRole("status")).toContainText("Converted text copied.")
  await mode("Clear").press("Enter")
  await expect(input).toHaveValue("")
  await expect(output).toHaveValue("")
  await mode("Copy Result").press("Enter")
  await expect(page.locator("main").getByRole("status")).toContainText("Add text before copying.")
  await mode("Load Sample").press("Enter")
  await expect(input).toHaveValue("Make every word land in the right shape.")
  await expect(output).toHaveValue("Make every word land in the right shape.")
  await page.reload()
  await expect(output).toHaveValue("Make Every Word Land In The Right Shape")
})

test("focus mode edits the source and lets users inspect the read-only result", async ({ page }) => {
  await page.goto("/case-converter")
  await page.getByRole("button", { name: /^Expand (textarea|input text) to focus mode$/i }).first().press("Enter")
  const sourceDialog = page.getByRole("dialog", { name: "Input text Focus Mode", exact: true })
  await expect(sourceDialog).toBeVisible()
  await sourceDialog.getByRole("textbox").fill("focus mode example")
  await page.keyboard.press("Escape")
  await expect(sourceDialog).toHaveCount(0)
  await expect(page.getByRole("textbox", { name: "Input text", exact: true })).toHaveValue("focus mode example")
  await page.getByRole("button", { name: /^Expand (textarea|converted text) to focus mode$/i }).last().press("Enter")
  const resultDialog = page.getByRole("dialog", { name: "Converted text Focus Mode", exact: true })
  await expect(resultDialog.getByRole("textbox")).toHaveValue("Focus Mode Example")
  await expect(resultDialog.getByRole("textbox")).toHaveAttribute("readonly", "")
  await resultDialog.getByRole("button", { name: "Exit focus mode", exact: true }).press("Enter")
  await expect(resultDialog).toHaveCount(0)
})

test("text workspace reflows, contains modal focus, and reports clipboard failures before retry", async ({ page }) => {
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
  await page.goto("/case-converter")
  const main = page.getByRole("main")
  const workspace = main.getByRole("region", { name: "Case Converter workspace" })
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Case Converter")
  await expect(workspace).toHaveAttribute("id", "case-workspace")
  await expect(main.getByRole("heading", { name: "How to Use Case Converter" })).toBeVisible()
  const related = main.getByRole("navigation", { name: "Related tools" })
  await expect(related.getByRole("link")).toHaveText([
    "Word & Character Counter", "Text Diff Checker", "Lorem Ipsum Generator", "Markdown Previewer",
    "HTML to Markdown", "JSON Formatter", "Base64 Encoder / Decoder", "URL Encoder / Decoder",
  ])
  const source = workspace.getByRole("region", { name: "Source", exact: true })
  const result = workspace.getByRole("region", { name: "Output", exact: true })
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    const sourceBox = await source.boundingBox()
    const resultBox = await result.boundingBox()
    expect(sourceBox).not.toBeNull()
    expect(resultBox).not.toBeNull()
    if (width < 1024) {
      expect(sourceBox!.y + sourceBox!.height).toBeLessThanOrEqual(resultBox!.y)
    } else {
      expect(sourceBox!.x + sourceBox!.width).toBeLessThanOrEqual(resultBox!.x)
    }
  }

  const expand = source.getByRole("button", { name: "Expand Input text to focus mode" })
  await expand.press("Enter")
  const dialog = workspace.getByRole("dialog", { name: "Input text Focus Mode" })
  await expect(dialog.getByRole("textbox", { name: "Input text" })).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(dialog.getByRole("button", { name: "Exit focus mode" })).toBeFocused()
  await page.keyboard.press("Shift+Tab")
  await expect(dialog.getByRole("textbox", { name: "Input text" })).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)
  await expect(expand).toBeFocused()
  await page.emulateMedia({ forcedColors: "active" })
  expect(await expand.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe("solid")
  await page.emulateMedia({ forcedColors: "none" })

  await expect(result.getByRole("button", { name: "Title Case" })).toHaveAttribute("aria-pressed", "true")
  await result.getByRole("button", { name: "Copy Result" }).press("Enter")
  await expect(result.getByRole("status")).toHaveText("Copy failed. Select the result and copy it manually.")
  await expect(result.getByRole("textbox", { name: "Converted text" })).toHaveValue("Make Every Word Land In The Right Shape")
  await result.getByRole("button", { name: "Copy Result" }).press("Enter")
  await expect(result.getByRole("status")).toHaveText("Converted text copied.")
  await expect(page.locator("body")).toHaveAttribute("data-copied-text", "Make Every Word Land In The Right Shape")

  await page.setViewportSize({ width: 320, height: 900 })
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached Case Converter transforms edited text offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/case-converter")))).toBe(true)
    await context.setOffline(true)
    expect((await page.goto("/case-converter"))?.fromServiceWorker()).toBe(true)
    const workspace = page.getByRole("region", { name: "Case Converter workspace" })
    await workspace.getByRole("textbox", { name: "Input text", exact: true }).fill("offlineExample works")
    await workspace.getByRole("button", { name: "kebab-case", exact: true }).press("Enter")
    await expect(workspace.getByRole("textbox", { name: "Converted text", exact: true })).toHaveValue("offline-example-works")
  })
})
