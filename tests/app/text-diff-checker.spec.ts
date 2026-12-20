import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("Text Diff Checker preserves comparison settings, line counts, and copied text", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (text: string) => { document.body.dataset.copiedText = text } },
    })
  })
  await page.goto("/text-diff-checker")
  const original = page.getByRole("textbox", { name: "Original text", exact: true })
  const changed = page.getByRole("textbox", { name: "Changed text", exact: true })
  const ignoreWhitespace = page.getByRole("checkbox", { name: "Ignore whitespace" })
  const ignoreCase = page.getByRole("checkbox", { name: "Ignore case" })
  const copy = page.getByRole("button", { name: "Copy Diff", exact: true })
  const sample = [await original.inputValue(), await changed.inputValue()]
  const summary = (label: string, value: string) =>
    page.locator("div").filter({ hasText: new RegExp(`^${label}\\s*${value}$`) }).first()
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/text-diff-checker$/)
  await expect(ignoreCase).not.toBeChecked()
  await expect(ignoreWhitespace).not.toBeChecked()
  await original.fill("One\nsame\nremove")
  await changed.fill("one\nsame")
  await expect(summary("Changed", "1")).toBeVisible()
  await expect(summary("Removed", "1")).toBeVisible()
  await expect(page.getByText("1 unchanged", { exact: true })).toBeVisible()
  await copy.press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-copied-text", "- One\n+ one\n- remove")
  await expect(page.getByText("Diff copied.", { exact: true })).toBeVisible()

  await ignoreCase.press("Space")
  await expect(summary("Changed", "0")).toBeVisible()
  await expect(page.getByText("2 unchanged", { exact: true })).toBeVisible()
  await original.fill(" A\tB ")
  await changed.fill("a b\nextra")
  await expect(summary("Added", "1")).toBeVisible()
  await expect(summary("Changed", "1")).toBeVisible()
  await ignoreWhitespace.press("Space")
  await expect(summary("Changed", "0")).toBeVisible()
  await copy.press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-copied-text", "+ extra")
  await page.getByRole("button", { name: "Clear", exact: true }).press("Enter")
  await expect(original).toHaveValue("")
  await expect(changed).toHaveValue("")
  await expect(ignoreCase).toBeChecked()
  await expect(ignoreWhitespace).toBeChecked()
  await expect(page.getByText("Diff output will appear here.", { exact: true })).toBeVisible()
  await copy.press("Enter")
  await expect(page.getByText("Add text before copying a diff.", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "Load Sample", exact: true }).press("Enter")
  await expect(original).toHaveValue(sample[0])
  await expect(changed).toHaveValue(sample[1])
  await expect(ignoreCase).not.toBeChecked()
  await expect(ignoreWhitespace).not.toBeChecked()
})

test("comparison exposes table semantics, wraps long lines, and reports a failed copy", async ({ page }) => {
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
  await page.goto("/text-diff-checker")
  const main = page.getByRole("main")
  const workspace = main.getByRole("region", { name: "Text Diff Checker workspace" })
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Text Diff Checker")
  await expect(workspace).toHaveAttribute("id", "text-diff-workspace")
  await expect(main.getByRole("heading", { name: "How to Compare Texts Effectively" })).toBeVisible()
  const related = main.getByRole("navigation", { name: "Related tools" })
  await expect(related.getByRole("link")).toHaveText([
    "Word & Character Counter", "Case Converter", "JSON Formatter",
    "YAML to JSON Converter", "HTML to Markdown", "Regex Tester",
  ])
  const originalPanel = workspace.getByRole("region", { name: "Original", exact: true })
  const changedPanel = workspace.getByRole("region", { name: "Changed", exact: true })
  const output = workspace.getByRole("region", { name: "Diff Output", exact: true })
  const original = originalPanel.getByRole("textbox", { name: "Original text" })
  const changed = changedPanel.getByRole("textbox", { name: "Changed text" })
  const first = "a".repeat(500)
  const second = "b".repeat(500)
  await original.fill(first + "\nsame")
  await changed.fill(second + "\nsame\nextra")
  const table = output.getByRole("table", { name: "Line-by-line comparison" })
  await expect(table.getByRole("columnheader")).toHaveText(["Line", "Original", "Changed"])
  await expect(table.getByRole("rowheader")).toHaveText([/^1\s*Changed$/, /^2\s*Unchanged$/, /^3\s*Added$/])
  await expect(table.getByRole("cell", { name: first, exact: true })).toBeVisible()
  await expect(table.getByRole("cell", { name: second, exact: true })).toBeVisible()

  const rows = output.getByRole("region", { name: "Diff rows" })
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    expect(await rows.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    const originalBox = await originalPanel.boundingBox()
    const changedBox = await changedPanel.boundingBox()
    if (width < 1024) {
      expect(originalBox!.y + originalBox!.height).toBeLessThanOrEqual(changedBox!.y)
    } else {
      expect(originalBox!.x + originalBox!.width).toBeLessThanOrEqual(changedBox!.x)
    }
  }
  const copy = output.getByRole("button", { name: "Copy Diff" })
  await copy.press("Enter")
  await expect(output.getByRole("status")).toHaveText("Copy failed. Select the diff and copy it manually.")
  await expect(copy).toBeFocused()
  await copy.press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-copied-text", `- ${first}\n+ ${second}\n+ extra`)
  await expect(output.getByRole("status")).toHaveText("Diff copied.")

  await page.setViewportSize({ width: 320, height: 900 })
  await rows.press("End")
  await expect(rows).toBeFocused()
  await expect.poll(() => rows.evaluate((element) => element.scrollTop)).toBeGreaterThan(0)
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test("both comparison editors preserve changes made in focus mode", async ({ page }) => {
  await page.goto("/text-diff-checker")
  for (const [label, position] of [["Original text", 0], ["Changed text", 1]] as const) {
    const expand = page.getByRole("button", { name: new RegExp(`^Expand (textarea|${label}) to focus mode$`, "i") })
    await expand.nth(await expand.count() === 1 ? 0 : position).press("Enter")
    const dialog = page.getByRole("dialog", { name: `${label} Focus Mode`, exact: true })
    await dialog.getByRole("textbox").fill(label + " from focus mode")
    await page.keyboard.press("Escape")
    await expect(dialog).toHaveCount(0)
    await expect(page.getByRole("textbox", { name: label, exact: true })).toHaveValue(label + " from focus mode")
  }
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached Text Diff Checker compares edits offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/text-diff-checker")))).toBe(true)
    await context.setOffline(true)
    expect((await page.goto("/text-diff-checker"))?.fromServiceWorker()).toBe(true)
    const workspace = page.getByRole("region", { name: "Text Diff Checker workspace" })
    await workspace.getByRole("textbox", { name: "Original text", exact: true }).fill("Before\nsame")
    await workspace.getByRole("textbox", { name: "Changed text", exact: true }).fill("After\nsame\nAdded offline")
    const table = workspace.getByRole("table", { name: "Line-by-line comparison" })
    await expect(table.getByRole("rowheader")).toHaveText([/^1\s*Changed$/, /^2\s*Unchanged$/, /^3\s*Added$/])
    await expect(table.getByRole("cell", { name: "Added offline", exact: true })).toBeVisible()
  })
})
