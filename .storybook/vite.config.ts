import { fileURLToPath } from "node:url"
import { defineConfig } from "vite"

export default defineConfig({
  publicDir: false,
  resolve: { alias: { "@": fileURLToPath(new URL("../src/", import.meta.url)) } },
  server: {
    host: "127.0.0.1",
    strictPort: true,
    watch: { ignored: ["**/.next/**", "**/storybook-static/**", "**/test-results/**"] },
  },
})
