"use client"

import { PDFDocument } from "pdf-lib"
import { ChangeEvent, useMemo, useState } from "react"
import { ToolIntro, InfoBox, PanelHeader, ToolPanel } from "@/components/tool-page"
import { FilePicker, SelectField } from "@/components/form-controls"

type ImageItem = {
  id: string
  file: File
  url: string
}

type PageSizeOption = "a4" | "letter" | "legal" | "fit"
type OrientationOption = "auto" | "portrait" | "landscape"
type MarginOption = "none" | "small" | "normal" | "large"

const PAGE_SIZE_OPTIONS: Array<{ value: PageSizeOption; label: string }> = [
  { value: "a4", label: "A4 (210 × 297 mm)" },
  { value: "letter", label: "US Letter (8.5 × 11 in)" },
  { value: "legal", label: "US Legal (8.5 × 14 in)" },
  { value: "fit", label: "Fit to Image (Original Size)" },
]

const ORIENTATION_OPTIONS: Array<{ value: OrientationOption; label: string }> = [
  { value: "auto", label: "Auto (Match image orientation)" },
  { value: "portrait", label: "Portrait (Vertical)" },
  { value: "landscape", label: "Landscape (Horizontal)" },
]

const MARGIN_OPTIONS: Array<{ value: MarginOption; label: string }> = [
  { value: "none", label: "No Margin (0 mm)" },
  { value: "small", label: "Small (5 mm)" },
  { value: "normal", label: "Normal (12 mm)" },
  { value: "large", label: "Large (20 mm)" },
]

// 72 points per inch (25.4 mm = 72 pt)
const MARGIN_POINTS: Record<MarginOption, number> = {
  none: 0,
  small: 14.17,
  normal: 34.02,
  large: 56.69,
}

const STANDARD_PAGE_SIZES: Record<Exclude<PageSizeOption, "fit">, [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612.0, 792.0],
  legal: [612.0, 1008.0],
}

