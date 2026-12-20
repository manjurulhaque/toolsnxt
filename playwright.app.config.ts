import { defineConfig } from "@playwright/test"

const baseURL = "http://127.0.0.1:6008"

export default defineConfig({
  testDir: "./tests/app",
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL, reducedMotion: "reduce", serviceWorkers: "block", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { browserName: "chromium", channel: "chromium" } }],
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 6008",
    url: baseURL,
    reuseExistingServer: false,
  },
})
