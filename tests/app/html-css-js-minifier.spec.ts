import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Download } from "@playwright/test"

async function downloadText(download: Download) {
  const stream = await download.createReadStream()
  if (!stream) throw new Error("Download stream unavailable")
  const chunks: Buffer[] = []
  for await (const chunk of stream) chunks.push(chunk)
  return Buffer.concat(chunks).toString("utf8")
}

test("HTML CSS JS Minifier preserves compression, shortcuts, samples, and exact downloads", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: async (value: string) => document.body.setAttribute("data-test-clipboard", value),
    })
  })
  const response = await page.goto("/html-css-js-minifier")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("HTML CSS JavaScript Minifier | Minify Code Online")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/html-css-js-minifier$/)
  const main = page.getByRole("main")
  const input = main.getByRole("textbox", { name: /^(HTML|CSS|JavaScript) input$/ })
  const output = main.getByRole("textbox", { name: "Result", exact: true })
  const button = (name: string) => main.getByRole("button", { name, exact: true })
  await expect(input).toHaveValue(/^<main/)
  await expect(output).toHaveValue("")

  for (const [mode, source, minified, extension] of [
    ["HTML", "<!-- note --><p>  Café  test  </p>", "<p>Café test</p>", "html"],
    ["CSS", ".card { color: #ffffff; padding: 0px; }", ".card{color:#fff;padding:0}", "css"],
    ["JS", "function square(value) { return value * value; }", "function square(n){return n*n}", "js"],
  ]) {
    await button(mode).click()
    await expect(output).toHaveValue("")
    await input.fill(source)
    await input.press("Control+Enter")
    await expect(output).toHaveValue(minified)
    await expect(main.getByText(/Minified .* with .+% estimated savings/)).toBeVisible()
    const [file] = await Promise.all([page.waitForEvent("download"), button("Download").click()])
    expect(file.suggestedFilename()).toBe("minified." + extension)
    expect(await downloadText(file)).toBe(minified)
  }

  await button("Copy Output").press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-test-clipboard", "function square(n){return n*n}")
  await input.fill("const = ;")
  await button("Minify").click()
  await expect(output).toHaveValue("")
  await expect(main.getByText("Check input", { exact: true })).toBeVisible()
  await button("Load Sample").click()
  await expect(input).toHaveValue(/^function greetUser/)
  await button("Clear").click()
  await expect(input).toHaveValue("")
  await expect(output).toHaveValue("")
  await button("Minify").click()
  await expect(main.getByText("Paste code before minifying.", { exact: true })).toBeVisible()
})

test("the minifier exposes keyboard execution, source errors, and responsive controls", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/html-css-js-minifier")
  const main = page.getByRole("main")
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("HTML CSS JS Minifier")
  const workspace = main.getByRole("region", { name: "HTML CSS JS Minifier workspace" })
  const source = workspace.getByRole("region", { name: "Source" })
  const result = workspace.getByRole("region", { name: "Minified Output" })
  const output = result.getByRole("textbox", { name: "Result" })
  await expect(workspace.getByRole("button", { name: "HTML", pressed: true })).toBeVisible()
  const js = workspace.getByRole("button", { name: "JS", exact: true })
  await js.press("Space")
  await expect(js).toHaveAttribute("aria-pressed", "true")

  const input = source.getByRole("textbox", { name: "JavaScript input" })
  await input.fill("const = ;")
  await input.press("Control+Enter")
  await expect(input).toHaveAttribute("aria-invalid", "true")
  await expect(input).toHaveAccessibleDescription("Name expected")
  const expand = source.getByRole("button", { name: "Expand JavaScript input to focus mode" })
  await expand.press("Enter")
  const dialog = page.getByRole("dialog", { name: "JavaScript input Focus Mode" })
  const focusedInput = dialog.getByRole("textbox", { name: "JavaScript input" })
  await focusedInput.fill("const title = 'Build';")
  await dialog.getByRole("button", { name: "Run (Ctrl+Enter)" }).click()
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)
  await expect(expand).toBeFocused()
  await expect(input).not.toHaveAttribute("aria-invalid", "true")
  await expect(output).toHaveValue('const title="Build";')
  await expect(output).toHaveAttribute("readonly", "")
  await input.fill("const title = 'Another build';")
  await expect(output).toHaveValue("")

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
  const related = main.getByRole("navigation", { name: "Related tools" })
  expect(await related.getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href"))))
    .toEqual(["/json-formatter", "/html-to-markdown", "/markdown-previewer", "/base64-encoder-decoder", "/url-encoder-decoder", "/regex-tester", "/svg-optimizer", "/text-diff-checker"])
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test("a delayed HTML run cannot overwrite a newer CSS result", async ({ page }) => {
  await page.goto("/html-css-js-minifier")
  const scripts = /\/_next\/static\/chunks\/[^/]+\.js$/
  let releaseScripts = () => {}
  const blocked = new Promise<void>((resolve) => { releaseScripts = resolve })
  await page.route(scripts, async (route) => {
    await blocked
    await route.continue()
  })

  const main = page.getByRole("main")
  const output = main.getByRole("textbox", { name: "Result" })
  const minify = main.getByRole("button", { name: "Minify", exact: true })
  try {
    await Promise.all([page.waitForRequest(scripts), minify.click()])
    await expect(main.getByRole("button", { name: "Minifying..." })).toBeDisabled()
    await main.getByRole("button", { name: "CSS", exact: true }).click()
    await main.getByRole("textbox", { name: "CSS input" }).fill("p { margin: 0px; }")
    await minify.click()
    await expect(output).toHaveValue("p{margin:0}")
  } finally {
    releaseScripts()
  }
  await page.waitForLoadState("networkidle")
  await expect(output).toHaveValue("p{margin:0}")
})

test("the minifier reports export failures and retries with the same bytes", async ({ page }) => {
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
  await page.goto("/html-css-js-minifier")
  const main = page.getByRole("main")
  await main.getByRole("button", { name: "CSS", exact: true }).click()
  await main.getByRole("textbox", { name: "CSS input" }).fill("p { margin: 0px; }")
  const result = main.getByRole("region", { name: "Minified Output" })
  const status = result.getByRole("status")
  const copy = result.getByRole("button", { name: "Copy Output" })
  const download = result.getByRole("button", { name: "Download" })
  await result.getByRole("button", { name: "Minify", exact: true }).click()
  await expect(result.getByRole("textbox", { name: "Result" })).toHaveValue("p{margin:0}")
  await copy.press("Enter")
  await expect(status).toContainText("Copy failed.")
  await download.press("Enter")
  await expect(status).toContainText("Could not start the download.")
  await page.evaluate(() => document.body.setAttribute("data-test-export-enabled", ""))
  await copy.press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-test-clipboard", "p{margin:0}")
  const [file] = await Promise.all([page.waitForEvent("download"), download.click()])
  expect(await downloadText(file)).toBe("p{margin:0}")
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached minifier loads its HTML engine offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/html-css-js-minifier")))).toBe(true)
    await context.setOffline(true)

    const response = await page.goto("/html-css-js-minifier")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    const input = page.getByRole("textbox", { name: "HTML input" })
    await input.fill("<p>  Hello  </p>")
    await input.press("Control+Enter")
    await expect(page.getByRole("textbox", { name: "Result" })).toHaveValue("<p>Hello</p>")
  })
})
