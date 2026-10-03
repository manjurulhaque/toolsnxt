"use client"

import { PDFDocument, StandardFonts, rgb, degrees } from "pdf-lib"
import JSZip from "jszip"
import { ChangeEvent, useCallback, useEffect, useMemo, useState } from "react"
import { ToolIntro, InfoBox, PanelHeader, ToolPanel } from "@/components/tool-page"
import { FilePicker, SelectField } from "@/components/form-controls"
import {
  RotateCcwIcon,
  RotateCwIcon,
  CopyIcon,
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

export function ImageToPdfTool() {
  const [images, setImages] = useState<ImageItem[]>([])
  const [isConverting, setIsConverting] = useState(false)
  const [message, setMessage] = useState("Select JPG, PNG, WebP, or GIF images to build a PDF.")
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
  const [previewModal, setPreviewModal] = useState<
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
    | null
  >(null)
  const [convertingAction, setConvertingAction] = useState<"download" | "preview" | null>(null)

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
      rotation: 0,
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

  const closePreview = useCallback(() => {
    setPreviewModal((current) => {
      if (current) {
        if (current.type === "single") {
          URL.revokeObjectURL(current.url)
        } else {
          current.files.forEach((f) => URL.revokeObjectURL(f.url))
        }
      }
      return null
    })
  }, [])

  function clearImages() {
    images.forEach((image) => URL.revokeObjectURL(image.url))
    setImages([])
    setDraggedId(null)
    setDragOverIndex(null)
    closePreview()
    setMessage("Selection cleared.")
  }

  useEffect(() => {
    if (!previewModal) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closePreview()
      }
    }

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", handleKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [previewModal, closePreview])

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
    if (images.length === 0) {
      setMessage("Add images before converting.")
      return
    }

    setIsConverting(true)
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
      setIsConverting(false)
      setConvertingAction(null)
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
            id="conversion-mode"
            label="Conversion mode"
            value={conversionMode}
            options={CONVERSION_MODE_OPTIONS}
            onChange={setConversionMode}
          />
          <div>
            <label htmlFor="filename" className="block text-sm font-medium">
              {conversionMode === "single" ? "Output PDF filename" : "Output ZIP filename"}
            </label>
            <div className="mt-2 flex items-center overflow-hidden rounded-[1.2rem] border border-[var(--ink-900)]/10 bg-[var(--page-cream)] px-4 py-3 focus-within:border-[var(--accent-rust)]">
              <input
                id="filename"
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                placeholder={conversionMode === "single" ? defaultFilename : "converted-pdfs"}
                className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none"
              />
              <span className="font-mono text-xs font-semibold text-[var(--ink-700)]/60">
                {conversionMode === "single" ? ".pdf" : ".zip"}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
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
          <SelectField
            id="background"
            label="Page background"
            value={background}
            options={BACKGROUND_OPTIONS}
            onChange={setBackground}
          />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="color-mode"
            label="Color mode"
            value={colorMode}
            options={COLOR_MODE_OPTIONS}
            onChange={setColorMode}
          />
          <SelectField
            id="image-format"
            label="Image format & compression"
            value={imageFormat}
            options={IMAGE_FORMAT_OPTIONS}
            onChange={setImageFormat}
          />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="block">
            <div className="flex items-center justify-between">
              <label htmlFor="quality" className="text-sm font-medium">
                Image quality
              </label>
              <span className="text-xs font-semibold text-[var(--ink-700)]">
                {imageFormat === "png" || background === "transparent"
                  ? "Lossless PNG"
                  : `${Math.round(quality * 100)}%`}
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
                disabled={imageFormat === "png" || background === "transparent"}
                onChange={(event) => setQuality(Number(event.target.value))}
                className="w-full accent-[var(--accent-rust)] disabled:opacity-40"
              />
            </div>
          </div>
          <SelectField
            id="page-numbers"
            label="Page numbering"
            value={pageNumberFormat}
            options={PAGE_NUMBER_FORMAT_OPTIONS}
            onChange={setPageNumberFormat}
          />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {pageNumberFormat !== "none" ? (
            <SelectField
              id="number-position"
              label="Number position"
              value={pageNumberPosition}
              options={PAGE_NUMBER_POSITION_OPTIONS}
              onChange={setPageNumberPosition}
            />
          ) : null}
          <div className={pageNumberFormat === "none" ? "sm:col-span-2" : ""}>
            <label htmlFor="watermark-text" className="block text-sm font-medium">
              Watermark or note (optional)
            </label>
            <input
              id="watermark-text"
              type="text"
              value={watermarkText}
              onChange={(e) => setWatermarkText(e.target.value)}
              placeholder="e.g. CONFIDENTIAL"
              className="mt-2 w-full rounded-[1.2rem] border border-[var(--ink-900)]/10 bg-[var(--page-cream)] px-4 py-3 text-sm font-semibold outline-none transition focus:border-[var(--accent-rust)]"
            />
          </div>
        </div>

        {watermarkText.trim() ? (
          <div className="mt-4">
            <SelectField
              id="watermark-style"
              label="Watermark placement"
              value={watermarkStyle}
              options={WATERMARK_STYLE_OPTIONS}
              onChange={setWatermarkStyle}
            />
          </div>
        ) : null}

        <div className="mt-6 grid gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => handleAction("download")}
            disabled={images.length === 0 || isConverting}
            className="flex items-center justify-center gap-2 rounded-full bg-[var(--ink-900)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--ink-800)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <DownloadIcon className="h-4 w-4 shrink-0" />
            <span>
              {isConverting && convertingAction === "download"
                ? "Packaging..."
                : conversionMode === "single"
                ? "Download PDF"
                : "Download ZIP"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => handleAction("preview")}
            disabled={images.length === 0 || isConverting}
            className="flex items-center justify-center gap-2 rounded-full border border-[var(--ink-900)]/15 bg-white px-4 py-3 text-sm font-semibold text-[var(--ink-900)] transition hover:bg-[var(--page-cream)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <EyeIcon className="h-4 w-4 shrink-0 text-[var(--accent-rust)]" />
            <span>
              {isConverting && convertingAction === "preview"
                ? "Preparing..."
                : conversionMode === "single"
                ? "Preview PDF"
                : "Preview PDFs"}
            </span>
          </button>
          <button
            type="button"
            onClick={clearImages}
            disabled={images.length === 0 || isConverting}
            className="rounded-full border border-[var(--ink-900)]/10 bg-white px-4 py-3 text-sm font-semibold text-[var(--ink-800)] transition hover:border-[var(--ink-900)]/25 disabled:cursor-not-allowed disabled:opacity-45"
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

        {images.length > 1 ? (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)] p-2.5 text-xs">
            <span className="font-semibold text-[var(--ink-700)] px-1">Order:</span>
            <button
              type="button"
              onClick={() => sortImages("asc")}
              disabled={isConverting}
              className="rounded-full border border-[var(--ink-900)]/10 bg-white px-3 py-1 font-semibold text-[var(--ink-800)] transition hover:border-[var(--ink-900)]/25 disabled:opacity-40"
            >
              A → Z
            </button>
            <button
              type="button"
              onClick={() => sortImages("desc")}
              disabled={isConverting}
              className="rounded-full border border-[var(--ink-900)]/10 bg-white px-3 py-1 font-semibold text-[var(--ink-800)] transition hover:border-[var(--ink-900)]/25 disabled:opacity-40"
            >
              Z → A
            </button>
            <button
              type="button"
              onClick={reverseImages}
              disabled={isConverting}
              className="rounded-full border border-[var(--ink-900)]/10 bg-white px-3 py-1 font-semibold text-[var(--ink-800)] transition hover:border-[var(--ink-900)]/25 disabled:opacity-40"
            >
              Reverse
            </button>
            <div className="ml-auto flex items-center gap-2">
              <span className="hidden text-[11px] font-medium text-[var(--ink-700)]/70 md:inline">
                Drag cards to reorder
              </span>
              <button
                type="button"
                onClick={() => rotateAll(90)}
                disabled={isConverting}
                title="Rotate all pages 90° clockwise"
                className="flex items-center gap-1 rounded-full border border-[var(--ink-900)]/10 bg-white px-3 py-1 font-semibold text-[var(--ink-800)] transition hover:border-[var(--ink-900)]/25 disabled:opacity-40"
              >
                <RotateCwIcon className="h-3 w-3" />
                <span>Rotate all</span>
              </button>
            </div>
          </div>
        ) : null}

        {images.length === 0 ? (
          <div className="mt-6 rounded-[1.4rem] border border-dashed border-[var(--ink-900)]/12 bg-[var(--page-cream)] p-8 text-center text-sm text-[var(--ink-700)]">
            Your selected images will appear here in PDF page order.
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {images.map((image, index) => (
              <article
                key={image.id}
                draggable={!isConverting}
                onDragStart={(e) => handleDragStart(e, image.id)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragLeave={(e) => handleDragLeave(e, index)}
                onDrop={(e) => handleDrop(e, index)}
                onDragEnd={handleDragEnd}
                className={`group flex flex-col justify-between overflow-hidden rounded-[1.4rem] border transition-all duration-200 cursor-grab active:cursor-grabbing ${
                  draggedId === image.id
                    ? "opacity-35 scale-[0.98] border-dashed border-[var(--accent-rust)] bg-[var(--page-cream)] shadow-inner"
                    : dragOverIndex === index
                    ? "scale-[1.02] border-[var(--accent-rust)] bg-white ring-2 ring-[var(--accent-rust)] ring-offset-2 shadow-lg"
                    : "border-[var(--ink-900)]/8 bg-[var(--page-cream)] shadow-xs hover:border-[var(--ink-900)]/20 hover:shadow-sm"
                }`}
              >
                <div>
                  <div
                    className="flex items-center justify-between border-b border-[var(--ink-900)]/6 bg-white/60 px-3.5 py-2 text-xs select-none"
                    title="Drag card to reorder page"
                  >
                    <div className="flex items-center gap-1.5 font-semibold text-[var(--ink-800)]">
                      <GripVerticalIcon className="h-3.5 w-3.5 text-[var(--ink-700)]/40 transition-colors group-hover:text-[var(--accent-rust)] shrink-0" />
                      <span>
                        Page {index + 1} of {images.length}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {background === "transparent" ? (
                        <span className="rounded-full bg-[var(--ink-900)]/8 px-2 py-0.5 text-[10px] font-semibold text-[var(--ink-800)]">
                          Alpha
                        </span>
                      ) : null}
                      {colorMode !== "color" ? (
                        <span className="rounded-full bg-[var(--ink-900)]/8 px-2 py-0.5 text-[10px] font-semibold text-[var(--ink-800)]">
                          {colorMode === "grayscale"
                            ? "Grayscale"
                            : colorMode === "document"
                            ? "Doc Scan"
                            : "Monochrome"}
                        </span>
                      ) : null}
                      {image.rotation > 0 ? (
                        <span className="rounded-full bg-[var(--accent-rust)]/10 px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-rust)]">
                          Rotated {image.rotation}°
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div
                    className={`relative aspect-[4/3] flex items-center justify-center overflow-hidden p-2 transition-colors ${
                      background === "transparent"
                        ? "bg-[repeating-conic-gradient(#e2e8f0_0%_25%,#f8fafc_0%_50%)] bg-[length:16px_16px]"
                        : background === "black"
                        ? "bg-neutral-950"
                        : background === "cream"
                        ? "bg-[#faf9f6]"
                        : "bg-white"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image.url}
                      alt={image.file.name}
                      style={{
                        transform: `rotate(${image.rotation}deg)`,
                        maxHeight: image.rotation % 180 !== 0 ? "75%" : "100%",
                        maxWidth: image.rotation % 180 !== 0 ? "75%" : "100%",
                        filter:
                          colorMode === "grayscale"
                            ? "grayscale(100%)"
                            : colorMode === "document"
                            ? "grayscale(100%) contrast(140%) brightness(105%)"
                            : colorMode === "mono"
                            ? "grayscale(100%) contrast(350%)"
                            : "none",
                      }}
                      className="object-contain transition-[transform,filter] duration-200"
                    />
                  </div>
                </div>

                <div className="space-y-3 p-4">
                  <div>
                    <p className="truncate text-sm font-semibold" title={image.file.name}>
                      {image.file.name}
                    </p>
                    <p className="mt-1 text-xs text-[var(--ink-700)]/75">
                      {formatBytes(image.file.size)}
                    </p>
                  </div>

                  <div className="space-y-2" onMouseDown={(e) => e.stopPropagation()}>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => rotateImage(image.id, -90)}
                        disabled={isConverting}
                        title="Rotate 90° counter-clockwise"
                        className="flex items-center justify-center gap-1 rounded-full border border-[var(--ink-900)]/10 bg-white px-2 py-1.5 text-xs font-semibold text-[var(--ink-800)] transition hover:border-[var(--ink-900)]/25 disabled:opacity-40"
                      >
                        <RotateCcwIcon className="h-3 w-3" />
                        <span>-90°</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => rotateImage(image.id, 90)}
                        disabled={isConverting}
                        title="Rotate 90° clockwise"
                        className="flex items-center justify-center gap-1 rounded-full border border-[var(--ink-900)]/10 bg-white px-2 py-1.5 text-xs font-semibold text-[var(--ink-800)] transition hover:border-[var(--ink-900)]/25 disabled:opacity-40"
                      >
                        <RotateCwIcon className="h-3 w-3" />
                        <span>+90°</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateImage(image.id)}
                        disabled={isConverting}
                        title="Duplicate this page"
                        className="flex items-center justify-center gap-1 rounded-full border border-[var(--ink-900)]/10 bg-white px-2 py-1.5 text-xs font-semibold text-[var(--ink-800)] transition hover:border-[var(--ink-900)]/25 disabled:opacity-40"
                      >
                        <CopyIcon className="h-3 w-3" />
                        <span>Copy</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => moveImage(image.id, -1)}
                        disabled={index === 0 || isConverting}
                        className="rounded-full border border-[var(--ink-900)]/10 bg-white px-2 py-1.5 text-xs font-semibold text-[var(--ink-800)] transition hover:border-[var(--ink-900)]/25 disabled:opacity-40"
                      >
                        Up
                      </button>
                      <button
                        type="button"
                        onClick={() => moveImage(image.id, 1)}
                        disabled={index === images.length - 1 || isConverting}
                        className="rounded-full border border-[var(--ink-900)]/10 bg-white px-2 py-1.5 text-xs font-semibold text-[var(--ink-800)] transition hover:border-[var(--ink-900)]/25 disabled:opacity-40"
                      >
                        Down
                      </button>
                      <button
                        type="button"
                        onClick={() => removeImage(image.id)}
                        disabled={isConverting}
                        className="rounded-full border border-[var(--accent-rust)]/25 bg-white px-2 py-1.5 text-xs font-semibold text-[var(--accent-rust)] transition hover:bg-[var(--accent-rust)]/10 disabled:opacity-40"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </ToolPanel>

      {previewModal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-modal-title"
          onClick={closePreview}
        >
          <div
            className="flex flex-col w-full max-w-5xl h-[88vh] max-h-[920px] overflow-hidden rounded-[1.6rem] border border-[var(--ink-900)]/12 bg-[var(--page-cream)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ink-900)]/8 bg-white/85 px-5 py-3.5 backdrop-blur-md">
              <div className="min-w-0 flex-1 flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-2">
                  <h2 id="preview-modal-title" className="truncate text-base font-semibold text-[var(--ink-900)]">
                    {previewModal.safeTitle}.{previewModal.type === "single" ? "pdf" : "zip"}
                  </h2>
                  <span className="shrink-0 rounded-full bg-[var(--ink-900)]/8 px-2.5 py-0.5 text-xs font-semibold text-[var(--ink-800)]">
                    {previewModal.type === "single"
                      ? `${previewModal.pageCount} page${previewModal.pageCount === 1 ? "" : "s"} · ${formatBytes(previewModal.fileSizeBytes)}`
                      : `${previewModal.files.length} PDFs · ${formatBytes(previewModal.zipBlob.size)}`}
                  </span>
                </div>

                {previewModal.type === "separate" ? (
                  <div className="flex items-center gap-1 rounded-full border border-[var(--ink-900)]/10 bg-white/90 px-2 py-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewModal((m) =>
                          m && m.type === "separate"
                            ? { ...m, currentIndex: Math.max(0, m.currentIndex - 1) }
                            : m
                        )
                      }
                      disabled={previewModal.currentIndex === 0}
                      title="Previous PDF"
                      className="flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold hover:bg-neutral-200 disabled:opacity-30"
                    >
                      ‹
                    </button>
                    <span className="max-w-[160px] sm:max-w-[240px] truncate px-1 font-semibold text-[var(--ink-800)]">
                      {previewModal.files[previewModal.currentIndex].name} ({previewModal.currentIndex + 1}/{previewModal.files.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewModal((m) =>
                          m && m.type === "separate"
                            ? { ...m, currentIndex: Math.min(m.files.length - 1, m.currentIndex + 1) }
                            : m
                        )
                      }
                      disabled={previewModal.currentIndex === previewModal.files.length - 1}
                      title="Next PDF"
                      className="flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold hover:bg-neutral-200 disabled:opacity-30"
                    >
                      ›
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="flex items-center gap-2">
                {previewModal.type === "single" ? (
                  <>
                    <a
                      href={previewModal.url}
                      target="_blank"
                      rel="noreferrer"
                      title="Open in new browser tab"
                      className="flex items-center gap-1.5 rounded-full border border-[var(--ink-900)]/10 bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink-800)] transition hover:border-[var(--ink-900)]/25 hover:bg-[var(--page-cream)]"
                    >
                      <ExternalLinkIcon className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Open in Tab</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => triggerDownload(previewModal.blob, previewModal.safeTitle, "pdf")}
                      title="Download PDF"
                      className="flex items-center gap-1.5 rounded-full bg-[var(--ink-900)] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[var(--ink-800)]"
                    >
                      <DownloadIcon className="h-3.5 w-3.5" />
                      <span>Download PDF</span>
                    </button>
                  </>
                ) : (
                  <>
                    <a
                      href={previewModal.files[previewModal.currentIndex].url}
                      target="_blank"
                      rel="noreferrer"
                      title="Open this PDF in new browser tab"
                      className="flex items-center gap-1.5 rounded-full border border-[var(--ink-900)]/10 bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink-800)] transition hover:border-[var(--ink-900)]/25 hover:bg-[var(--page-cream)]"
                    >
                      <ExternalLinkIcon className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Open Tab</span>
                    </a>

                    <button
                      type="button"
                      onClick={() =>
                        triggerDownload(
                          previewModal.files[previewModal.currentIndex].blob,
                          previewModal.files[previewModal.currentIndex].name,
                          "pdf",
                        )
                      }
                      title="Download this single PDF"
                      className="hidden sm:flex items-center gap-1.5 rounded-full border border-[var(--ink-900)]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink-800)] transition hover:bg-[var(--page-cream)]"
                    >
                      <DownloadIcon className="h-3.5 w-3.5" />
                      <span>This PDF</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => triggerDownload(previewModal.zipBlob, previewModal.safeTitle, "zip")}
                      title="Download all PDFs as ZIP archive"
                      className="flex items-center gap-1.5 rounded-full bg-[var(--ink-900)] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[var(--ink-800)]"
                    >
                      <DownloadIcon className="h-3.5 w-3.5" />
                      <span>Download ZIP</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={closePreview}
                  title="Close preview (Esc)"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--ink-900)]/10 bg-white text-[var(--ink-700)] transition hover:bg-neutral-100 hover:text-[var(--ink-900)]"
                >
                  <XCloseIcon className="h-4 w-4" />
                  <span className="sr-only">Close preview</span>
                </button>
              </div>
            </div>

            {/* Modal Iframe Body */}
            <div className="relative flex-1 w-full bg-neutral-100">
              <iframe
                src={`${
                  previewModal.type === "single"
                    ? previewModal.url
                    : previewModal.files[previewModal.currentIndex].url
                }#toolbar=1`}
                title={`${previewModal.safeTitle} Preview`}
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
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


