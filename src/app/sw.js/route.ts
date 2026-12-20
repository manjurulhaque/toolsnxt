import { readFile, readdir } from "node:fs/promises"
import { join } from "node:path"
import { getPdfJsAssets } from "@/lib/pdfjs-assets"
import { offlineTools } from "@/lib/tools"

export const dynamic = "force-static"

const pages = [
  "/", "/offline", "/about", "/privacy", "/terms", "/disclaimer", "/cookies", "/contact",
  ...offlineTools.map(({ href }) => href),
]

const publicAssets = [
  "/manifest.webmanifest", "/favicon.ico", "/icon.svg", "/apple-icon.png",
  "/icons/icon-192.png", "/icons/icon-512.png", "/icons/icon-maskable-512.png",
  "/icons/apple-touch-icon.png", "/icons/icon.svg",
]

async function listBuildAssets(directory: string, url: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true })
  const paths = await Promise.all(entries.map(async (entry) => {
    const assetUrl = `${url}/${encodeURIComponent(entry.name)}`
    if (entry.isDirectory()) return listBuildAssets(join(directory, entry.name), assetUrl)
    return entry.isFile() && !entry.name.endsWith(".map") ? [assetUrl] : []
  }))
  return paths.flat().sort()
}

export async function GET() {
  // During prerender Next has already emitted the build ID and client chunks.
  const [build, script, nextAssets, pdfAssets] = await Promise.all([
    readFile(join(process.cwd(), ".next/BUILD_ID"), "utf8"),
    readFile(join(process.cwd(), "scripts/service-worker.js"), "utf8"),
    listBuildAssets(join(process.cwd(), ".next/static"), "/_next/static"),
    getPdfJsAssets(),
  ])
  const assets = [...publicAssets, ...nextAssets, ...Array.from(pdfAssets.keys(), (file) => `/pdf-assets/${file}`)]
  const body = [
    `const OFFLINE_BUILD = ${JSON.stringify(build.trim())};`,
    `const OFFLINE_PAGES = ${JSON.stringify(pages)};`,
    `const OFFLINE_ASSETS = ${JSON.stringify(assets)};`,
    script,
  ].join("\n")

  return new Response(body, { headers: { "Content-Type": "application/javascript; charset=utf-8" } })
}
