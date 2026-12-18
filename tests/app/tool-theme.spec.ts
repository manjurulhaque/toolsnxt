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
