import { readFile } from "node:fs/promises"
import { getPdfJsAssets } from "@/lib/pdfjs-assets"

export const dynamic = "force-static"
export const dynamicParams = false

export async function generateStaticParams() {
  const assets = await getPdfJsAssets()
  return Array.from(assets.keys(), (asset) => ({ asset: asset.split("/") }))
}

export async function GET(_request: Request, { params }: RouteContext<"/pdf-assets/[...asset]">) {
  const { asset } = await params
  const file = (await getPdfJsAssets()).get(asset.join("/"))
  if (!file) return new Response(null, { status: 404 })

  return new Response(await readFile(file.path), {
    headers: {
      "Content-Type": file.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  })
}
