"use client"

import { PDFDocument, StandardFonts, rgb, degrees } from "pdf-lib"
import JSZip from "jszip"
import { useEffect, useId, useMemo, useRef, useState } from "react"
import { Grid, Stack } from "@/components/layout/layout-primitives"
import { FilePicker } from "@/components/tools/files"
import { MultiStepWorkspace } from "@/components/tools/multi-step"
import { EmptyState } from "@/components/tools/states"
import { ToolActions, ToolHeader } from "@/components/tools/workspace"
import { Button, IconButton } from "@/components/ui/button"
import { Dialog } from "@/components/ui/dialog"
import { FormField, FormLabel, Input, Select } from "@/components/ui/field"
import { Slider } from "@/components/ui/selection-controls"
import { Badge } from "@/components/ui/surface"
import {
  GripVerticalIcon,
  EyeIcon,
  DownloadIcon,
  ExternalLinkIcon,
  XCloseIcon,
} from "@/components/icons"

type ImageItem = {
  id: string
  file: File
  url: string
  rotation: number
}

type PageSizeOption = "a4" | "letter" | "legal" | "fit"
type OrientationOption = "auto" | "portrait" | "landscape"
type MarginOption = "none" | "small" | "normal" | "large"
type PageNumberFormat = "none" | "page-x-of-y" | "x-of-y" | "number"
type PageNumberPosition = "bottom-center" | "bottom-right" | "bottom-left"
type WatermarkStyle = "diagonal" | "footer"
type ColorModeOption = "color" | "grayscale" | "document" | "mono"
type BackgroundOption = "white" | "transparent" | "cream" | "black"
type ImageFormatOption = "auto" | "png" | "jpeg"
type ConversionMode = "single" | "separate"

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

const PAGE_NUMBER_FORMAT_OPTIONS: Array<{ value: PageNumberFormat; label: string }> = [
  { value: "none", label: "None (No page numbers)" },
  { value: "page-x-of-y", label: "Page 1 of 5" },
  { value: "x-of-y", label: "1 / 5" },
  { value: "number", label: "1, 2, 3..." },
]

const PAGE_NUMBER_POSITION_OPTIONS: Array<{ value: PageNumberPosition; label: string }> = [
  { value: "bottom-center", label: "Bottom Center" },
  { value: "bottom-right", label: "Bottom Right" },
  { value: "bottom-left", label: "Bottom Left" },
]

const WATERMARK_STYLE_OPTIONS: Array<{ value: WatermarkStyle; label: string }> = [
  { value: "diagonal", label: "Center Diagonal (Watermark)" },
  { value: "footer", label: "Bottom Footer Note" },
]

const COLOR_MODE_OPTIONS: Array<{ value: ColorModeOption; label: string }> = [
  { value: "color", label: "Full Color (Original)" },
  { value: "grayscale", label: "Grayscale (Black & White)" },
  { value: "document", label: "Document Scan (Clean Paper & Sharp Text)" },
  { value: "mono", label: "Monochrome (High Contrast B&W)" },
]

const BACKGROUND_OPTIONS: Array<{ value: BackgroundOption; label: string }> = [
  { value: "white", label: "White (Standard Paper)" },
  { value: "transparent", label: "Transparent (Preserve Alpha)" },
  { value: "cream", label: "Warm Cream (#FAF9F6)" },
  { value: "black", label: "Black Background" },
]

const IMAGE_FORMAT_OPTIONS: Array<{ value: ImageFormatOption; label: string }> = [
  { value: "auto", label: "Auto (PNG for transparency, JPEG for photos)" },
  { value: "png", label: "Lossless PNG (Crisp text & transparency)" },
  { value: "jpeg", label: "Compressed JPEG (Smaller file size)" },
]

