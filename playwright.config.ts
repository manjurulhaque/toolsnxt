import { resolve } from "node:path"
import { defineConfig } from "@playwright/test"

const baseURL = "http://127.0.0.1:6007"
const storybookState = resolve("node_modules/.cache/mds-storybook")

export default defineConfig({
  testDir: "./tests/component",
  snapshotPathTemplate: "{testDir}/__snapshots__/{platform}/{projectName}/{arg}{ext}",
  forbidOnly: Boolean(process.env.CI),
  workers: 2,
  use: {
    baseURL,
    trace: "retain-on-failure",
    reducedMotion: "reduce",
  },
  projects: [{ name: "chromium", use: { browserName: "chromium", channel: "chromium" } }],
  webServer: {
    command: "npm run build-storybook && node node_modules/vite/bin/vite.js preview --config .storybook/vite.config.ts --outDir storybook-static --host 127.0.0.1 --port 6007 --strictPort",
    url: `${baseURL}/index.json`,
    timeout: 120_000,
    reuseExistingServer: false,
    env: { XDG_CONFIG_HOME: storybookState, XDG_STATE_HOME: storybookState },
  },
})
