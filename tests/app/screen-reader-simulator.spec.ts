import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("simulates reading order and preserves copy, playback, and reset actions", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.addInitScript(() => {
    document.addEventListener("DOMContentLoaded", () => {
      window.speechSynthesis.speak = (utterance) => {
        document.documentElement.dataset.simulatedSpeech = utterance.text
      }
      window.speechSynthesis.cancel = () => {
        delete document.documentElement.dataset.simulatedSpeech
      }
    })
  })
  await page.goto("/screen-reader-simulator")
  const main = page.getByRole("main")
  const markup = main.getByRole("textbox", { name: "HTML markup" })
  const transcript = main.getByRole("textbox", { name: "Simulated screen reader transcript" })
  await expect(transcript).toHaveValue(/Heading level 1, Quarterly Report/)

  const announcements = ["main", "Heading level 2, Settings", "text input, Email", "Button, Save changes", "Image, missing alt text"]
  const expected = announcements.map((line, index) => `${index + 1}. ${line}`).join("\n")
  await markup.fill(`
    <main>
      <h2>Settings</h2><p hidden>Hidden copy</p>
      <label for="email">Email</label><input id="email">
      <button aria-label="Save changes">Save</button><img>
    </main>
  `)
  await expect(transcript).toHaveValue(expected)
  await main.getByRole("button", { name: "Copy", exact: true }).click()
  await expect(main.getByText("Reading transcript copied.")).toBeVisible()
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  expect(copied.replace(/\r\n/g, "\n")).toBe(expected)
  await main.getByRole("button", { name: "Play", exact: true }).click()
  await expect(page.locator("html")).toHaveAttribute("data-simulated-speech", announcements.join(". "))
  await main.getByRole("button", { name: "Stop", exact: true }).click()
  await expect(page.locator("html")).not.toHaveAttribute("data-simulated-speech", /.+/)
  await expect(main.getByText("Playback stopped.")).toBeVisible()

  await main.getByRole("button", { name: "Clear", exact: true }).click()
  await expect(transcript).toHaveValue("")
  await expect(main.getByText("Simulated announcements will appear here.")).toBeVisible()
  await main.getByRole("button", { name: "Load Sample" }).click()
  await expect(transcript).toHaveValue(/Heading level 1, Quarterly Report/)
})

test("the simulator and its guide reflow with large text and support keyboard navigation", async ({ page }) => {
  const pageErrors: string[] = []
  page.on("pageerror", (error) => pageErrors.push(error.message))
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/screen-reader-simulator")
  const main = page.getByRole("main")
  const workspace = main.getByRole("region", { name: "Screen Reader Simulator workspace" })
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Screen Reader Simulator")
  await expect(main.getByRole("navigation", { name: "Related tools" }).getByRole("link")).toHaveCount(6)
  await expect(main.getByRole("heading", { name: "How to Audit Components for Accessibility" })).toBeVisible()
  await expect(workspace.getByRole("textbox", { name: "Simulated screen reader transcript" })).toHaveValue(/Quarterly Report/)

  const expand = workspace.getByRole("button", { name: "Expand HTML markup to focus mode" })
  await expand.press("Enter")
  const dialog = page.getByRole("dialog", { name: "HTML markup Focus Mode" })
  await dialog.getByRole("textbox", { name: "HTML markup" }).fill(`<h1>${"LongAccessibleName".repeat(18)}</h1>`)
  await page.keyboard.press("Escape")
  await expect(expand).toBeFocused()
  await expect(workspace.getByRole("region", { name: "Reading Order" })).toContainText("Heading level 1, LongAccessibleName")
  await expect(workspace.getByRole("status")).toHaveText("Markup updated.")
  await main.getByText("How are accessible names computed by this tool?", { exact: true }).click()

  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
  }
  await page.setViewportSize({ width: 320, height: 900 })
  const table = main.getByRole("region", { name: "Semantic HTML to speech mapping table" })
  await table.focus()
  await expect(table).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect.poll(() => table.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)

  const axe = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(axe.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
  expect(pageErrors).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached simulator generates a transcript offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/screen-reader-simulator")))).toBe(true)
    await context.setOffline(true)
    expect((await page.goto("/screen-reader-simulator"))?.fromServiceWorker()).toBe(true)
    const workspace = page.getByRole("region", { name: "Screen Reader Simulator workspace" })
    await workspace.getByRole("textbox", { name: "HTML markup" }).fill('<nav aria-label="Offline menu"><a href="/">Home</a></nav>')
    await expect(workspace.getByRole("textbox", { name: "Simulated screen reader transcript" }))
      .toHaveValue("1. nav, Offline menu\n2. Link, Home")
  })
})