export function ImageToPdfTool() {
  const [images, setImages] = useState<ImageItem[]>([])
  const [isConverting, setIsConverting] = useState(false)
  const [message, setMessage] = useState("Select JPG, PNG, WebP, or GIF images to build a PDF.")
  const [pageSize, setPageSize] = useState<PageSizeOption>("a4")
  const [orientation, setOrientation] = useState<OrientationOption>("auto")
  const [margin, setMargin] = useState<MarginOption>("small")
  const [quality, setQuality] = useState(0.92)

  const totalSize = useMemo(
    () => images.reduce((sum, image) => sum + image.file.size, 0),
    [images],
  )

  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.target.files ?? []).filter((file) =>
      file.type.startsWith("image/"),
    )

    if (selectedFiles.length === 0) {
      setMessage("Choose at least one image file.")
      return
    }

    const nextImages = selectedFiles.map((file) => ({
      id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
      file,
      url: URL.createObjectURL(file),
    }))

    setImages((currentImages) => [...currentImages, ...nextImages])
    setMessage(`${selectedFiles.length} image${selectedFiles.length === 1 ? "" : "s"} added.`)
    event.target.value = ""
  }

  function removeImage(id: string) {
    setImages((currentImages) => {
      const image = currentImages.find((item) => item.id === id)
      if (image) {
        URL.revokeObjectURL(image.url)
      }

      return currentImages.filter((item) => item.id !== id)
    })
  }

  function moveImage(id: string, direction: -1 | 1) {
    setImages((currentImages) => {
      const index = currentImages.findIndex((item) => item.id === id)
      const nextIndex = index + direction

      if (index < 0 || nextIndex < 0 || nextIndex >= currentImages.length) {
        return currentImages
      }

      const reorderedImages = [...currentImages]
      const [image] = reorderedImages.splice(index, 1)
      reorderedImages.splice(nextIndex, 0, image)
      return reorderedImages
    })
  }

  function clearImages() {
    images.forEach((image) => URL.revokeObjectURL(image.url))
    setImages([])
    setMessage("Selection cleared.")
  }

  async function convertToPdf() {
    if (images.length === 0) {
      setMessage("Add images before converting.")
      return
    }

    setIsConverting(true)
    setMessage("Preparing PDF generation...")

    try {
      const pdfDoc = await PDFDocument.create()
      const total = images.length

      for (let i = 0; i < total; i++) {
        const item = images[i]
        setMessage(`Processing page ${i + 1} of ${total}: ${item.file.name}...`)

        const canvas = await fileToCanvas(item.file)
        const blob = await canvasToJpegBlob(canvas, quality)
        const arrayBuffer = await blob.arrayBuffer()
        const imageBytes = new Uint8Array(arrayBuffer)
        const embeddedImage = await pdfDoc.embedJpg(imageBytes)

        const imgWidth = canvas.width
        const imgHeight = canvas.height
        const marginPt = MARGIN_POINTS[margin]

        let pageWidth: number
        let pageHeight: number
        let drawX: number
        let drawY: number
        let drawWidth: number
        let drawHeight: number

        if (pageSize === "fit") {
          pageWidth = imgWidth + marginPt * 2
          pageHeight = imgHeight + marginPt * 2
          drawWidth = imgWidth
          drawHeight = imgHeight
          drawX = marginPt
          drawY = marginPt
        } else {
          const [baseW, baseH] = STANDARD_PAGE_SIZES[pageSize]
          const isLandscape =
            orientation === "landscape" ||
            (orientation === "auto" && imgWidth > imgHeight)

          pageWidth = isLandscape ? Math.max(baseW, baseH) : Math.min(baseW, baseH)
          pageHeight = isLandscape ? Math.min(baseW, baseH) : Math.max(baseW, baseH)

          const availW = Math.max(1, pageWidth - marginPt * 2)
          const availH = Math.max(1, pageHeight - marginPt * 2)

          const scale = Math.min(availW / imgWidth, availH / imgHeight)
          drawWidth = imgWidth * scale
          drawHeight = imgHeight * scale

          drawX = marginPt + (availW - drawWidth) / 2
          drawY = marginPt + (availH - drawHeight) / 2
        }

        const page = pdfDoc.addPage([pageWidth, pageHeight])
        page.drawImage(embeddedImage, {
          x: drawX,
          y: drawY,
          width: drawWidth,
          height: drawHeight,
        })
      }

      setMessage("Finalizing PDF...")
      pdfDoc.setTitle(images.length === 1 ? stripExtension(images[0].file.name) : "Converted Images")
      pdfDoc.setProducer("Web Tools (pdf-lib)")
      pdfDoc.setCreationDate(new Date())

      const pdfBytes = await pdfDoc.save()
      const pdfBuffer = pdfBytes.buffer.slice(
        pdfBytes.byteOffset,
        pdfBytes.byteOffset + pdfBytes.byteLength,
      ) as ArrayBuffer
      const pdfBlob = new Blob([pdfBuffer], { type: "application/pdf" })
      const downloadUrl = URL.createObjectURL(pdfBlob)

      const link = document.createElement("a")
      link.href = downloadUrl
      link.download = images.length === 1 ? `${stripExtension(images[0].file.name)}.pdf` : "images.pdf"
      link.click()
      URL.revokeObjectURL(downloadUrl)

      setMessage(`PDF downloaded with ${images.length} page${images.length === 1 ? "" : "s"}.`)
    } catch (error) {
      console.error("Image to PDF conversion failed", error)
      setMessage("Something went wrong while converting. Try different image files.")
    } finally {
      setIsConverting(false)
    }
  }

  return (
    <>
      <ToolPanel>
        <ToolIntro eyebrow="Local tool" title="Image to PDF Converter">
          Combine image files into a single PDF in your browser. The images are processed locally
          and are not uploaded anywhere.
        </ToolIntro>

        <FilePicker
          className="mt-6"
          label="Choose images"
          description="Select or drag & drop JPG, PNG, WebP, or GIF files"
          accept="image/*"
          multiple
          onChange={handleFiles}
        />

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="page-size"
            label="Page size"
            value={pageSize}
            options={PAGE_SIZE_OPTIONS}
            onChange={setPageSize}
          />
          <div>
            <SelectField
              id="orientation"
              label="Orientation"
              value={orientation}
              options={ORIENTATION_OPTIONS}
              onChange={setOrientation}
            />
            {pageSize === "fit" ? (
              <p className="mt-1.5 text-xs text-[var(--ink-700)]/70">
                Auto-matches image dimensions in Fit mode.
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="margin"
            label="Margin"
            value={margin}
            options={MARGIN_OPTIONS}
            onChange={setMargin}
          />
          <div className="block">
            <div className="flex items-center justify-between">
              <label htmlFor="quality" className="text-sm font-medium">
                Image quality
              </label>
              <span className="text-xs font-semibold text-[var(--ink-700)]">
                {Math.round(quality * 100)}%
              </span>
            </div>
            <div className="mt-2 flex h-[46px] items-center rounded-[1.2rem] border border-[var(--ink-900)]/10 bg-[var(--page-cream)] px-4">
              <input
                id="quality"
                type="range"
                min="0.5"
                max="1"
                step="0.01"
                value={quality}
                onChange={(event) => setQuality(Number(event.target.value))}
                className="w-full accent-[var(--accent-rust)]"
              />
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={convertToPdf}
            disabled={images.length === 0 || isConverting}
            className="rounded-full bg-[var(--ink-900)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--ink-800)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {isConverting ? "Converting..." : "Download PDF"}
          </button>
          <button
            type="button"
            onClick={clearImages}
            disabled={images.length === 0 || isConverting}
            className="rounded-full border border-[var(--ink-900)]/10 bg-white px-5 py-3 text-sm font-semibold text-[var(--ink-800)] transition hover:border-[var(--ink-900)]/25 disabled:cursor-not-allowed disabled:opacity-45"
          >
            Clear
          </button>
        </div>

        <div role="status" aria-live="polite">
          <InfoBox className="mt-6">{message}</InfoBox>
        </div>
      </ToolPanel>

      <ToolPanel>
        <PanelHeader
          eyebrow="PDF pages"
          title="Selected Images"
          badge={`${images.length} files / ${formatBytes(totalSize)}`}
        />

        {images.length === 0 ? (
          <div className="mt-6 rounded-[1.4rem] border border-dashed border-[var(--ink-900)]/12 bg-[var(--page-cream)] p-8 text-center text-sm text-[var(--ink-700)]">
            Your selected images will appear here in PDF page order.
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {images.map((image, index) => (
              <article
                key={image.id}
                className="overflow-hidden rounded-[1.4rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)]"
              >
                <div className="aspect-[4/3] bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.url}
                    alt={image.file.name}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="space-y-3 p-4">
                  <div>
                    <p className="truncate text-sm font-semibold">
                      {index + 1}. {image.file.name}
                    </p>
                    <p className="mt-1 text-xs text-[var(--ink-700)]/75">
                      {formatBytes(image.file.size)}
                    </p>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => moveImage(image.id, -1)}
                      disabled={index === 0 || isConverting}
                      className="rounded-full border border-[var(--ink-900)]/10 bg-white px-3 py-2 text-xs font-semibold disabled:opacity-40"
                    >
                      Up
                    </button>
                    <button
                      type="button"
                      onClick={() => moveImage(image.id, 1)}
                      disabled={index === images.length - 1 || isConverting}
                      className="rounded-full border border-[var(--ink-900)]/10 bg-white px-3 py-2 text-xs font-semibold disabled:opacity-40"
                    >
                      Down
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(image.id)}
                      disabled={isConverting}
                      className="rounded-full border border-[var(--accent-rust)]/25 bg-white px-3 py-2 text-xs font-semibold text-[var(--accent-rust)] disabled:opacity-40"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </ToolPanel>
    </>
  )
}

async function fileToCanvas(file: File): Promise<HTMLCanvasElement> {
  let img: ImageBitmap | HTMLImageElement
  try {
    img = await createImageBitmap(file)
  } catch {
    img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      const url = URL.createObjectURL(file)
      el.onload = () => {
        URL.revokeObjectURL(url)
        resolve(el)
      }
      el.onerror = () => {
        URL.revokeObjectURL(url)
        reject(new Error(`Failed to decode image: ${file.name}`))
      }
      el.src = url
    })
  }

  const canvas = document.createElement("canvas")
  canvas.width = img.width
  canvas.height = img.height

  const context = canvas.getContext("2d")
  if (!context) {
    throw new Error("Canvas 2D context is unavailable")
  }

  context.fillStyle = "#ffffff"
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(img, 0, 0)

  if ("close" in img && typeof img.close === "function") {
    img.close()
  }

  return canvas
}

function canvasToJpegBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob)
        } else {
          reject(new Error("Browser failed to create JPEG image blob from canvas"))
        }
      },
      "image/jpeg",
      quality,
    )
  })
}

function formatBytes(bytes: number) {
  if (bytes === 0) {
    return "0 B"
  }

  const units = ["B", "KB", "MB", "GB"]
  const unitIndex = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  const value = bytes / 1024 ** unitIndex
  return `${value.toFixed(value >= 10 || unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`
}

function stripExtension(fileName: string) {
  return fileName.replace(/\.[^.]+$/, "")
}

