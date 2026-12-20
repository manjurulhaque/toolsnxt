import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("Pomodoro preserves mode selection, pause, reset, and the four-session cycle", async ({ page }) => {
  await page.goto("/pomodoro-timer")
  const main = page.getByRole("main")
  const clock = main.getByLabel(/remaining/i)
  const start = main.getByRole("button", { name: "Start", exact: true })
  const pause = main.getByRole("button", { name: "Pause", exact: true })
  const selectMode = (name: string) => main.getByRole("button", { name, exact: true }).press("Enter")

  await expect(clock).toHaveText("25:00")
  await selectMode("Long Break")
  await expect(clock).toHaveText("15:00")
  await selectMode("Short Break")
  await expect(clock).toHaveText("05:00")
  await selectMode("Focus")
  await expect(clock).toHaveText("25:00")
  await page.clock.install()
  await page.clock.pauseAt(Date.now() + 60_000)
  await start.press("Enter")
  await expect(pause).toBeVisible()
  await page.clock.runFor(1000)
  await expect(clock).toHaveText("24:59")
  await pause.press("Enter")
  await page.clock.runFor(2000)
  await expect(clock).toHaveText("24:59")
  await main.getByRole("button", { name: "Reset" }).press("Enter")
  await expect(clock).toHaveText("25:00")

  for (let session = 1; session <= 4; session++) {
    await start.press("Enter")
    await expect(pause).toBeVisible()
    await page.clock.runFor(25 * 60_000)
    const longBreak = session === 4
    await expect(clock).toHaveText(longBreak ? "15:00" : "05:00")
    await expect(page).toHaveTitle(longBreak ? "15:00 - Long Break" : "05:00 - Short Break")
    await expect(start).toBeVisible()
    if (session === 1) {
      await start.press("Enter")
      await expect(pause).toBeVisible()
      await page.clock.runFor(5 * 60_000)
      await expect(clock).toHaveText("25:00")
    } else if (!longBreak) {
      await selectMode("Focus")
    }
  }
})

test("Pomodoro exposes the selected mode and reflows with large text", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("webtools_text_size", "xlarge"))
  await page.goto("/pomodoro-timer")
  const main = page.getByRole("main")
  const workspace = main.getByRole("region", { name: "Pomodoro Timer workspace" })
  const modes = workspace.getByRole("group", { name: "Pomodoro modes" })
  const focus = modes.getByRole("button", { name: "Focus" })
  const shortBreak = modes.getByRole("button", { name: "Short Break" })
  await expect(main).toHaveCount(1)
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Pomodoro Timer")
  await expect(main.getByRole("navigation", { name: "Related tools" }).getByRole("link")).toHaveCount(3)
  await expect(main.getByRole("heading", { name: "How to Use the Pomodoro Timer" })).toBeVisible()
  await expect(focus).toHaveAttribute("aria-pressed", "true")
  await focus.focus()
  await page.keyboard.press("Tab")
  await expect(shortBreak).toBeFocused()
  await page.keyboard.press("Space")
  await expect(shortBreak).toHaveAttribute("aria-pressed", "true")
  await expect(focus).toHaveAttribute("aria-pressed", "false")
  await expect(workspace.getByRole("status")).toHaveText("Short Break")
  await expect(workspace.getByRole("timer")).toHaveAccessibleName("Time remaining 05:00")

  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
  }
  await page.setViewportSize({ width: 320, height: 900 })
  const axe = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(axe.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
})

test.describe("with the service worker active", () => {
  test.use({ serviceWorkers: "allow" })

  test("the cached Pomodoro timer can select and run a break offline", async ({ page, context }) => {
    await page.goto("/offline")
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/pomodoro-timer")))).toBe(true)
    await context.setOffline(true)
    expect((await page.goto("/pomodoro-timer"))?.fromServiceWorker()).toBe(true)
    const workspace = page.getByRole("region", { name: "Pomodoro Timer workspace" })
    const timer = workspace.getByRole("timer")
    await workspace.getByRole("button", { name: "Short Break" }).press("Enter")
    await expect(timer).toHaveText("05:00")
    await page.clock.install()
    await page.clock.pauseAt(Date.now() + 60_000)
    await workspace.getByRole("button", { name: "Start", exact: true }).press("Enter")
    await expect(workspace.getByRole("button", { name: "Pause" })).toBeVisible()
    await page.clock.runFor(1000)
    await expect(timer).toHaveText("04:59")
  })
})
