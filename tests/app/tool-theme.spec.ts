import { expect, test } from "@playwright/test"
import { tools } from "../../src/lib/tools"

for (const theme of ["light", "dark"] as const) {
  test(`all tool pages use the homepage background and ${theme} theme`, async ({ page }) => {
    test.setTimeout(180_000)
    await page.emulateMedia({ colorScheme: theme === "light" ? "dark" : "light" })
    await page.goto("/")
    const main = page.getByRole("main")
    const themeControl = page.getByRole("banner").getByRole("combobox", { name: "Theme" })
    await themeControl.selectOption(theme)
    await expect(page.locator("html")).toHaveAttribute("data-site-theme", theme)
    await expect(main).toHaveCSS("color-scheme", theme)
    const background = await main.evaluate((element) => getComputedStyle(element).backgroundColor)

    for (const tool of tools) {
      await test.step(tool.title, async () => {
        await page.goto(tool.href)
        await expect(main).toHaveCSS("background-color", background)
        await expect(main).toHaveCSS("color-scheme", theme)
        await expect(page.locator("body")).toHaveCSS("background-color", background)
        await expect(main.getByRole("region", { name: / workspace$/ }).first()).toHaveCSS("color-scheme", theme)
      })
    }

    await themeControl.selectOption("system")
    await expect(main).toHaveCSS("color-scheme", theme === "light" ? "dark" : "light")
    await page.reload()
    await expect(themeControl).toHaveValue("system")
    await expect(main).toHaveCSS("color-scheme", theme === "light" ? "dark" : "light")
  })
}

const secondaryPages = ["/about", "/privacy", "/terms", "/cookies", "/disclaimer", "/contact", "/offline"]

for (const theme of ["light", "dark"] as const) {
  test(`secondary pages share the homepage ${theme} and system themes`, async ({ page }) => {
    test.setTimeout(120_000)
    const systemTheme = theme === "light" ? "dark" : "light"
    await page.emulateMedia({ colorScheme: systemTheme })
    await page.goto("/")
    const main = page.getByRole("main")
    const themeControl = page.getByRole("banner").getByRole("combobox", { name: "Theme" })

    for (const preference of [theme, "system"] as const) {
      await page.goto("/")
      await themeControl.selectOption(preference)
      const expectedTheme = preference === "system" ? systemTheme : theme
      await expect(main).toHaveCSS("color-scheme", expectedTheme)
      const background = await main.evaluate((element) => getComputedStyle(element).backgroundColor)

      for (const path of secondaryPages) {
        await test.step(`${path} with ${preference} preference`, async () => {
          await page.goto(path)
          await expect(themeControl).toHaveValue(preference)
          await expect(main).toHaveCSS("color-scheme", expectedTheme)
          await expect(main).toHaveCSS("background-color", background)
          await expect(page.locator("body")).toHaveCSS("background-color", background)
          const content = path === "/offline"
            ? main.getByRole("region", { name: "You Are Browsing Offline" })
            : main.getByRole("article")
          await expect(content).toHaveCSS("color-scheme", expectedTheme)
        })
      }
    }

    await themeControl.selectOption(theme)
    await expect(main).toHaveCSS("color-scheme", theme)
    await page.reload()
    await expect(themeControl).toHaveValue(theme)
    await expect(main).toHaveCSS("color-scheme", theme)
  })
}
