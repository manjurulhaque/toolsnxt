import { readdir } from "node:fs/promises"
import { createRequire } from "node:module"
import { dirname, extname, join } from "node:path"
import { version } from "pdfjs-dist/package.json"

const nodeRequire = createRequire(join(process.cwd(), "package.json"))
const packageDirectory = dirname(nodeRequire.resolve("pdfjs-dist/package.json"))

const contentTypes: Record<string, string> = {
  ".mjs": "application/javascript",
  ".js": "application/javascript",
  ".wasm": "application/wasm",
  ".bcmap": "application/octet-stream",
  ".icc": "application/octet-stream",
  ".pfb": "application/octet-stream",
  ".ttf": "font/ttf",
}

async function listAssets() {
  const worker = "build/pdf.worker.min.mjs"
  const directories = ["cmaps", "iccs", "standard_fonts", "wasm"]
  const supportingAssets = await Promise.all(directories.map(async (directory) => {
    // These files are read at build time and emitted as static responses.
    const directoryPath = join(/* turbopackIgnore: true */ packageDirectory, directory)
    const files = await readdir(/* turbopackIgnore: true */ directoryPath, { withFileTypes: true })
    return files
      .filter((file) => file.isFile() && Object.hasOwn(contentTypes, extname(file.name)))
      .map((file) => `${directory}/${file.name}`)
  }))

  return new Map([worker, ...supportingAssets.flat().sort()].map((asset) => [
    `${version}/${asset}`,
    { path: join(packageDirectory, asset), contentType: contentTypes[extname(asset)] },
  ]))
}

let assets: ReturnType<typeof listAssets> | undefined

export function getPdfJsAssets() {
  return assets ??= listAssets()
}
