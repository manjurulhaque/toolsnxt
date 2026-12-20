import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test.use({ locale: "en-US", timezoneId: "Asia/Kolkata" })

const now = new Date("2026-12-10T12:30:00Z")
const seconds = now.getTime() / 1000
const header = { alg: "HS256", typ: "JWT" }
const payload = { iss: "example.test", sub: "café", aud: ["app", "docs"], iat: seconds - 60, exp: seconds + 60 }
const segment = (value: unknown) => Buffer.from(JSON.stringify(value), "utf8").toString("base64url")
const sample = (claims: unknown, signature = "sample") => [segment(header), segment(claims), signature].join(".")

test("JWT Decoder preserves decoded JSON, timing states, clipboard content, and invalid input", async ({ page }) => {
  await page.clock.setFixedTime(now)
  await page.addInitScript(() => {
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: async (text: string) => document.body.setAttribute("data-test-clipboard", text),
    })
  })
  const response = await page.goto("/jwt-decoder")
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle("JWT Decoder | Decode JSON Web Tokens Online")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/jwt-decoder$/)
  const main = page.getByRole("main")
  const input = main.getByRole("textbox", { name: "Token", exact: true })
  const decodedHeader = main.getByLabel("Decoded JWT header", { exact: true })
  const decodedPayload = main.getByLabel("Decoded JWT payload", { exact: true })
  const json = (locator: typeof decodedHeader) => locator.evaluate((element) =>
    element instanceof HTMLTextAreaElement ? element.value : element.textContent?.trim())
  await expect(input).toHaveValue(/^eyJ/)
  await input.fill(" " + sample(payload) + " ")
  await expect.poll(() => json(decodedHeader)).toBe(JSON.stringify(header, null, 2))
  await expect.poll(() => json(decodedPayload)).toBe(JSON.stringify(payload, null, 2))
  await expect(main.getByText("app, docs", { exact: true })).toBeVisible()
  await expect(main.getByText("Not expired", { exact: true })).toBeVisible()
  await main.getByRole("button", { name: /^Copy/ }).nth(1).press("Enter")
  await expect(page.locator("body")).toHaveAttribute("data-test-clipboard", JSON.stringify(payload, null, 2))

  await input.fill(sample({ ...payload, exp: seconds - 1 }))
  await expect(main.getByText("Expired", { exact: true })).toBeVisible()
  await input.fill(sample({ nbf: seconds + 1 }))
  await expect(main.getByText("Not active", { exact: true })).toBeVisible()
  await input.fill(sample({ iss: "example.test" }, ""))
  await expect(main.getByText("No expiry", { exact: true })).toBeVisible()
  await expect.poll(() => json(decodedPayload)).toBe(JSON.stringify({ iss: "example.test" }, null, 2))
  await input.fill("one.two")
  await expect(main.getByText("A JWT should contain three dot-separated parts.")).toBeVisible()
  await input.fill("!.!.sample")
  expect(await json(decodedHeader)).not.toContain("HS256")
  await main.getByRole("button", { name: "Clear" }).click()
  await expect(input).toHaveValue("")
  await main.getByRole("button", { name: "Load Sample" }).click()
  await expect(input).toHaveValue(/^eyJ/)
})

test("JWT Decoder exposes source errors, keeps large claims readable, and follows the browser clock", async ({ page }) => {
  const browserErrors: string[] = []
  page.on("pageerror", (error) => browserErrors.push(error.message))
  await page.clock.setFixedTime(now)
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/jwt-decoder")
  const main = page.getByRole("main")
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("JWT Decoder")
  const workspace = main.getByRole("region", { name: "JWT Decoder workspace" })
  const source = workspace.getByRole("region", { name: "Source" })
  const summary = workspace.getByRole("region", { name: "Token Summary" })
  const input = source.getByRole("textbox", { name: "Token" })
  await input.fill(sample("not an object"))
  await expect(input).toHaveAttribute("aria-invalid", "true")
  await expect(input).toHaveAccessibleDescription("The JWT header and payload must be JSON objects.")
  await input.fill(sample({ ...payload, iat: 1e20 }))
  await expect(input).not.toHaveAttribute("aria-invalid", "true")
  await expect(summary.getByText("Not expired", { exact: true })).toBeVisible()
  await expect(summary.getByText("Issued At", { exact: true }).locator("..").getByRole("definition")).toHaveText("-")

  const longIssuer = "unbroken".repeat(55)
  await input.fill(sample({ ...payload, iss: longIssuer }))
  const formatted = new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium", timeStyle: "medium", timeZone: "Asia/Kolkata",
  }).format(new Date(payload.iat * 1000))
  await expect(summary.getByText(formatted, { exact: true })).toBeVisible()
  await page.clock.setFixedTime(new Date(now.getTime() + 61_000))
  await page.evaluate(() => window.dispatchEvent(new Event("focus")))
  await expect(summary.getByText("Expired", { exact: true })).toBeVisible()

  const expand = workspace.getByRole("button", { name: "Expand Decoded JWT payload to focus mode" })
  await expand.press("Enter")
  const dialog = page.getByRole("dialog", { name: "Decoded JWT payload Focus Mode" })
  const output = dialog.getByRole("textbox", { name: "Decoded JWT payload" })
  await expect(output).toHaveAttribute("readonly", "")
  await expect(output).toHaveValue(JSON.stringify({ ...payload, iss: longIssuer }, null, 2))
  await page.keyboard.press("Escape")
  await expect(expand).toBeFocused()

  for (const width of [1280, 768, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    const sourceBox = (await source.boundingBox())!
    const resultBox = (await summary.boundingBox())!
    if (width < 1024) {
      expect(sourceBox.y + sourceBox.height).toBeLessThanOrEqual(resultBox.y)
    } else {
      expect(sourceBox.x + sourceBox.width).toBeLessThanOrEqual(resultBox.x)
    }
  }
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
  expect(browserErrors).toEqual([])
})

test("JWT Decoder reports clipboard failure and copies the same header on retry", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: async (text: string) => {
        if (!document.body.hasAttribute("data-test-copy-enabled")) throw new Error("Clipboard denied")
        document.body.setAttribute("data-test-clipboard", text)
      },
    })
  })
  await page.goto("/jwt-decoder")
  const source = page.getByRole("region", { name: "Source" })
  const copy = page.getByRole("button", { name: "Copy Header JSON" })
  await copy.press("Enter")
  await expect(source.getByRole("status")).toContainText("Copy failed.")
  await page.evaluate(() => document.body.setAttribute("data-test-copy-enabled", ""))
  await copy.press("Enter")
  await expect(source.getByRole("status")).toContainText("Header JSON copied.")
  await expect(page.locator("body")).toHaveAttribute("data-test-clipboard", JSON.stringify(header, null, 2))
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached JWT Decoder can inspect synthetic claims offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/jwt-decoder")))).toBe(true)
    await context.setOffline(true)
    const response = await page.goto("/jwt-decoder")
    expect(response?.status()).toBe(200)
    expect(response?.fromServiceWorker()).toBe(true)
    const claims = { iss: "example.test", sub: "offline" }
    await page.getByRole("textbox", { name: "Token", exact: true }).fill(sample(claims))
    await expect(page.getByRole("textbox", { name: "Decoded JWT payload" })).toHaveValue(JSON.stringify(claims, null, 2))
    await expect(page.getByRole("region", { name: "Token Summary" }).getByText("No expiry")).toBeVisible()
  })
})
