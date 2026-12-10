import { version } from "pdfjs-dist/package.json"

const assetBase = `/pdf-assets/${version}/`

export async function openPdfForRendering(file: File) {
  const [pdfjs, bytes] = await Promise.all([import("pdfjs-dist"), file.arrayBuffer()])
  if (!pdfjs.GlobalWorkerOptions.workerSrc) {
    pdfjs.GlobalWorkerOptions.workerSrc = `${assetBase}build/pdf.worker.min.mjs`
  }

  return pdfjs.getDocument({
    data: new Uint8Array(bytes),
    cMapUrl: `${assetBase}cmaps/`,
    iccUrl: `${assetBase}iccs/`,
    standardFontDataUrl: `${assetBase}standard_fonts/`,
    wasmUrl: `${assetBase}wasm/`,
  })
}
