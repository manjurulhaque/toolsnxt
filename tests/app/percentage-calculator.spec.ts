import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("percentage calculator preserves mode defaults, numeric behavior, and examples", async ({ page }) => {
  await page.goto("/percentage-calculator")
  const summary = (text: string) => page.getByText(text, { exact: true })
  const mode = (name: string) => page.getByRole("button", { name, exact: true })
  const number = (name: string) => page.getByRole("spinbutton", { name: new RegExp(`^${name}(?:\\s*%)?$`) })

  await expect(page).toHaveTitle("Percentage Calculator | Percent Change, Increase and Decrease")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/percentage-calculator$/)
  await expect(mode("Percent Of")).toHaveAttribute("aria-pressed", "true")
  await expect(summary("15 percent of 200 is 30.")).toBeVisible()
  await number("Percent").fill("12.5")
  await number("Of value").fill("-20")
  await expect(summary("12.5 percent of -20 is -2.5.")).toBeVisible()
  await number("Percent").fill("")
  await expect(summary("0 percent of -20 is 0.")).toBeVisible()
  await mode("Percent Of").press("Enter")
  await expect(number("Percent")).toHaveValue("15")
  await expect(number("Of value")).toHaveValue("200")

  await mode("Percent Change").press("Enter")
  await expect(summary("80 to 100 is a 25% change.")).toBeVisible()
  await number("Starting value").fill("0")
  await expect(summary("Starting value cannot be zero for percent change.")).toBeVisible()
  await number("Starting value").fill("-100")
  await number("Ending value").fill("-80")
  await expect(summary("-100 to -80 is a 20% change.")).toBeVisible()

  await mode("What Percent").press("Enter")
  await expect(summary("25 is 12.5% of 200.")).toBeVisible()
  await number("Whole value").fill("0")
  await expect(summary("Whole value cannot be zero.")).toBeVisible()
  await number("Part value").fill("1")
  await number("Whole value").fill("3")
  await expect(summary("1 is 33.333333% of 3.")).toBeVisible()

  await mode("Increase / Decrease").press("Enter")
  await expect(summary("120 increased by 10% is 132.")).toBeVisible()
  await mode("decrease").press("Space")
  await expect(summary("120 decreased by 10% is 108.")).toBeVisible()

  for (const [label, expected] of [
    ["15% of 200", "15 percent of 200 is 30."],
    ["80 to 100 percent change", "80 to 100 is a 25% change."],
    ["25 is what percent of 200", "25 is 12.5% of 200."],
    ["Increase 120 by 10%", "120 increased by 10% is 132."],
  ]) {
    await mode(label).press("Enter")
    await expect(summary(expected)).toBeVisible()
  }
  await page.reload()
  await expect(summary("15 percent of 200 is 30.")).toBeVisible()
})

test("calculator reflows, keeps its keyboard order, and exposes its live result", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/percentage-calculator")
  const workspace = page.locator("#percentage-workspace")
  const controls = workspace.getByRole("region", { name: "Calculation", exact: true })
  const result = workspace.getByRole("region", { name: "Percent Of", exact: true })
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => workspace.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    const controlsBox = await controls.boundingBox()
    const resultBox = await result.boundingBox()
    expect(controlsBox).not.toBeNull()
    expect(resultBox).not.toBeNull()
    if (width < 1024) {
      expect(controlsBox!.y + controlsBox!.height).toBeLessThanOrEqual(resultBox!.y)
    } else {
      expect(controlsBox!.x + controlsBox!.width).toBeLessThanOrEqual(resultBox!.x)
    }
  }

  const mode = controls.getByRole("button", { name: "Percent Of", exact: true })
  await mode.focus()
  for (const label of ["Percent Change", "What Percent", "Increase / Decrease"]) {
    await page.keyboard.press("Tab")
    await expect(controls.getByRole("button", { name: label, exact: true })).toBeFocused()
  }
  await page.keyboard.press("Tab")
  await expect(controls.getByRole("spinbutton", { name: "Percent", exact: true })).toBeFocused()
  await expect(result.getByRole("status")).toContainText("15 percent of 200 is 30.")
  await expect(result.getByText("p / 100 x value", { exact: true })).toBeVisible()
  await page.emulateMedia({ forcedColors: "active" })
  const outline = await controls.getByRole("spinbutton", { name: "Percent", exact: true }).evaluate((input) => getComputedStyle(input).outlineStyle)
  expect(outline).toBe("solid")
  await page.emulateMedia({ forcedColors: "none" })
  const checks = await new AxeBuilder({ page })
    .include("#percentage-workspace")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test("the tool page template orders landmarks, calculator, and supporting content", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/percentage-calculator")
  const main = page.getByRole("main")
  await expect(main).toHaveCount(1)
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Percentage Calculator")
  const breadcrumbs = main.getByRole("navigation", { name: "Breadcrumbs" })
  await expect(breadcrumbs.getByRole("link", { name: "Home", exact: true })).toHaveAttribute("href", "/")
  await expect(breadcrumbs.locator('[aria-current="page"]')).toHaveText("Percentage Calculator")

  const skipLink = page.getByRole("link", { name: "Skip to main content", exact: true })
  await skipLink.press("Enter")
  await expect(page.locator("#main-content")).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(breadcrumbs.getByRole("link", { name: "Home", exact: true })).toBeFocused()

  const workspace = main.getByRole("region", { name: "Percentage Calculator workspace" })
  const related = main.getByRole("navigation", { name: "Related tools" })
  expect(await related.getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href"))))
    .toEqual(["/scientific-calculator", "/loan-calculator", "/unit-converter"])
  await expect(main.getByRole("heading", { level: 2 })).toHaveText([
    "Calculation", "Percent Of", "Common Uses", "Related Calculators", "How to Use the Percentage Calculator",
    "What Is a Percentage Calculator?", "How the Calculator Works", "Percentage Formulas Used", "Example Calculations",
    "Understanding the Results", "Common Percentage Calculations", "Benefits, Limits, Tips and Common Mistakes",
    "Percentage Terms", "References", "Educational Disclaimer", "Frequently Asked Questions",
  ])
  await expect(main.getByRole("heading", { level: 3, name: "Common Mistakes", exact: true })).toBeVisible()
  await expect(workspace.getByRole("status")).toContainText("15 percent of 200 is 30.")

  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
  }
  const firstQuestion = main.getByText("What is a percentage?", { exact: true })
  await firstQuestion.press("Enter")
  await expect(main.getByText(/^A percentage is a ratio expressed per 100\./)).toBeVisible()
  const checks = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(checks.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})
