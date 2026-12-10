"use client"

import { useEffect, useState } from "react"
import type { PDFPageProxy } from "pdfjs-dist"
import { openPdfForRendering } from "@/lib/pdf-rendering"

export function usePdfThumbnails(file: File) {
  const [thumbnails, setThumbnails] = useState<Partial<Record<number, string | null>>>({})
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const urls: string[] = []

    async function renderThumbnails() {
      try {
        const task = await openPdfForRendering(file)
        let destroying: Promise<void> | undefined
        function destroy() {
          return destroying ??= task.destroy().catch(() => {})
        }

        signal.addEventListener("abort", destroy, { once: true })
        try {
          if (signal.aborted) {
            void task.promise.catch(() => {})
            return
          }

          const pdf = await task.promise
          for (let number = 1; number <= pdf.numPages && !signal.aborted; number++) {
            const blob = await pdf.getPage(number).then(renderThumbnail).catch(() => null)
            if (signal.aborted) break
            const url = blob ? URL.createObjectURL(blob) : null
            if (url) urls.push(url)
            setThumbnails((current) => ({ ...current, [number]: url }))
          }
        } finally {
          signal.removeEventListener("abort", destroy)
          await destroy()
        }
      } catch {
        if (!signal.aborted) setUnavailable(true)
      }
    }

    void renderThumbnails()
    return () => {
      controller.abort()
      urls.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [file])

  return { thumbnails, unavailable }
}

async function renderThumbnail(page: PDFPageProxy) {
  const canvas = document.createElement("canvas")
  try {
    const natural = page.getViewport({ scale: 1 })
    const scale = Math.min(1, 320 / Math.max(natural.width, natural.height))
    const viewport = page.getViewport({ scale })
    const context = canvas.getContext("2d")
    if (!context) return null

    canvas.width = Math.max(1, Math.ceil(viewport.width))
    canvas.height = Math.max(1, Math.ceil(viewport.height))
    await page.render({ canvas, canvasContext: context, viewport, background: "#ffffff" }).promise
    return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82))
  } finally {
    page.cleanup()
    canvas.width = 0
    canvas.height = 0
  }
}
