import { readFile } from "node:fs/promises"
import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"
import { PDFDocument, degrees } from "pdf-lib"

async function pdfFixture(pageCount = 3) {
  const pdf = await PDFDocument.create()
  for (let index = 0; index < pageCount; index++) {
    const page = pdf.addPage([240 + index * 40, 360])
    if (index === 2) page.setRotation(degrees(90))
  }
  return Buffer.from(await pdf.save())
}

test("PDF organizer preserves page operations and the downloaded PDF", async ({ page }) => {
  await page.goto("/pdf-page-organizer")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/pdf-page-organizer$/)
  const picker = page.locator('input[type="file"][accept*="application/pdf"]')
  const cardOrder = page.getByRole("listitem").filter({ hasText: /^Page \d+Original \d+/ })
  const button = (name: string) => page.getByRole("button", { name, exact: true })

  await picker.setInputFiles({ name: "not-pdf.txt", mimeType: "text/plain", buffer: Buffer.from("text") })
  await expect(page.getByRole("alert").filter({ hasText: "Choose a PDF file." })).toBeVisible()
  await picker.setInputFiles({ name: "broken.pdf", mimeType: "application/pdf", buffer: Buffer.from("invalid") })
  await expect(page.getByRole("alert").filter({ hasText: "This PDF could not be opened." })).toBeVisible()
  await expect(button("Download PDF")).toHaveCount(0)

  const fixture = { name: "sample.pdf", mimeType: "application/pdf", buffer: await pdfFixture() }
  await picker.setInputFiles(fixture)
  await expect(page.getByRole("alert").filter({ hasText: "could not be opened" })).toHaveCount(0)
  await expect(page.getByRole("img", { name: /^Preview of original page/ })).toHaveCount(3)
  await expect(cardOrder).toHaveCount(3)
  await expect(button("Move original page 1 earlier")).toBeDisabled()
  await expect(button("Move original page 3 later")).toBeDisabled()
  await expect(button("Reset pages")).toBeDisabled()
  await cardOrder.nth(2).locator("[draggable=true]").dragTo(cardOrder.first())
  await expect(cardOrder.first()).toContainText("Original 3")
  await button("Reset pages").press("Enter")
  await button("Move original page 3 earlier").press("Enter")
  await button("Move original page 3 earlier").press("Enter")
  await expect(cardOrder.first()).toContainText("Original 3")
  await button("Rotate original page 3 clockwise").press("Enter")
  await button("Remove original page 2").press("Enter")
  await expect(cardOrder).toHaveCount(2)

  const downloadPromise = page.waitForEvent("download")
  await button("Download PDF").click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe("sample-organized.pdf")
  const exported = await PDFDocument.load(await readFile(await download.path()))
  expect(exported.getPages().map((item) => [item.getWidth(), item.getRotation().angle])).toEqual([[320, 180], [240, 0]])

  await button("Reset pages").press("Enter")
  await expect(cardOrder).toHaveCount(3)
  await expect(cardOrder.first()).toContainText("Original 1")
  await expect(button("Reset pages")).toBeDisabled()
  await button("Rotate original page 3 counterclockwise").press("Enter")
  await button("Remove original page 1").press("Enter")
  await button("Remove original page 2").press("Enter")
  await expect(button("Remove original page 3")).toBeDisabled()

  await picker.setInputFiles({ name: "replacement.pdf", mimeType: "application/pdf", buffer: await pdfFixture(1) })
  await expect(cardOrder).toHaveCount(1)
  await expect(cardOrder.first()).toContainText("Original 1")
  await expect(button("Reset pages")).toBeDisabled()
  await page.getByRole("button", { name: /^Remove (selected file|replacement\.pdf)$/ }).click()
  await expect(button("Download PDF")).toHaveCount(0)
})

test("PDF organizer preserves edits after download errors and returns focus after removal", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/pdf-page-organizer")
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("PDF Page Organizer")
  const workspace = main.getByRole("region", { name: "PDF Page Organizer workspace" })
  const related = main.getByRole("navigation", { name: "Related tools" })
  await expect(related.getByRole("link")).toHaveCount(3)
  await expect(related.getByRole("link", { name: /Combine multiple PDFs/ })).toHaveAttribute("href", "/pdf-merge")
  await expect(main.getByRole("heading", { name: "How to Organize PDF Pages" })).toBeVisible()
  await expect(main.getByRole("heading", { name: "Frequently Asked Questions" })).toBeVisible()
  const picker = workspace.getByLabel("Choose PDF", { exact: true })
  const order = workspace.getByRole("list", { name: "PDF page order", exact: true })
  const download = workspace.getByRole("button", { name: "Download PDF", exact: true })
  const valid = { name: "keyboard.pdf", mimeType: "application/pdf", buffer: await pdfFixture() }
  const chooser = page.waitForEvent("filechooser")
  await picker.press("Space")
  await (await chooser).setFiles(valid)
  await expect(order.getByRole("listitem")).toHaveCount(3)

  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
  }

  await picker.setInputFiles({ name: "broken.pdf", mimeType: "application/pdf", buffer: Buffer.from("invalid") })
  await expect(workspace.getByRole("alert")).toContainText("This PDF could not be opened.")
  await expect(order.getByRole("listitem")).toHaveCount(3)
  await picker.setInputFiles(valid)
  await expect(workspace.getByRole("alert")).toHaveCount(0)
  await workspace.getByRole("button", { name: "Remove original page 2", exact: true }).press("Enter")
  await expect(order).toBeFocused()

  await page.evaluate(() => {
    const create = URL.createObjectURL.bind(URL)
    let fail = true
    URL.createObjectURL = (object) => {
      if (object instanceof Blob && object.type === "application/pdf" && fail) {
        fail = false
        throw new Error("Simulated download failure")
      }
      return create(object)
    }
  })
  await download.press("Enter")
  await expect(workspace.getByRole("alert")).toContainText("Your page edits are still available.")
  await expect(order.getByRole("listitem")).toHaveCount(2)
  const retry = page.waitForEvent("download")
  await download.press("Enter")
  expect((await retry).suggestedFilename()).toBe("keyboard-organized.pdf")
  await expect(workspace.getByRole("alert")).toHaveCount(0)

  await page.setViewportSize({ width: 320, height: 900 })
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])

  await workspace.getByRole("button", { name: "Remove keyboard.pdf", exact: true }).press("Enter")
  await expect(picker).toBeFocused()
  await expect(order).toHaveCount(0)
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached organizer renders a preview and exports an edited PDF offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/pdf-page-organizer")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/pdf-page-organizer")
    expect(response?.fromServiceWorker()).toBe(true)
    const workspace = page.getByRole("region", { name: "PDF Page Organizer workspace" })
    await workspace.getByLabel("Choose PDF").setInputFiles({
      name: "offline.pdf", mimeType: "application/pdf", buffer: await pdfFixture(1),
    })
    await expect(workspace.getByRole("img", { name: /^Preview of original page/ })).toBeVisible()
    await workspace.getByRole("button", { name: "Rotate original page 1 clockwise" }).press("Enter")
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      workspace.getByRole("button", { name: "Download PDF", exact: true }).press("Enter"),
    ])
    expect(download.suggestedFilename()).toBe("offline-organized.pdf")
    const pdf = await PDFDocument.load(await readFile(await download.path()))
    expect(pdf.getPage(0).getRotation().angle).toBe(90)
  })
})