const CONVERSION_MODE_OPTIONS: Array<{ value: ConversionMode; label: string }> = [
  { value: "single", label: "Single Merged PDF (All images in one file)" },
  { value: "separate", label: "Separate PDFs in ZIP (One PDF per image)" },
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

type Preview =
  | {
      type: "single"
      url: string
      blob: Blob
      safeTitle: string
      pageCount: number
      fileSizeBytes: number
    }
  | {
      type: "separate"
      zipBlob: Blob
      safeTitle: string
      files: Array<{
        name: string
        blob: Blob
        url: string
        size: number
      }>
      currentIndex: number
    }

export function ImageToPdfTool() {
  const [images, setImages] = useState<ImageItem[]>([])
  const [message, setMessage] = useState("Select JPG, PNG, WebP, or GIF images to build a PDF.")
  const [fileError, setFileError] = useState("")
  const [filename, setFilename] = useState("")
  const [pageSize, setPageSize] = useState<PageSizeOption>("a4")
  const [orientation, setOrientation] = useState<OrientationOption>("auto")
  const [margin, setMargin] = useState<MarginOption>("small")
  const [background, setBackground] = useState<BackgroundOption>("white")
  const [imageFormat, setImageFormat] = useState<ImageFormatOption>("auto")
  const [conversionMode, setConversionMode] = useState<ConversionMode>("single")
  const [quality, setQuality] = useState(0.92)
  const [colorMode, setColorMode] = useState<ColorModeOption>("color")
  const [pageNumberFormat, setPageNumberFormat] = useState<PageNumberFormat>("none")
  const [pageNumberPosition, setPageNumberPosition] = useState<PageNumberPosition>("bottom-center")
  const [watermarkText, setWatermarkText] = useState("")
  const [watermarkStyle, setWatermarkStyle] = useState<WatermarkStyle>("diagonal")
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)
  const [previewModal, setPreviewModal] = useState<Preview | null>(null)
  const [convertingAction, setConvertingAction] = useState<"download" | "preview" | null>(null)
  const pickerRef = useRef<HTMLInputElement>(null)
  const orderRef = useRef<HTMLOListElement>(null)
  const isConverting = convertingAction !== null
  const lossless = imageFormat === "png" || background === "transparent"

  const defaultFilename = useMemo(() => {
    if (images.length === 1) {
      return stripExtension(images[0].file.name)
    }
    return "converted-images"
  }, [images])

  const totalSize = useMemo(
    () => images.reduce((sum, image) => sum + image.file.size, 0),
    [images],
  )

  function handleFiles(files: File[]) {
    const selectedFiles = files.filter((file) => file.type.startsWith("image/"))

    if (selectedFiles.length === 0) {
      setFileError("Choose at least one image file.")
      return
    }

    const nextImages = selectedFiles.map((file) => ({
      id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
      file,
      url: URL.createObjectURL(file),
      rotation: 0,
    }))

    setImages((currentImages) => [...currentImages, ...nextImages])
    setMessage(`${selectedFiles.length} image${selectedFiles.length === 1 ? "" : "s"} added.`)
    setFileError("")
  }

  function removeImage(id: string) {
    if (images.length === 1) pickerRef.current?.focus()
    else orderRef.current?.focus({ preventScroll: true })
    setImages((currentImages) => {
      const image = currentImages.find((item) => item.id === id)
      if (image) {
        URL.revokeObjectURL(image.url)
      }

      return currentImages.filter((item) => item.id !== id)
    })
    setMessage("Image removed.")
  }

  function rotateImage(id: string, delta: 90 | -90) {
    setImages((currentImages) =>
      currentImages.map((item) => {
        if (item.id !== id) return item
        const nextRotation = (item.rotation + delta + 360) % 360
        return { ...item, rotation: nextRotation }
      }),
    )
  }

  function rotateAll(delta: 90 | -90) {
    setImages((currentImages) =>
      currentImages.map((item) => ({
        ...item,
        rotation: (item.rotation + delta + 360) % 360,
      })),
    )
    setMessage(`Rotated all pages ${delta > 0 ? "90° clockwise" : "90° counter-clockwise"}.`)
  }

  function duplicateImage(id: string) {
    setImages((currentImages) => {
      const index = currentImages.findIndex((item) => item.id === id)
      if (index === -1) return currentImages
      const source = currentImages[index]
      const duplicated: ImageItem = {
        id: `${source.file.name}-${source.file.lastModified}-${crypto.randomUUID()}`,
        file: source.file,
        url: URL.createObjectURL(source.file),
        rotation: source.rotation,
      }
      const reordered = [...currentImages]
      reordered.splice(index + 1, 0, duplicated)
      return reordered
    })
    setMessage("Page duplicated.")
  }

  function sortImages(direction: "asc" | "desc") {
    setImages((currentImages) => {
      return [...currentImages].sort((a, b) => {
        const cmp = a.file.name.localeCompare(b.file.name, undefined, {
          numeric: true,
          sensitivity: "base",
        })
        return direction === "asc" ? cmp : -cmp
      })
    })
    setMessage(`Images sorted ${direction === "asc" ? "A → Z" : "Z → A"}.`)
  }

  function reverseImages() {
    setImages((currentImages) => [...currentImages].reverse())
    setMessage("Page order reversed.")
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

  function handleDragStart(e: React.DragEvent<HTMLElement>, id: string) {
    setDraggedId(id)
    e.dataTransfer.setData("text/plain", id)
    e.dataTransfer.effectAllowed = "move"
  }

  function handleDragOver(e: React.DragEvent<HTMLElement>, index: number) {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
    if (dragOverIndex !== index) {
      setDragOverIndex(index)
    }
  }

  function handleDragLeave(e: React.DragEvent<HTMLElement>, index: number) {
    if (e.currentTarget.contains(e.relatedTarget as Node)) {
      return
    }
    if (dragOverIndex === index) {
      setDragOverIndex(null)
    }
  }

  function handleDrop(e: React.DragEvent<HTMLElement>, targetIndex: number) {
    e.preventDefault()
    if (!draggedId) return

    setImages((current) => {
      const fromIndex = current.findIndex((item) => item.id === draggedId)
      if (fromIndex === -1 || fromIndex === targetIndex) return current

      const next = [...current]
      const [moved] = next.splice(fromIndex, 1)
      next.splice(targetIndex, 0, moved)
      return next
    })

    setDraggedId(null)
    setDragOverIndex(null)
    setMessage("Page reordered via drag and drop.")
  }

  function handleDragEnd() {
    setDraggedId(null)
    setDragOverIndex(null)
  }

  function closePreview() {
    setPreviewModal(null)
  }

  function clearImages() {
    pickerRef.current?.focus()
    images.forEach((image) => URL.revokeObjectURL(image.url))
    setImages([])
    setDraggedId(null)
    setDragOverIndex(null)
    setFileError("")
    closePreview()
    setMessage("Selection cleared.")
  }

  const previewUrl = previewModal?.type === "single" ? previewModal.url : undefined
  const previewFiles = previewModal?.type === "separate" ? previewModal.files : undefined
  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    previewFiles?.forEach(({ url }) => URL.revokeObjectURL(url))
  }, [previewUrl, previewFiles])

  async function buildPdfBlob(): Promise<{
    blob: Blob
    safeTitle: string
    pageCount: number
    fileSizeBytes: number
  }> {
    const pdfDoc = await PDFDocument.create()
    const total = images.length

    const trimmedWatermark = watermarkText.trim()
    const needsRegularFont =
      pageNumberFormat !== "none" || (trimmedWatermark.length > 0 && watermarkStyle === "footer")
    const needsBoldFont = trimmedWatermark.length > 0 && watermarkStyle === "diagonal"

    const regularFont = needsRegularFont
      ? await pdfDoc.embedFont(StandardFonts.Helvetica)
      : null
    const boldFont = needsBoldFont
      ? await pdfDoc.embedFont(StandardFonts.HelveticaBold)
      : null

    for (let i = 0; i < total; i++) {
      const item = images[i]
      setMessage(`Processing page ${i + 1} of ${total}: ${item.file.name}...`)

      const isPng =
        imageFormat === "png" ||
        background === "transparent" ||
        (imageFormat === "auto" &&
          (item.file.type === "image/png" ||
            item.file.type === "image/webp" ||
            item.file.name.toLowerCase().endsWith(".png") ||
            item.file.name.toLowerCase().endsWith(".webp")))

      const canvas = await fileToCanvas(item.file, item.rotation, colorMode, background)
      const blob = isPng
        ? await canvasToPngBlob(canvas)
        : await canvasToJpegBlob(canvas, quality)
      const arrayBuffer = await blob.arrayBuffer()
      const imageBytes = new Uint8Array(arrayBuffer)
      const embeddedImage = isPng
        ? await pdfDoc.embedPng(imageBytes)
        : await pdfDoc.embedJpg(imageBytes)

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

      // Draw page background rectangle if custom background is selected
      if (background === "black") {
        page.drawRectangle({
          x: 0,
          y: 0,
          width: pageWidth,
          height: pageHeight,
          color: rgb(0, 0, 0),
        })
      } else if (background === "cream") {
        page.drawRectangle({
          x: 0,
          y: 0,
          width: pageWidth,
          height: pageHeight,
          color: rgb(0.98, 0.976, 0.965),
        })
      }

      // 1. Draw page image
      page.drawImage(embeddedImage, {
        x: drawX,
        y: drawY,
        width: drawWidth,
        height: drawHeight,
      })

      const textCol =
        background === "black" ? rgb(0.82, 0.82, 0.82) : rgb(0.45, 0.45, 0.45)

      // 2. Draw watermark if specified
      if (trimmedWatermark) {
        if (watermarkStyle === "diagonal" && boldFont) {
          const wmSize = Math.max(22, Math.min(pageWidth, pageHeight) / 10)
          const wmWidth = boldFont.widthOfTextAtSize(trimmedWatermark, wmSize)
          const rad = Math.PI / 4
          const cos = Math.cos(rad)
          const sin = Math.sin(rad)
          const centerX = pageWidth / 2
          const centerY = pageHeight / 2
          const startX = centerX - (wmWidth / 2) * cos + (wmSize / 3) * sin
          const startY = centerY - (wmWidth / 2) * sin - (wmSize / 3) * cos

          page.drawText(trimmedWatermark, {
            x: startX,
            y: startY,
            size: wmSize,
            font: boldFont,
            color: background === "black" ? rgb(0.85, 0.85, 0.85) : rgb(0.65, 0.65, 0.65),
            opacity: 0.28,
            rotate: degrees(45),
          })
        } else if (watermarkStyle === "footer" && regularFont) {
          const footerY = Math.max(10, marginPt > 18 ? marginPt / 2 : 12)
          page.drawText(trimmedWatermark, {
            x: marginPt > 18 ? marginPt : 24,
            y: footerY,
            size: 8.5,
            font: regularFont,
            color: textCol,
          })
        }
      }

      // 3. Draw page number if specified
      if (pageNumberFormat !== "none" && regularFont) {
        let label = ""
        if (pageNumberFormat === "page-x-of-y") {
          label = `Page ${i + 1} of ${total}`
        } else if (pageNumberFormat === "x-of-y") {
          label = `${i + 1} / ${total}`
        } else if (pageNumberFormat === "number") {
          label = `${i + 1}`
        }

        const numSize = 8.5
        const textWidth = regularFont.widthOfTextAtSize(label, numSize)
        const footerY = Math.max(10, marginPt > 18 ? marginPt / 2 : 12)

        let posX: number
        if (pageNumberPosition === "bottom-right") {
          const rightMargin = marginPt > 18 ? marginPt : 24
          posX = pageWidth - rightMargin - textWidth
        } else if (pageNumberPosition === "bottom-left") {
          const leftMargin = marginPt > 18 ? marginPt : 24
          posX = leftMargin
        } else {
          posX = (pageWidth - textWidth) / 2
        }

        page.drawText(label, {
          x: posX,
          y: footerY,
          size: numSize,
          font: regularFont,
          color: textCol,
        })
      }
    }

    setMessage("Finalizing PDF...")
    const userBase = filename.trim() || defaultFilename
    const safeTitle =
      userBase.replace(/[/\\?%*:|"<>]/g, "-").replace(/\.pdf$/i, "") || "converted-images"
    pdfDoc.setTitle(safeTitle)
    pdfDoc.setProducer("Web Tools (pdf-lib)")
    pdfDoc.setCreationDate(new Date())

    const pdfBytes = await pdfDoc.save()
    const pdfBuffer = pdfBytes.buffer.slice(
      pdfBytes.byteOffset,
      pdfBytes.byteOffset + pdfBytes.byteLength,
    ) as ArrayBuffer
    const pdfBlob = new Blob([pdfBuffer], { type: "application/pdf" })

    return {
      blob: pdfBlob,
      safeTitle,
      pageCount: total,
      fileSizeBytes: pdfBlob.size,
    }
  }

  async function buildSeparatePdfBlobs(): Promise<{
    zipBlob: Blob
    safeTitle: string
    files: Array<{
      name: string
      blob: Blob
      size: number
    }>
  }> {
    const zip = new JSZip()
    const total = images.length
    const files: Array<{ name: string; blob: Blob; size: number }> = []
    const usedNames = new Map<string, number>()

    const trimmedWatermark = watermarkText.trim()
    const needsRegularFont =
      pageNumberFormat !== "none" || (trimmedWatermark.length > 0 && watermarkStyle === "footer")
    const needsBoldFont = trimmedWatermark.length > 0 && watermarkStyle === "diagonal"

    for (let i = 0; i < total; i++) {
      const item = images[i]
      setMessage(`Creating PDF ${i + 1} of ${total}: ${item.file.name}...`)

      const pdfDoc = await PDFDocument.create()
      const regularFont = needsRegularFont
        ? await pdfDoc.embedFont(StandardFonts.Helvetica)
        : null
      const boldFont = needsBoldFont
        ? await pdfDoc.embedFont(StandardFonts.HelveticaBold)
        : null

      const isPng =
        imageFormat === "png" ||
        background === "transparent" ||
        (imageFormat === "auto" &&
          (item.file.type === "image/png" ||
            item.file.type === "image/webp" ||
            item.file.name.toLowerCase().endsWith(".png") ||
            item.file.name.toLowerCase().endsWith(".webp")))

      const canvas = await fileToCanvas(item.file, item.rotation, colorMode, background)
      const blob = isPng
        ? await canvasToPngBlob(canvas)
        : await canvasToJpegBlob(canvas, quality)
      const arrayBuffer = await blob.arrayBuffer()
      const imageBytes = new Uint8Array(arrayBuffer)
      const embeddedImage = isPng
        ? await pdfDoc.embedPng(imageBytes)
        : await pdfDoc.embedJpg(imageBytes)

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

      if (background === "black") {
        page.drawRectangle({
          x: 0,
          y: 0,
          width: pageWidth,
          height: pageHeight,
          color: rgb(0, 0, 0),
        })
      } else if (background === "cream") {
        page.drawRectangle({
          x: 0,
          y: 0,
          width: pageWidth,
          height: pageHeight,
          color: rgb(0.98, 0.976, 0.965),
        })
      }

      page.drawImage(embeddedImage, {
        x: drawX,
        y: drawY,
        width: drawWidth,
        height: drawHeight,
      })

      const textCol =
        background === "black" ? rgb(0.82, 0.82, 0.82) : rgb(0.45, 0.45, 0.45)

      if (trimmedWatermark) {
        if (watermarkStyle === "diagonal" && boldFont) {
          const wmSize = Math.max(22, Math.min(pageWidth, pageHeight) / 10)
          const wmWidth = boldFont.widthOfTextAtSize(trimmedWatermark, wmSize)
          const rad = Math.PI / 4
          const cos = Math.cos(rad)
          const sin = Math.sin(rad)
          const centerX = pageWidth / 2
          const centerY = pageHeight / 2
          const startX = centerX - (wmWidth / 2) * cos + (wmSize / 3) * sin
          const startY = centerY - (wmWidth / 2) * sin - (wmSize / 3) * cos

          page.drawText(trimmedWatermark, {
            x: startX,
            y: startY,
            size: wmSize,
            font: boldFont,
            color: background === "black" ? rgb(0.85, 0.85, 0.85) : rgb(0.65, 0.65, 0.65),
            opacity: 0.28,
            rotate: degrees(45),
          })
        } else if (watermarkStyle === "footer" && regularFont) {
          const footerY = Math.max(10, marginPt > 18 ? marginPt / 2 : 12)
          page.drawText(trimmedWatermark, {
            x: marginPt > 18 ? marginPt : 24,
            y: footerY,
            size: 8.5,
            font: regularFont,
            color: textCol,
          })
        }
      }

      if (pageNumberFormat !== "none" && regularFont) {
        let label = ""
        if (pageNumberFormat === "page-x-of-y") {
          label = `Page ${i + 1} of ${total}`
        } else if (pageNumberFormat === "x-of-y") {
          label = `${i + 1} / ${total}`
        } else if (pageNumberFormat === "number") {
          label = `${i + 1}`
        }

        const numSize = 8.5
        const textWidth = regularFont.widthOfTextAtSize(label, numSize)
        const footerY = Math.max(10, marginPt > 18 ? marginPt / 2 : 12)

        let posX: number
        if (pageNumberPosition === "bottom-right") {
          const rightMargin = marginPt > 18 ? marginPt : 24
          posX = pageWidth - rightMargin - textWidth
        } else if (pageNumberPosition === "bottom-left") {
          const leftMargin = marginPt > 18 ? marginPt : 24
          posX = leftMargin
        } else {
          posX = (pageWidth - textWidth) / 2
        }

        page.drawText(label, {
          x: posX,
          y: footerY,
          size: numSize,
          font: regularFont,
          color: textCol,
        })
      }

      const rawBase = stripExtension(item.file.name) || `document-${i + 1}`
      const safeBase = rawBase.replace(/[/\\?%*:|"<>]/g, "-") || `document-${i + 1}`
      const existingCount = usedNames.get(safeBase) || 0
      usedNames.set(safeBase, existingCount + 1)
      const fileName = existingCount === 0 ? `${safeBase}.pdf` : `${safeBase}_${existingCount + 1}.pdf`

      pdfDoc.setTitle(safeBase)
      pdfDoc.setProducer("Web Tools (pdf-lib)")
      pdfDoc.setCreationDate(new Date())

      const pdfBytes = await pdfDoc.save()
      const pdfBuffer = pdfBytes.buffer.slice(
        pdfBytes.byteOffset,
        pdfBytes.byteOffset + pdfBytes.byteLength,
      ) as ArrayBuffer
      const pdfBlob = new Blob([pdfBuffer], { type: "application/pdf" })

      zip.file(fileName, pdfBlob)
      files.push({
        name: fileName,
        blob: pdfBlob,
        size: pdfBlob.size,
      })
    }

    setMessage("Compressing ZIP archive...")
    const userBase = filename.trim() || "converted-pdfs"
    const safeZipTitle =
      userBase.replace(/[/\\?%*:|"<>]/g, "-").replace(/\.zip$/i, "") || "converted-pdfs"

    const zipBlob = await zip.generateAsync({
      type: "blob",
      compression: "DEFLATE",
      compressionOptions: { level: 6 },
    })

    return {
      zipBlob,
      safeTitle: safeZipTitle,
      files,
    }
  }

  function triggerDownload(blob: Blob, name: string, ext: "pdf" | "zip" = "pdf") {
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    const safeExt = `.${ext}`
    link.download = name.endsWith(safeExt) ? name : `${name}${safeExt}`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function handleAction(action: "download" | "preview") {
    if (isConverting) return
    if (images.length === 0) {
      setMessage("Add images before converting.")
      return
    }

    setConvertingAction(action)

    try {
      if (conversionMode === "single") {
        setMessage(action === "download" ? "Preparing PDF download..." : "Preparing PDF preview...")
        const result = await buildPdfBlob()

        if (action === "download") {
          triggerDownload(result.blob, result.safeTitle, "pdf")
          setMessage(`PDF downloaded with ${result.pageCount} page${result.pageCount === 1 ? "" : "s"}.`)
        } else {
          closePreview()
          const previewUrl = URL.createObjectURL(result.blob)
          setPreviewModal({
            type: "single",
            url: previewUrl,
            blob: result.blob,
            safeTitle: result.safeTitle,
            pageCount: result.pageCount,
            fileSizeBytes: result.fileSizeBytes,
          })
          setMessage(`PDF preview ready (${result.pageCount} page${result.pageCount === 1 ? "" : "s"}).`)
        }
      } else {
        setMessage(action === "download" ? "Creating individual PDFs & packaging ZIP..." : "Preparing PDF preview...")
        const result = await buildSeparatePdfBlobs()

        if (action === "download") {
          triggerDownload(result.zipBlob, result.safeTitle, "zip")
          setMessage(`ZIP downloaded with ${result.files.length} PDF file${result.files.length === 1 ? "" : "s"}.`)
        } else {
          closePreview()
          const filesWithUrls = result.files.map((f) => ({
            ...f,
            url: URL.createObjectURL(f.blob),
          }))
          setPreviewModal({
            type: "separate",
            zipBlob: result.zipBlob,
            safeTitle: result.safeTitle,
            files: filesWithUrls,
            currentIndex: 0,
          })
          setMessage(`Previewing ${result.files.length} PDFs in ZIP package.`)
        }
      }
    } catch (error) {
      console.error("Image to PDF conversion failed", error)
      setMessage("Something went wrong while converting. Try different image files.")
    } finally {
      setConvertingAction(null)
    }
  }

  return (
    <>
      <MultiStepWorkspace
        header={(
          <ToolHeader
            title="Image to PDF Converter"
            description="Combine images into one PDF or export a separate PDF for each image. Your files stay in your browser."
          />
        )}
        steps={[
          {
            id: "images",
            title: "Choose and order images",
            content: (
              <>
                <FilePicker
                  inputRef={pickerRef}
                  label="Choose images"
                  error={fileError || undefined}
                  description="Select or drop JPG, PNG, WebP, or GIF files."
                  accept="image/*"
                  multiple
                  disabled={isConverting}
                  onFiles={handleFiles}
                />
                {images.length ? (
                  <>
                    <ToolActions>
                      <Badge>{images.length} files / {formatBytes(totalSize)}</Badge>
                      {images.length > 1 ? (
                        <>
                          <Button variant="secondary" size="small" disabled={isConverting} onClick={() => sortImages("asc")}>A → Z</Button>
                          <Button variant="secondary" size="small" disabled={isConverting} onClick={() => sortImages("desc")}>Z → A</Button>
                          <Button variant="secondary" size="small" disabled={isConverting} onClick={reverseImages}>Reverse</Button>
                          <Button variant="secondary" size="small" disabled={isConverting} onClick={() => rotateAll(90)}>Rotate all</Button>
                        </>
                      ) : null}
                      <Button variant="secondary" size="small" disabled={isConverting} onClick={clearImages}>Clear</Button>
                    </ToolActions>
                    <ol
                      ref={orderRef}
                      tabIndex={-1}
                      role="list"
                      aria-label="PDF page order"
                      className="grid min-w-0 gap-mds-4 sm:grid-cols-2 lg:grid-cols-3"
                    >
                      {images.map((image, index) => (
                        <li key={image.id} className="min-w-0">
                          <article
                            draggable={!isConverting}
                            onDragStart={(event) => handleDragStart(event, image.id)}
                            onDragOver={(event) => handleDragOver(event, index)}
                            onDragLeave={(event) => handleDragLeave(event, index)}
                            onDrop={(event) => handleDrop(event, index)}
                            onDragEnd={handleDragEnd}
                            className={"flex h-full flex-col overflow-hidden rounded-mds-lg border bg-mds-background " +
                              (dragOverIndex === index ? "border-mds-focus-ring" : "border-mds-border") +
                              (draggedId === image.id ? " opacity-60" : "")}
                          >
                            <div className="flex flex-wrap items-center gap-mds-2 px-mds-3 py-mds-2">
                              <GripVerticalIcon className="shrink-0 text-mds-muted-foreground" />
                              <span className="text-mds-label">Page {index + 1} of {images.length}</span>
                              {background === "transparent" ? <Badge>Alpha</Badge> : null}
                              {colorMode !== "color" ? <Badge>{colorMode === "grayscale" ? "Grayscale" : colorMode === "document" ? "Doc Scan" : "Monochrome"}</Badge> : null}
                              {image.rotation > 0 ? <Badge tone="information">Rotated {image.rotation}°</Badge> : null}
                            </div>
                            <ImageThumbnail image={image} background={background} colorMode={colorMode} />
                            <div className="mt-auto space-y-mds-2 p-mds-3">
                              <div>
                                <p className="wrap-anywhere text-mds-label">{image.file.name}</p>
                                <p className="text-mds-caption text-mds-muted-foreground">{formatBytes(image.file.size)}</p>
                              </div>
                              <ToolActions gap={2}>
                                <Button variant="secondary" size="small" aria-label={"-90° " + image.file.name} title="Rotate counterclockwise" disabled={isConverting} onClick={() => rotateImage(image.id, -90)}>-90°</Button>
                                <Button variant="secondary" size="small" aria-label={"+90° " + image.file.name} title="Rotate clockwise" disabled={isConverting} onClick={() => rotateImage(image.id, 90)}>+90°</Button>
                                <Button variant="secondary" size="small" aria-label={"Copy " + image.file.name} disabled={isConverting} onClick={() => duplicateImage(image.id)}>Copy</Button>
                                <Button variant="secondary" size="small" aria-label={"Up " + image.file.name} title="Move earlier" disabled={index === 0 || isConverting} onClick={() => moveImage(image.id, -1)}>Up</Button>
                                <Button variant="secondary" size="small" aria-label={"Down " + image.file.name} title="Move later" disabled={index === images.length - 1 || isConverting} onClick={() => moveImage(image.id, 1)}>Down</Button>
                                <Button variant="secondary" size="small" aria-label={"Remove " + image.file.name} disabled={isConverting} onClick={() => removeImage(image.id)}>Remove</Button>
                              </ToolActions>
                            </div>
                          </article>
                        </li>
                      ))}
                    </ol>
                  </>
                ) : (
                  <EmptyState title="Your selected images will appear here in PDF page order." />
                )}
              </>
            ),
          },
          {
            id: "settings",
            title: "Configure the PDF",
            content: (
              <fieldset disabled={isConverting} className="min-w-0">
                <legend className="sr-only">PDF settings</legend>
                <Grid gap={4} tabletColumns={2}>
                  <PdfSelect id="conversion-mode" label="Conversion mode" value={conversionMode} options={CONVERSION_MODE_OPTIONS} onChange={setConversionMode} />
                  <FormField
                    id="filename"
                    label={conversionMode === "single" ? "Output PDF filename" : "Output ZIP filename"}
                    renderControl={(attributes) => (
                      <Input
                        {...attributes}
                        value={filename}
                        placeholder={conversionMode === "single" ? defaultFilename : "converted-pdfs"}
                        onChange={(event) => setFilename(event.currentTarget.value)}
                      />
                    )}
                  />
                  <PdfSelect id="page-size" label="Page size" value={pageSize} options={PAGE_SIZE_OPTIONS} onChange={setPageSize} />
                  <PdfSelect
                    id="orientation" label="Orientation" value={orientation} options={ORIENTATION_OPTIONS} onChange={setOrientation}
                    description={pageSize === "fit" ? "Auto-matches image dimensions in Fit mode." : undefined}
                  />
                  <PdfSelect id="margin" label="Margin" value={margin} options={MARGIN_OPTIONS} onChange={setMargin} />
                  <PdfSelect id="background" label="Page background" value={background} options={BACKGROUND_OPTIONS} onChange={setBackground} />
                  <PdfSelect id="color-mode" label="Color mode" value={colorMode} options={COLOR_MODE_OPTIONS} onChange={setColorMode} />
                  <PdfSelect id="image-format" label="Image format & compression" value={imageFormat} options={IMAGE_FORMAT_OPTIONS} onChange={setImageFormat} />
                  <div className="space-y-mds-1">
                    <div className="flex flex-wrap justify-between gap-mds-2">
                      <FormLabel htmlFor="quality">Image quality</FormLabel>
                      <span id="quality-value" className="text-mds-caption text-mds-muted-foreground">
                        {lossless ? "Lossless PNG" : Math.round(quality * 100) + "%"}
                      </span>
                    </div>
                    <Slider
                      id="quality"
                      min={0.5}
                      max={1}
                      step={0.01}
                      value={quality}
                      aria-describedby="quality-value"
                      disabled={lossless}
                      onChange={(event) => setQuality(Number(event.currentTarget.value))}
                    />
                  </div>
                  <PdfSelect id="page-numbers" label="Page numbering" value={pageNumberFormat} options={PAGE_NUMBER_FORMAT_OPTIONS} onChange={setPageNumberFormat} />
                  {pageNumberFormat !== "none" ? (
                    <PdfSelect id="number-position" label="Number position" value={pageNumberPosition} options={PAGE_NUMBER_POSITION_OPTIONS} onChange={setPageNumberPosition} />
                  ) : null}
                  <FormField
                    id="watermark-text"
                    label="Watermark or note (optional)"
                    renderControl={(attributes) => (
                      <Input {...attributes} value={watermarkText} placeholder="e.g. CONFIDENTIAL" onChange={(event) => setWatermarkText(event.currentTarget.value)} />
                    )}
                  />
                  {watermarkText.trim() ? (
                    <PdfSelect id="watermark-style" label="Watermark placement" value={watermarkStyle} options={WATERMARK_STYLE_OPTIONS} onChange={setWatermarkStyle} />
                  ) : null}
                </Grid>
              </fieldset>
            ),
          },
          {
            id: "export",
            title: "Preview and download",
            content: (
              <>
                <ToolActions>
                  <Button variant="secondary" icon={<EyeIcon />} disabled={!images.length} aria-disabled={isConverting} aria-busy={convertingAction === "preview"}
                    className="aria-disabled:cursor-not-allowed aria-disabled:opacity-70" onClick={() => handleAction("preview")}
                  >
                    {conversionMode === "single" ? "Preview PDF" : "Preview PDFs"}
                  </Button>
                  <Button icon={<DownloadIcon />} disabled={!images.length} aria-disabled={isConverting} aria-busy={convertingAction === "download"}
                    className="aria-disabled:cursor-not-allowed aria-disabled:opacity-70" onClick={() => handleAction("download")}
                  >
                    {conversionMode === "single" ? "Download PDF" : "Download ZIP"}
                  </Button>
                </ToolActions>
                <p role="status" className="wrap-anywhere rounded-mds-md bg-mds-secondary p-mds-3 text-mds-body-sm text-mds-secondary-foreground">{message}</p>
              </>
            ),
          },
        ]}
      />

      {previewModal ? (
        <PdfPreview
          preview={previewModal}
          onClose={closePreview}
          onDownload={triggerDownload}
          onSelect={(currentIndex) => setPreviewModal((current) => current?.type === "separate" ? { ...current, currentIndex } : current)}
        />
      ) : null}
    </>
  )
}

function PdfSelect<Value extends string>({ id, label, value, options, onChange, description }: {
  id: string
  label: string
  value: Value
  options: readonly { value: Value; label: string }[]
  onChange: (value: Value) => void
  description?: string
}) {
  return (
    <FormField
      id={id}
      label={label}
      description={description}
      renderControl={(attributes) => (
        <Select {...attributes} value={value} onChange={(event) => onChange(event.currentTarget.value as Value)}>
          {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </Select>
      )}
    />
  )
}

const thumbnailBackgrounds = {
  transparent: "bg-[repeating-conic-gradient(#e2e8f0_0%_25%,#f8fafc_0%_50%)] bg-[length:16px_16px]",
  black: "bg-neutral-950",
  cream: "bg-[#faf9f6]",
  white: "bg-white",
}

const thumbnailFilters = {
  color: "none",
  grayscale: "grayscale(100%)",
  document: "grayscale(100%) contrast(140%) brightness(105%)",
  mono: "grayscale(100%) contrast(350%)",
}

function ImageThumbnail({ image, background, colorMode }: {
  image: ImageItem
  background: BackgroundOption
  colorMode: ColorModeOption
}) {
  const limit = image.rotation % 180 === 0 ? "100%" : "75%"
  return (
    <div className={"flex aspect-[4/3] items-center justify-center overflow-hidden p-mds-2 " + thumbnailBackgrounds[background]}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image.url}
        alt={image.file.name}
        className="object-contain motion-safe:transition-[transform,filter]"
        style={{ transform: "rotate(" + image.rotation + "deg)", maxHeight: limit, maxWidth: limit, filter: thumbnailFilters[colorMode] }}
      />
    </div>
  )
}

function PdfPreview({ preview, onClose, onSelect, onDownload }: {
  preview: Preview
  onClose: () => void
  onSelect: (index: number) => void
  onDownload: (blob: Blob, name: string, extension: "pdf" | "zip") => void
}) {
  const titleId = useId()
  const separate = preview.type === "separate" ? preview : null
  const currentFile = preview.type === "single" ? preview : preview.files[preview.currentIndex]
  const archive = preview.type === "single" ? preview.blob : preview.zipBlob
  const extension = separate ? "zip" : "pdf"
  const pageCount = preview.type === "single" ? preview.pageCount : 0

  return (
    <Dialog labelledBy={titleId} onClose={onClose} theme="light" closeOnBackdrop className="max-w-5xl">
      <Stack gap={3}>
        <div className="flex flex-wrap items-start justify-between gap-mds-3">
          <div className="min-w-0 space-y-mds-2">
            <h2 id={titleId} className="wrap-anywhere text-mds-h3">{preview.safeTitle}.{extension}</h2>
            <Badge>
              {separate ? separate.files.length + " PDFs" : pageCount + (pageCount === 1 ? " page" : " pages")}
              {" · " + formatBytes(archive.size)}
            </Badge>
          </div>
          <IconButton aria-label="Close preview" icon={<XCloseIcon />} onClick={onClose} />
        </div>
        {separate ? (
          <ToolActions>
            <Button variant="secondary" size="small" disabled={separate.currentIndex === 0} onClick={() => onSelect(separate.currentIndex - 1)} title="Previous PDF">Previous PDF</Button>
            <Button variant="secondary" size="small" disabled={separate.currentIndex === separate.files.length - 1} onClick={() => onSelect(separate.currentIndex + 1)} title="Next PDF">Next PDF</Button>
            <p role="status" className="wrap-anywhere text-mds-body-sm">
              {separate.files[separate.currentIndex].name} ({separate.currentIndex + 1}/{separate.files.length})
            </p>
          </ToolActions>
        ) : null}
        <ToolActions>
          <a href={currentFile.url} target="_blank" rel="noreferrer"
            className="inline-flex min-h-[var(--mds-target-size)] items-center gap-mds-2 rounded-mds-md border border-mds-input bg-mds-secondary px-mds-4 text-mds-label text-mds-secondary-foreground hover:bg-mds-secondary-hover"
          >
            <ExternalLinkIcon className="shrink-0" />
            Open in tab
          </a>
          {separate ? (
            <Button variant="secondary" icon={<DownloadIcon />} onClick={() => {
              const file = separate.files[separate.currentIndex]
              onDownload(file.blob, file.name, "pdf")
            }}>This PDF</Button>
          ) : null}
          <Button icon={<DownloadIcon />} onClick={() => onDownload(archive, preview.safeTitle, extension)}>
            {separate ? "Download ZIP" : "Download PDF"}
          </Button>
        </ToolActions>
        <iframe
          src={currentFile.url + "#toolbar=1"}
          title={separate?.files[separate.currentIndex].name ?? preview.safeTitle + " PDF preview"}
          className="h-[min(60dvh,42rem)] min-h-48 w-full rounded-mds-md border border-mds-border bg-mds-muted"
        />
      </Stack>
    </Dialog>
  )
}

async function fileToCanvas(
  file: File,
  rotation: number = 0,
  colorMode: ColorModeOption = "color",
  background: BackgroundOption = "white",
): Promise<HTMLCanvasElement> {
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

  const normRotation = ((rotation % 360) + 360) % 360
  const isQuarterTurn = normRotation === 90 || normRotation === 270

  const canvas = document.createElement("canvas")
  canvas.width = isQuarterTurn ? img.height : img.width
  canvas.height = isQuarterTurn ? img.width : img.height

  const context = canvas.getContext("2d")
  if (!context) {
    throw new Error("Canvas 2D context is unavailable")
  }

  if (background === "transparent") {
    context.clearRect(0, 0, canvas.width, canvas.height)
  } else {
    context.fillStyle =
      background === "black"
        ? "#000000"
        : background === "cream"
        ? "#faf9f6"
        : "#ffffff"
    context.fillRect(0, 0, canvas.width, canvas.height)
  }

  context.save()
  context.translate(canvas.width / 2, canvas.height / 2)
  context.rotate((normRotation * Math.PI) / 180)
  context.drawImage(img, -img.width / 2, -img.height / 2)
  context.restore()

  if (colorMode !== "color") {
    applyColorMode(context, canvas.width, canvas.height, colorMode)
  }

  if ("close" in img && typeof img.close === "function") {
    img.close()
  }

  return canvas
}

function applyColorMode(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  mode: ColorModeOption,
) {
  if (mode === "color") return

  const imageData = context.getImageData(0, 0, width, height)
  const data = imageData.data
  const len = data.length

  if (mode === "grayscale") {
    for (let i = 0; i < len; i += 4) {
      if (data[i + 3] === 0) continue
      const gray = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2])
      data[i] = gray
      data[i + 1] = gray
      data[i + 2] = gray
    }
  } else if (mode === "document") {
    // Document Scan mode: whitens grayish/yellowish paper backgrounds and darkens ink/text for maximum legibility
    for (let i = 0; i < len; i += 4) {
      if (data[i + 3] === 0) continue
      const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
      let val: number
      if (gray >= 180) {
        val = Math.min(255, 230 + (gray - 180) * 1.6)
        if (val > 248) val = 255
      } else if (gray <= 100) {
        val = Math.max(0, gray * 0.65)
      } else {
        const t = (gray - 100) / (180 - 100)
        val = 65 + t * (230 - 65)
      }
      const v = Math.round(val)
      data[i] = v
      data[i + 1] = v
      data[i + 2] = v
    }
  } else if (mode === "mono") {
    // Binary monochrome threshold (ideal for ink signatures, stamps, high-contrast text)
    for (let i = 0; i < len; i += 4) {
      if (data[i + 3] === 0) continue
      const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
      const v = gray >= 135 ? 255 : 0
      data[i] = v
      data[i + 1] = v
      data[i + 2] = v
    }
  }

  context.putImageData(imageData, 0, 0)
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob)
        } else {
          reject(new Error("Browser failed to create PNG image blob from canvas"))
        }
      },
      "image/png",
    )
  })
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


