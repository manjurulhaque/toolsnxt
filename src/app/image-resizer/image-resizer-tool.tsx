"use client"

import { FilePicker, NumberField } from "@/components/form-controls"
import { ChangeEvent, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"
import { ToolIntro, InfoBox, PanelHeader, ToolPanel } from "@/components/tool-page"
import JSZip from "jszip"

type OutputFormat = "image/png" | "image/jpeg" | "image/webp" | "image/avif"
type ResizeMode = "contain" | "cover" | "stretch"
type ResizeType = "dimensions" | "percentage"
export type ScalingAlgorithm = "bicubic" | "lanczos" | "bilinear" | "nearest"

export type ScalingOption = {
  id: ScalingAlgorithm
  label: string
  badge: string
  summary: string
  bestFor: string
}

export const SCALING_ALGORITHMS: ScalingOption[] = [
  {
    id: "bicubic",
    label: "Bicubic Smooth",
    badge: "High Quality",
    summary: "Smooth cubic spline interpolation. Blends gradients and skin tones seamlessly.",
    bestFor: "Photos, portraits & natural gradients",
  },
  {
    id: "lanczos",
    label: "Lanczos Stepped",
    badge: "Ultra-Sharp",
    summary: "Iterative 50% multi-pass downscaling. Eliminates moiré and preserves crisp textures.",
    bestFor: "Downscaling high-res photos & textures",
  },
  {
    id: "bilinear",
    label: "Bilinear",
    badge: "Balanced",
    summary: "Standard 2×2 bilinear smoothing. Fast, lightweight, and balanced.",
    bestFor: "Standard web graphics & illustrations",
  },
  {
    id: "nearest",
    label: "Nearest Neighbor",
    badge: "Pixel Art",
    summary: "Zero smoothing or blur. Keeps sharp, crisp pixel-perfect boundaries.",
    bestFor: "Zero blur for sprites, UI & favicons",
  },
]

type ImageItem = {
  id: string
  file: File
  url: string
}

type ResizedImage = {
  id: string
  fileName: string
  originalName: string
  originalSize: number
  originalUrl: string
  url: string
  size: number
  width: number
  height: number
  originalWidth: number
  originalHeight: number
  scalePercent?: number
  scalingAlgorithm: ScalingAlgorithm
  blob: Blob
}

type ProgressState = {
  current: number
  total: number
  percent: number
  activeName: string
}

type AspectRatioPreset = {
  id: string
  label: string
  ratioText: string
  ratio: number
  description: string
}

type PlatformTemplateCategory = "social" | "video" | "professional" | "display" | "ecommerce"

type PlatformTemplate = {
  name: string
  category: PlatformTemplateCategory
  width: number
  height: number
  badge: string
  aspectRatio: string
}

const formatOptions: Array<{ label: string; value: OutputFormat; extension: string }> = [
  { label: "WebP (Modern Web)", value: "image/webp", extension: "webp" },
  { label: "AVIF (Next-Gen Ultra)", value: "image/avif", extension: "avif" },
  { label: "PNG (Lossless)", value: "image/png", extension: "png" },
  { label: "JPG (Standard Photo)", value: "image/jpeg", extension: "jpg" },
]

const ASPECT_RATIO_PRESETS: AspectRatioPreset[] = [
  { id: "1:1", label: "1:1 Square", ratioText: "1:1", ratio: 1, description: "Square feed posts & avatars" },
  { id: "16:9", label: "16:9 Widescreen", ratioText: "16:9", ratio: 16 / 9, description: "YouTube, presentations & TV" },
  { id: "9:16", label: "9:16 Vertical", ratioText: "9:16", ratio: 9 / 16, description: "Reels, TikTok, Shorts & Stories" },
  { id: "4:5", label: "4:5 Portrait", ratioText: "4:5", ratio: 4 / 5, description: "Instagram vertical feed post" },
  { id: "4:3", label: "4:3 Classic", ratioText: "4:3", ratio: 4 / 3, description: "Standard photo & tablet display" },
  { id: "3:2", label: "3:2 35mm DSLR", ratioText: "3:2", ratio: 3 / 2, description: "Standard 35mm camera format" },
  { id: "2:1", label: "2:1 Header", ratioText: "2:1", ratio: 2 / 1, description: "Banners & panoramic headers" },
]

const PLATFORM_CATEGORIES: Array<{ id: PlatformTemplateCategory; label: string }> = [
  { id: "social", label: "Social Media" },
  { id: "video", label: "Video & Streaming" },
  { id: "professional", label: "Web & Business" },
  { id: "display", label: "HD & Displays" },
  { id: "ecommerce", label: "E-Commerce" },
]

const PLATFORM_TEMPLATES: PlatformTemplate[] = [
  // Social Media
  { name: "Instagram Square", category: "social", width: 1080, height: 1080, badge: "1080×1080", aspectRatio: "1:1" },
  { name: "Instagram Portrait", category: "social", width: 1080, height: 1350, badge: "1080×1350", aspectRatio: "4:5" },
  { name: "Instagram Story / Reel", category: "social", width: 1080, height: 1920, badge: "1080×1920", aspectRatio: "9:16" },
  { name: "Facebook Shared Post", category: "social", width: 1200, height: 630, badge: "1200×630", aspectRatio: "1.91:1" },
  { name: "Facebook Cover", category: "social", width: 820, height: 312, badge: "820×312", aspectRatio: "2.6:1" },
  { name: "Facebook Profile", category: "social", width: 500, height: 500, badge: "500×500", aspectRatio: "1:1" },

  // Video & Streaming
  { name: "YouTube Thumbnail", category: "video", width: 1280, height: 720, badge: "1280×720", aspectRatio: "16:9" },
  { name: "YouTube Channel Banner", category: "video", width: 2560, height: 1440, badge: "2560×1440", aspectRatio: "16:9" },
  { name: "TikTok / Shorts Cover", category: "video", width: 1080, height: 1920, badge: "1080×1920", aspectRatio: "9:16" },
  { name: "Twitch Banner", category: "video", width: 1200, height: 480, badge: "1200×480", aspectRatio: "5:2" },

  // Web & Business
  { name: "X (Twitter) Header", category: "professional", width: 1500, height: 500, badge: "1500×500", aspectRatio: "3:1" },
  { name: "X (Twitter) In-Stream", category: "professional", width: 1200, height: 675, badge: "1200×675", aspectRatio: "16:9" },
  { name: "LinkedIn Cover Banner", category: "professional", width: 1584, height: 396, badge: "1584×396", aspectRatio: "4:1" },
  { name: "LinkedIn Post Image", category: "professional", width: 1200, height: 627, badge: "1200×627", aspectRatio: "1.91:1" },
  { name: "Favicon / App Icon", category: "professional", width: 512, height: 512, badge: "512×512", aspectRatio: "1:1" },

  // Displays & Wallpapers
  { name: "Full HD 1080p", category: "display", width: 1920, height: 1080, badge: "1920×1080", aspectRatio: "16:9" },
  { name: "Quad HD 1440p", category: "display", width: 2560, height: 1440, badge: "2560×1440", aspectRatio: "16:9" },
  { name: "4K Ultra HD", category: "display", width: 3840, height: 2160, badge: "3840×2160", aspectRatio: "16:9" },
  { name: "Mobile Phone Wallpaper", category: "display", width: 1170, height: 2532, badge: "1170×2532", aspectRatio: "9:19.5" },

  // E-Commerce
  { name: "Amazon Product Image", category: "ecommerce", width: 2000, height: 2000, badge: "2000×2000", aspectRatio: "1:1" },
  { name: "Shopify Standard Product", category: "ecommerce", width: 1024, height: 1024, badge: "1024×1024", aspectRatio: "1:1" },
  { name: "Etsy Listing Photo", category: "ecommerce", width: 2000, height: 1600, badge: "2000×1600", aspectRatio: "5:4" },
  { name: "eBay Product Photo", category: "ecommerce", width: 1600, height: 1600, badge: "1600×1600", aspectRatio: "1:1" },
]

const percentagePresets = [
  { label: "25% (Quarter)", value: 25 },
  { label: "50% (Half)", value: 50 },
  { label: "75%", value: 75 },
  { label: "125%", value: 125 },
  { label: "150%", value: 150 },
  { label: "200% (2x)", value: 200 },
]

let avifSupportedCache: boolean | null = null

function getAvifSnapshot(): boolean {
  if (typeof window === "undefined") return false
  if (avifSupportedCache === null) {
    try {
      const canvas = document.createElement("canvas")
      canvas.width = 1
      canvas.height = 1
      avifSupportedCache = canvas.toDataURL("image/avif").startsWith("data:image/avif")
    } catch {
      avifSupportedCache = false
    }
  }
  return avifSupportedCache
}

const subscribeNoop = () => () => {}
const getServerSnapshotFalse = () => false

export function ImageResizerTool() {
  const [images, setImages] = useState<ImageItem[]>([])
  const [resizedImages, setResizedImages] = useState<ResizedImage[]>([])
  const [compareModalImage, setCompareModalImage] = useState<ResizedImage | null>(null)
  const [resizeType, setResizeType] = useState<ResizeType>("dimensions")
  const [scalePercent, setScalePercent] = useState(50)
  const [selectedCategory, setSelectedCategory] = useState<PlatformTemplateCategory>("social")
  const [activeRatioId, setActiveRatioId] = useState<string | null>(null)
  const [activeTemplateName, setActiveTemplateName] = useState<string | null>(null)
  const [width, setWidth] = useState("1080")
  const [height, setHeight] = useState("1080")
  const [lockAspectRatio, setLockAspectRatio] = useState(true)
  const [resizeMode, setResizeMode] = useState<ResizeMode>("contain")
  const [scalingAlgorithm, setScalingAlgorithm] = useState<ScalingAlgorithm>("bicubic")
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("image/webp")
  const [webpLossless, setWebpLossless] = useState(false)
  const hasAvifSupport = useSyncExternalStore(subscribeNoop, getAvifSnapshot, getServerSnapshotFalse)
  const [quality, setQuality] = useState(0.9)
  const [background, setBackground] = useState("#ffffff")
  const [isResizing, setIsResizing] = useState(false)
  const [isZipping, setIsZipping] = useState(false)
  const [zipFileName, setZipFileName] = useState("resized-images")
  const [progress, setProgress] = useState<ProgressState | null>(null)
  const [message, setMessage] = useState("Choose images, set a size, then resize them locally.")

  const activeUrlsRef = useRef<Set<string>>(new Set())
  const abortRef = useRef(false)

  function trackUrl(url: string) {
    activeUrlsRef.current.add(url)
    return url
  }

  function revokeUrl(url: string) {
    activeUrlsRef.current.delete(url)
    URL.revokeObjectURL(url)
  }

  useEffect(() => {
    const urls = activeUrlsRef.current
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url))
      urls.clear()
    }
  }, [])

  const selectedSize = useMemo(
    () => images.reduce((sum, image) => sum + image.file.size, 0),
    [images],
  )
  const outputSize = useMemo(
    () => resizedImages.reduce((sum, image) => sum + image.size, 0),
    [resizedImages],
  )

  const totalOriginalSize = useMemo(
    () => resizedImages.reduce((sum, image) => sum + image.originalSize, 0),
    [resizedImages],
  )

  const netSavingsBytes = totalOriginalSize - outputSize
  const netSavingsPercent =
    totalOriginalSize > 0
      ? Math.round((Math.abs(netSavingsBytes) / totalOriginalSize) * 100)
      : 0

  const totalInputPixels = useMemo(
    () => resizedImages.reduce((sum, image) => sum + image.originalWidth * image.originalHeight, 0),
    [resizedImages],
  )
  const totalOutputPixels = useMemo(
    () => resizedImages.reduce((sum, image) => sum + image.width * image.height, 0),
    [resizedImages],
  )
  const netPixelChangePercent =
    totalInputPixels > 0
      ? Math.round((Math.abs(totalInputPixels - totalOutputPixels) / totalInputPixels) * 100)
      : 0

  const currentModalIndex = compareModalImage
    ? resizedImages.findIndex((img) => img.id === compareModalImage.id)
    : -1
  const hasPrevModal = currentModalIndex > 0
  const hasNextModal = currentModalIndex >= 0 && currentModalIndex < resizedImages.length - 1

  const handlePrevModal = useCallback(() => {
    if (currentModalIndex > 0) {
      setCompareModalImage(resizedImages[currentModalIndex - 1])
    }
  }, [currentModalIndex, resizedImages])

  const handleNextModal = useCallback(() => {
    if (currentModalIndex >= 0 && currentModalIndex < resizedImages.length - 1) {
      setCompareModalImage(resizedImages[currentModalIndex + 1])
    }
  }, [currentModalIndex, resizedImages])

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
      url: trackUrl(URL.createObjectURL(file)),
    }))

    setImages((currentImages) => [...currentImages, ...nextImages])
    clearResizedImages()
    setMessage(`${selectedFiles.length} image${selectedFiles.length === 1 ? "" : "s"} added.`)
    event.target.value = ""
  }

  function removeImage(id: string) {
    setImages((currentImages) => {
      const image = currentImages.find((item) => item.id === id)
      if (image) {
        revokeUrl(image.url)
      }

      return currentImages.filter((item) => item.id !== id)
    })
    clearResizedImages()
  }

  function clearImages() {
    images.forEach((image) => revokeUrl(image.url))
    setImages([])
    setCompareModalImage(null)
    clearResizedImages()
    setMessage("Selection cleared.")
  }

  function clearResizedImages() {
    setCompareModalImage(null)
    setResizedImages((currentImages) => {
      currentImages.forEach((image) => revokeUrl(image.url))
      return []
    })
  }

  function applyAspectRatio(preset: AspectRatioPreset) {
    setActiveRatioId(preset.id)
    setActiveTemplateName(null)
    setLockAspectRatio(true)

    const currentW = parseSize(width) || 1080
    const nextH = Math.max(1, Math.round(currentW / preset.ratio))
    setHeight(String(nextH))
    clearResizedImages()
  }

  function applyTemplate(template: PlatformTemplate) {
    setActiveTemplateName(template.name)
    setActiveRatioId(null)
    setLockAspectRatio(true)
    setWidth(String(template.width))
    setHeight(String(template.height))
    clearResizedImages()
  }

  function updateWidth(nextWidth: string) {
    setWidth(nextWidth)
    setActiveTemplateName(null)

    if (lockAspectRatio) {
      const currentWidth = parseSize(width)
      const currentHeight = parseSize(height)
      const numericWidth = parseSize(nextWidth)

      if (currentWidth && currentHeight && numericWidth) {
        setHeight(String(Math.max(1, Math.round((numericWidth * currentHeight) / currentWidth))))
      }
    }

    clearResizedImages()
  }

  function updateHeight(nextHeight: string) {
    setHeight(nextHeight)
    setActiveTemplateName(null)

    if (lockAspectRatio) {
      const currentWidth = parseSize(width)
      const currentHeight = parseSize(height)
      const numericHeight = parseSize(nextHeight)

      if (currentWidth && currentHeight && numericHeight) {
        setWidth(String(Math.max(1, Math.round((numericHeight * currentWidth) / currentHeight))))
      }
    }

    clearResizedImages()
  }

  function cancelResizing() {
    abortRef.current = true
    setMessage("Stopping resizing queue...")
  }

  async function resizeImages() {
    if (images.length === 0) {
      setMessage("Add images before resizing.")
      return
    }

    let targetWidth = 0
    let targetHeight = 0

    if (resizeType === "dimensions") {
      targetWidth = parseSize(width)
      targetHeight = parseSize(height)

      if (!targetWidth || !targetHeight) {
        setMessage("Enter a valid width and height.")
        return
      }
    } else {
      if (!scalePercent || scalePercent <= 0 || scalePercent > 1000) {
        setMessage("Enter a scaling percentage between 1% and 1000%.")
        return
      }
    }

    abortRef.current = false
    setIsResizing(true)
    clearResizedImages()

    const total = images.length
    const results: ResizedImage[] = []
    let failedCount = 0

    setProgress({
      current: 1,
      total,
      percent: 0,
      activeName: images[0]?.file.name ?? "",
    })
    setMessage(`Starting sequential resizing for ${total} image${total === 1 ? "" : "s"}...`)

    try {
      const selectedFormat = formatOptions.find((format) => format.value === outputFormat) ?? formatOptions[0]

      for (let i = 0; i < total; i++) {
        if (abortRef.current) {
          setMessage(`Resizing stopped by user. ${results.length} of ${total} images resized.`)
          break
        }

        const image = images[i]
        const currentNum = i + 1
        const percent = Math.round((i / total) * 100)

        setProgress({
          current: currentNum,
          total,
          percent,
          activeName: image.file.name,
        })

        // Yield execution to browser main thread so UI stays 100% responsive and cancel clicks register immediately
        await new Promise((resolve) => setTimeout(resolve, 0))

        if (abortRef.current) {
          setMessage(`Resizing stopped by user. ${results.length} of ${total} images resized.`)
          break
        }

        try {
          const resized = await resizeImage({
            file: image.file,
            originalUrl: image.url,
            resizeType,
            targetWidth,
            targetHeight,
            scalePercent,
            resizeMode,
            scalingAlgorithm,
            outputFormat: selectedFormat.value,
            extension: selectedFormat.extension,
            quality,
            background,
            webpLossless,
            trackUrl,
          })
          results.push(resized)
          // Live progressive update so resized images appear as soon as each finishes
          setResizedImages([...results])
        } catch (err) {
          failedCount++
          console.warn(`Failed to resize image ${image.file.name}:`, err)
        }

        const completedPercent = Math.round((currentNum / total) * 100)
        setProgress({
          current: currentNum,
          total,
          percent: completedPercent,
          activeName: image.file.name,
        })
      }

      if (!abortRef.current) {
        if (failedCount > 0) {
          setMessage(
            `Resized ${results.length} of ${total} images. (${failedCount} file${failedCount === 1 ? "" : "s"} could not be decoded).`,
          )
        } else {
          setMessage(
            `Successfully resized all ${results.length} image${results.length === 1 ? "" : "s"}. Ready to download!`,
          )
        }
      }
    } catch (error) {
      console.error("Image resize failed", error)
      setMessage("Something went wrong while resizing. Try a different image file.")
    } finally {
      setIsResizing(false)
      setProgress(null)
    }
  }

  function downloadImage(image: ResizedImage) {
    const link = document.createElement("a")
    link.href = image.url
    link.download = image.fileName
    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  function downloadAll() {
    if (resizedImages.length === 0) return
    resizedImages.forEach((image, index) => {
      setTimeout(() => {
        downloadImage(image)
      }, index * 200)
    })
  }

  async function downloadAllAsZip() {
    if (resizedImages.length === 0 || isZipping) return
    setIsZipping(true)
    setMessage("Packaging resized images into ZIP...")

    try {
      const zip = new JSZip()
      const usedNames = new Set<string>()

      for (const item of resizedImages) {
        let name = item.fileName
        if (usedNames.has(name.toLowerCase())) {
          let counter = 2
          const dotIndex = name.lastIndexOf(".")
          const base = dotIndex === -1 ? name : name.slice(0, dotIndex)
          const ext = dotIndex === -1 ? "" : name.slice(dotIndex)
          while (usedNames.has(`${base}-${counter}${ext}`.toLowerCase())) {
            counter++
          }
          name = `${base}-${counter}${ext}`
        }
        usedNames.add(name.toLowerCase())
        zip.file(name, item.blob)
      }

      const zipBlob = await zip.generateAsync({
        type: "blob",
        compression: "DEFLATE",
        compressionOptions: { level: 6 },
      })

      const baseName = zipFileName.trim() || "resized-images"
      const cleanName = baseName.replace(/\.zip$/i, "")
      const downloadUrl = URL.createObjectURL(zipBlob)
      const link = document.createElement("a")
      link.href = downloadUrl
      link.download = `${cleanName}.zip`
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(downloadUrl), 45000)

      setMessage(`Downloaded "${cleanName}.zip" containing ${resizedImages.length} image${resizedImages.length === 1 ? "" : "s"}.`)
    } catch (err) {
      console.error("Failed to generate ZIP", err)
      setMessage("Could not create ZIP archive. Try downloading files individually.")
    } finally {
      setIsZipping(false)
    }
  }

  return (
    <>
        <ToolPanel>
          <ToolIntro eyebrow="Local tool" title="Image Resizer">
            Resize one or more images in your browser with aspect-ratio, crop, fit, quality, and
            format controls.
          </ToolIntro>

          <FilePicker
            className="mt-6"
            label="Choose images"
            description="Select or drag & drop JPG, PNG, WebP, GIF, or BMP images"
            accept="image/*"
            multiple
            onChange={handleFiles}
          />

          {/* Mode Switcher: Exact Dimensions vs Percentage Scaling */}
          <div className="mt-6">
            <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-700)]">
              Resize Mode
            </span>
            <div className="mt-2 grid grid-cols-2 gap-2 rounded-2xl bg-[var(--ink-900)]/5 p-1.5 border border-[var(--ink-900)]/10">
              <button
                type="button"
                onClick={() => {
                  setResizeType("dimensions")
                  clearResizedImages()
                }}
                disabled={isResizing}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition ${
                  resizeType === "dimensions"
                    ? "bg-white text-[var(--ink-900)] shadow-sm"
                    : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
                }`}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                </svg>
                Exact Pixels (px)
              </button>
              <button
                type="button"
                onClick={() => {
                  setResizeType("percentage")
                  clearResizedImages()
                }}
                disabled={isResizing}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition ${
                  resizeType === "percentage"
                    ? "bg-white text-[var(--ink-900)] shadow-sm"
                    : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
                }`}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Percentage (%)
              </button>
            </div>
          </div>

          {resizeType === "dimensions" ? (
            <>
              {/* Smart Aspect Ratio Presets */}
              <div className="mt-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--ink-700)]">
                    Smart Aspect Ratio
                  </span>
                  {activeRatioId ? (
                    <span className="rounded-full bg-[var(--accent-rust)]/10 px-2 py-0.5 text-[11px] font-medium text-[var(--accent-rust)]">
                      Locked to {activeRatioId}
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ASPECT_RATIO_PRESETS.map((preset) => {
                    const isSelected = activeRatioId === preset.id
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyAspectRatio(preset)}
                        disabled={isResizing}
                        className={`rounded-full border px-3 py-1 text-xs transition ${
                          isSelected
                            ? "border-[var(--accent-rust)] bg-[var(--accent-rust)] text-white shadow-sm font-semibold"
                            : "border-[var(--ink-900)]/10 bg-[var(--page-cream)] text-[var(--ink-700)] hover:bg-white hover:border-[var(--ink-900)]/20"
                        }`}
                        title={preset.description}
                      >
                        {preset.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Categorized Platform Templates */}
              <div className="mt-5 rounded-2xl border border-[var(--ink-900)]/10 bg-[var(--page-cream)]/40 p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--ink-800)]">
                    Platform Templates
                  </span>
                  {activeTemplateName ? (
                    <span className="truncate max-w-[180px] rounded-full bg-[var(--ink-900)] px-2 py-0.5 text-[10px] font-medium text-white shadow-xs">
                      {activeTemplateName}
                    </span>
                  ) : null}
                </div>

                {/* Category Navigation Pills */}
                <div className="flex flex-wrap gap-1 border-b border-[var(--ink-900)]/8 pb-2">
                  {PLATFORM_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      disabled={isResizing}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                        selectedCategory === cat.id
                          ? "bg-[var(--ink-900)] text-white shadow-xs font-semibold"
                          : "bg-white/80 text-[var(--ink-700)] hover:bg-white hover:text-[var(--ink-900)] border border-[var(--ink-900)]/5"
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* Templates in Active Category */}
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  {PLATFORM_TEMPLATES.filter((tpl) => tpl.category === selectedCategory).map((template) => {
                    const isSelected = activeTemplateName === template.name
                    return (
                      <button
                        key={template.name}
                        type="button"
                        onClick={() => applyTemplate(template)}
                        disabled={isResizing}
                        className={`flex flex-col items-start rounded-xl border p-2 text-left transition ${
                          isSelected
                            ? "border-[var(--accent-rust)] bg-white ring-1.5 ring-[var(--accent-rust)] shadow-xs"
                            : "border-[var(--ink-900)]/8 bg-white/90 hover:bg-white hover:border-[var(--ink-900)]/20 shadow-xs"
                        }`}
                      >
                        <span className="truncate text-[11px] font-semibold text-[var(--ink-900)] w-full">
                          {template.name}
                        </span>
                        <div className="mt-1 flex items-center justify-between w-full text-[10px] text-[var(--ink-700)]/80">
                          <span className="font-mono">{template.badge}</span>
                          <span className="font-semibold text-[var(--accent-rust)]">{template.aspectRatio}</span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <NumberField min="1" id="resize-width" label="Width (px)" value={width} onChange={updateWidth} />
                <NumberField min="1" id="resize-height" label="Height (px)" value={height} onChange={updateHeight} />
              </div>

              <label className="mt-4 flex items-center gap-3 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={lockAspectRatio}
                  onChange={(event) => setLockAspectRatio(event.target.checked)}
                  className="h-4 w-4 accent-[var(--accent-rust)]"
                />
                Lock aspect ratio while editing dimensions
              </label>

              <div className="mt-5">
                <label htmlFor="resize-mode" className="block text-sm font-medium">
                  Fit & Crop Behavior
                </label>
                <select
                  id="resize-mode"
                  value={resizeMode}
                  onChange={(event) => {
                    setResizeMode(event.target.value as ResizeMode)
                    clearResizedImages()
                  }}
                  className="mt-2 w-full rounded-2xl border border-[var(--ink-900)]/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent-rust)]"
                >
                  <option value="contain">Fit inside canvas (preserve all)</option>
                  <option value="cover">Fill canvas and crop overflow</option>
                  <option value="stretch">Stretch to exact dimensions</option>
                </select>
              </div>
            </>
          ) : (
            <div className="mt-5 space-y-4">
              <div>
                <span className="block text-xs font-semibold text-[var(--ink-700)]">
                  Quick Percentage Presets
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {percentagePresets.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => {
                        setScalePercent(preset.value)
                        clearResizedImages()
                      }}
                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                        scalePercent === preset.value
                          ? "border-[var(--accent-rust)] bg-[var(--accent-rust)] text-white shadow-sm"
                          : "border-[var(--ink-900)]/10 bg-[var(--page-cream)] text-[var(--ink-700)] hover:bg-white"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--ink-900)]/10 bg-[var(--page-cream)]/50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label htmlFor="scale-percent-input" className="text-xs font-semibold text-[var(--ink-800)]">
                    Scale Factor
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      id="scale-percent-input"
                      type="number"
                      min="1"
                      max="1000"
                      value={scalePercent}
                      onChange={(e) => {
                        const val = Number(e.target.value)
                        if (Number.isFinite(val) && val > 0) {
                          setScalePercent(Math.min(1000, Math.floor(val)))
                          clearResizedImages()
                        }
                      }}
                      className="w-20 rounded-xl border border-[var(--ink-900)]/15 bg-white px-3 py-1.5 text-right font-mono text-sm font-semibold outline-none focus:border-[var(--accent-rust)]"
                    />
                    <span className="font-semibold text-sm text-[var(--ink-900)]">%</span>
                  </div>
                </div>

                <input
                  type="range"
                  min="5"
                  max="200"
                  step="1"
                  value={Math.min(scalePercent, 200)}
                  onChange={(e) => {
                    setScalePercent(Number(e.target.value))
                    clearResizedImages()
                  }}
                  className="w-full accent-[var(--accent-rust)]"
                />

                <div className="flex justify-between text-[11px] font-mono text-[var(--ink-700)]/70">
                  <span>5% (Tiny)</span>
                  <span>50% (Half)</span>
                  <span>100% (Original)</span>
                  <span>150%</span>
                  <span>200% (2x)</span>
                </div>

                <p className="text-xs text-[var(--ink-700)]/80">
                  {scalePercent < 100
                    ? `Scales all images down to ${scalePercent}% of their original resolution while keeping their natural aspect ratios intact.`
                    : scalePercent === 100
                    ? "Preserves 100% original dimensions (useful for format conversion or quality compression without resizing)."
                    : `Upscales all images by ${scalePercent}%, proportionally enlarging original width and height.`}
                </p>
              </div>
            </div>
          )}

          {/* Resampling Quality / Scaling Algorithm */}
          <div className="mt-6">
            <div className="flex items-center justify-between gap-2">
              <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-700)]">
                Resampling Algorithm
              </span>
              <span className="shrink-0 text-[11px] font-medium text-[var(--accent-rust)]">
                {SCALING_ALGORITHMS.find((a) => a.id === scalingAlgorithm)?.badge}
              </span>
            </div>

            <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {SCALING_ALGORITHMS.map((algo) => {
                const isSelected = scalingAlgorithm === algo.id
                return (
                  <button
                    key={algo.id}
                    type="button"
                    onClick={() => {
                      setScalingAlgorithm(algo.id)
                      clearResizedImages()
                    }}
                    disabled={isResizing}
                    className={`group flex flex-col justify-between rounded-2xl border p-3 text-left transition ${
                      isSelected
                        ? "border-[var(--accent-rust)] bg-white ring-2 ring-[var(--accent-rust)]/25 shadow-xs"
                        : "border-[var(--ink-900)]/8 bg-[var(--page-cream)]/50 hover:bg-white hover:border-[var(--ink-900)]/20"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full min-w-0">
                      <span className="truncate text-xs font-bold text-[var(--ink-900)]" title={algo.label}>
                        {algo.label}
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          isSelected
                            ? "bg-[var(--accent-rust)] text-white"
                            : algo.id === "nearest"
                            ? "bg-purple-100 text-purple-800"
                            : algo.id === "lanczos"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-[var(--ink-900)]/10 text-[var(--ink-800)]"
                        }`}
                      >
                        {algo.badge}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-[var(--ink-700)] break-words">
                      {algo.bestFor}
                    </p>
                  </button>
                )
              })}
            </div>

            {/* Informative Tip based on active algorithm */}
            <div className="mt-2.5 rounded-xl border border-[var(--ink-900)]/8 bg-white/70 p-3 text-[11px] text-[var(--ink-700)]">
              {scalingAlgorithm === "nearest" ? (
                <div className="flex items-start gap-2 min-w-0">
                  <span className="font-bold shrink-0 text-purple-950">✨ Nearest Neighbor:</span>
                  <span className="min-w-0 break-words leading-relaxed text-purple-950">
                    Disables interpolation blur completely. Preserves crisp, pixel-perfect boundaries for pixel art, retro sprites, UI screenshots, and favicons.
                  </span>
                </div>
              ) : scalingAlgorithm === "lanczos" ? (
                <div className="flex items-start gap-2 min-w-0">
                  <span className="font-bold shrink-0 text-blue-950">⚡ Lanczos Stepped:</span>
                  <span className="min-w-0 break-words leading-relaxed text-blue-950">
                    Iterative 50% multi-pass downscaling. Eliminates moiré patterns and texture shimmer when downscaling high-resolution camera photos.
                  </span>
                </div>
              ) : scalingAlgorithm === "bicubic" ? (
                <div className="flex items-start gap-2 min-w-0">
                  <span className="font-bold shrink-0 text-[var(--ink-900)]">✦ Bicubic Smooth:</span>
                  <span className="min-w-0 break-words leading-relaxed text-[var(--ink-800)]">
                    Calculates 4×4 pixel neighborhood curves. Ideal for portraits, natural landscapes, smooth gradients, and general web publishing.
                  </span>
                </div>
              ) : (
                <div className="flex items-start gap-2 min-w-0">
                  <span className="font-bold shrink-0 text-[var(--ink-900)]">✦ Bilinear Medium:</span>
                  <span className="min-w-0 break-words leading-relaxed text-[var(--ink-800)]">
                    Standard 2×2 bilinear smoothing. Fast, lightweight, and balanced for simple illustrations and diagrams.
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between">
              <label htmlFor="format" className="block text-sm font-medium">
                Output format
              </label>
              {hasAvifSupport ? (
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                  AVIF Supported
                </span>
              ) : null}
            </div>
            <select
              id="format"
              value={outputFormat}
              onChange={(event) => {
                setOutputFormat(event.target.value as OutputFormat)
                clearResizedImages()
              }}
              className="mt-2 w-full rounded-2xl border border-[var(--ink-900)]/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent-rust)]"
            >
              {formatOptions.map((format) => {
                const isSupported = format.value === "image/avif" ? hasAvifSupport : true
                return (
                  <option key={format.value} value={format.value} disabled={!isSupported}>
                    {format.label} {!isSupported ? "(Browser unsupported)" : ""}
                  </option>
                )
              })}
            </select>
          </div>

          {outputFormat === "image/webp" ? (
            <div className="mt-4 rounded-2xl border border-[var(--ink-900)]/8 bg-[var(--page-cream)]/70 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="block text-xs font-semibold text-[var(--ink-900)]">
                    WebP Compression Mode
                  </span>
                  <span className="text-[11px] text-[var(--ink-700)]/80">
                    {webpLossless
                      ? "Lossless: 100% pixel fidelity, ~26% smaller than PNG"
                      : "Lossy: Adjustable quality slider for smaller size"}
                  </span>
                </div>
                <div className="flex shrink-0 rounded-xl border border-[var(--ink-900)]/10 bg-white p-0.5 shadow-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setWebpLossless(false)
                      clearResizedImages()
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      !webpLossless
                        ? "bg-[var(--ink-900)] text-white shadow"
                        : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
                    }`}
                  >
                    Lossy
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWebpLossless(true)
                      clearResizedImages()
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      webpLossless
                        ? "bg-[var(--ink-900)] text-white shadow"
                        : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
                    }`}
                  >
                    Lossless
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="quality" className="block text-sm font-medium">
                Quality: {Math.round(quality * 100)}%
              </label>
              {outputFormat === "image/avif" ? (
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                  Next-Gen Ultra Compression
                </span>
              ) : null}
            </div>
            <input
              id="quality"
              type="range"
              min="0.45"
              max="1"
              step="0.01"
              value={quality}
              disabled={outputFormat === "image/png" || (outputFormat === "image/webp" && webpLossless)}
              onChange={(event) => {
                setQuality(Number(event.target.value))
                clearResizedImages()
              }}
              className="w-full accent-[var(--accent-rust)] disabled:opacity-40"
            />
            {outputFormat === "image/png" ? (
              <p className="text-xs text-[var(--ink-700)]/72">PNG output ignores quality because it is naturally lossless.</p>
            ) : outputFormat === "image/webp" && webpLossless ? (
              <p className="text-xs text-[var(--ink-700)]/72">Lossless WebP preserves 100% pixel fidelity with alpha transparency.</p>
            ) : outputFormat === "image/avif" ? (
              <p className="text-xs text-emerald-700">Next-gen AVIF delivers up to 50% smaller files than JPG at equivalent visual quality.</p>
            ) : (
              <p className="text-xs text-[var(--ink-700)]/72">Lower values reduce file size; higher values preserve fine detail.</p>
            )}
          </div>

          {(resizeType === "dimensions" && resizeMode === "contain") || outputFormat === "image/jpeg" ? (
            <label htmlFor="background" className="mt-6 block text-sm font-medium">
              Background color {outputFormat === "image/jpeg" ? "(JPEG non-transparent matte)" : ""}
              <input
                id="background"
                type="color"
                value={background}
                onChange={(event) => {
                  setBackground(event.target.value)
                  clearResizedImages()
                }}
                className="mt-2 h-11 w-full rounded-xl border border-[var(--ink-900)]/10 bg-white p-1"
              />
            </label>
          ) : null}

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {isResizing ? (
              <button
                type="button"
                onClick={cancelResizing}
                className="rounded-full bg-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700"
              >
                Cancel Resizing ({progress?.percent ?? 0}%)
              </button>
            ) : (
              <button
                type="button"
                onClick={resizeImages}
                disabled={images.length === 0}
                className="rounded-full bg-[var(--ink-900)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--ink-800)] disabled:cursor-not-allowed disabled:opacity-45"
              >
                Resize Images
              </button>
            )}
            <button
              type="button"
              onClick={clearImages}
              disabled={images.length === 0 || isResizing}
              className="rounded-full border border-[var(--ink-900)]/10 bg-white px-5 py-3 text-sm font-semibold text-[var(--ink-800)] transition hover:border-[var(--ink-900)]/25 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Clear
            </button>
          </div>

          {isResizing && progress ? (
            <div className="mt-6 rounded-2xl border border-[var(--ink-900)]/10 bg-white p-4 shadow-sm animate-in fade-in duration-200">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--ink-900)]">
                <span className="flex items-center gap-2">
                  <span className="inline-block h-2 w-2 rounded-full bg-[var(--accent-rust)] animate-ping" />
                  Resizing {progress.current} of {progress.total}
                </span>
                <span className="font-mono text-[var(--accent-rust)]">{progress.percent}%</span>
              </div>
              <p className="mt-1.5 truncate text-xs text-[var(--ink-700)]/75">
                {progress.activeName}
              </p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--ink-900)]/8">
                <div
                  className="h-full rounded-full bg-[var(--accent-rust)] transition-all duration-300 ease-out"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
            </div>
          ) : null}

          <div role="status" aria-live="polite">
            <InfoBox className="mt-6">{message}</InfoBox>
          </div>
        </ToolPanel>

        <div className="space-y-6">
          <ToolPanel>
            <PanelHeader eyebrow="Input" title="Selected Images" badge={`${images.length} files / ${formatBytes(selectedSize)}`} />

            {images.length === 0 ? (
              <div className="mt-6 rounded-[1.4rem] border border-dashed border-[var(--ink-900)]/12 bg-[var(--page-cream)] p-8 text-center text-sm text-[var(--ink-700)]">
                Your selected images will appear here before resizing.
              </div>
            ) : (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {images.map((image) => (
                  <ImageCard
                    key={image.id}
                    imageUrl={image.url}
                    title={image.file.name}
                    subtitle={formatBytes(image.file.size)}
                    actionLabel="Remove"
                    onAction={() => removeImage(image.id)}
                    disabled={isResizing}
                  />
                ))}
              </div>
            )}
          </ToolPanel>

          <ToolPanel>
            <PanelHeader
              eyebrow="Output"
              title="Resized Images"
              badge={`${resizedImages.length} files / ${formatBytes(outputSize)}${
                resizedImages.length > 0
                  ? netSavingsBytes > 0
                    ? ` (-${netSavingsPercent}%)`
                    : netSavingsBytes < 0
                    ? ` (+${netSavingsPercent}%)`
                    : ""
                  : ""
              }`}
            />

            {resizedImages.length > 0 ? (
              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5 rounded-2xl border border-[var(--ink-900)]/8 bg-white p-3 shadow-sm sm:gap-3 sm:p-4">
                <div className="rounded-xl bg-[var(--page-cream)]/70 p-2.5 sm:p-3">
                  <span className="block text-[11px] font-medium text-[var(--ink-700)]/75">Original Total</span>
                  <span className="mt-0.5 block font-mono text-xs sm:text-sm font-semibold text-[var(--ink-900)]">
                    {formatBytes(totalOriginalSize)}
                  </span>
                </div>
                <div className="rounded-xl bg-[var(--page-cream)]/70 p-2.5 sm:p-3">
                  <span className="block text-[11px] font-medium text-[var(--ink-700)]/75">Resized Total</span>
                  <span className="mt-0.5 block font-mono text-xs sm:text-sm font-semibold text-[var(--ink-900)]">
                    {formatBytes(outputSize)}
                  </span>
                </div>
                <div
                  className={`rounded-xl p-2.5 sm:p-3 border ${
                    netSavingsBytes > 0
                      ? "bg-emerald-50/90 border-emerald-200 text-emerald-950"
                      : netSavingsBytes < 0
                      ? "bg-amber-50/90 border-amber-200 text-amber-950"
                      : "bg-[var(--page-cream)]/70 border-[var(--ink-900)]/8 text-[var(--ink-900)]"
                  }`}
                >
                  <span
                    className={`block text-[11px] font-semibold ${
                      netSavingsBytes >= 0 ? "text-emerald-800" : "text-amber-800"
                    }`}
                  >
                    {netSavingsBytes >= 0 ? "Net Space Saved" : "Size Increase"}
                  </span>
                  <div className="mt-0.5 flex flex-wrap items-baseline gap-1 font-mono text-xs sm:text-sm font-bold">
                    <span className={netSavingsBytes >= 0 ? "text-emerald-700" : "text-amber-700"}>
                      {netSavingsBytes >= 0 ? `-${formatBytes(netSavingsBytes)}` : `+${formatBytes(Math.abs(netSavingsBytes))}`}
                    </span>
                    <span
                      className={`text-[10px] sm:text-[11px] font-medium ${
                        netSavingsBytes >= 0 ? "text-emerald-700" : "text-amber-700"
                      }`}
                    >
                      ({netSavingsBytes >= 0 ? `-${netSavingsPercent}%` : `+${netSavingsPercent}%`})
                    </span>
                  </div>
                </div>
                <div className="rounded-xl bg-[var(--page-cream)]/70 p-2.5 sm:p-3">
                  <span className="block text-[11px] font-medium text-[var(--ink-700)]/75">Pixel Delta</span>
                  <span className="mt-0.5 flex flex-wrap items-baseline gap-1 font-mono text-xs sm:text-sm font-semibold text-[var(--ink-900)]">
                    <span
                      className={
                        totalOutputPixels < totalInputPixels
                          ? "text-emerald-700 font-bold"
                          : totalOutputPixels > totalInputPixels
                          ? "text-amber-700 font-bold"
                          : ""
                      }
                    >
                      {totalOutputPixels < totalInputPixels
                        ? `↓ -${netPixelChangePercent}%`
                        : totalOutputPixels > totalInputPixels
                        ? `↑ +${netPixelChangePercent}%`
                        : "0%"}
                    </span>
                    <span className="text-[10px] text-[var(--ink-700)]/70 font-normal">pixels</span>
                  </span>
                </div>
              </div>
            ) : null}

            {resizedImages.length > 0 ? (
              <div className="mt-6 rounded-2xl border border-[var(--ink-900)]/10 bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex-1">
                    <label htmlFor="zip-name" className="block text-xs font-semibold text-[var(--ink-800)] mb-1">
                      Archive File Name
                    </label>
                    <div className="relative flex items-center max-w-xs">
                      <input
                        id="zip-name"
                        type="text"
                        value={zipFileName}
                        onChange={(e) => setZipFileName(e.target.value)}
                        placeholder="resized-images"
                        disabled={isZipping || isResizing}
                        className="w-full rounded-xl border border-[var(--ink-900)]/12 bg-[var(--page-cream)]/50 px-3.5 py-2 pr-14 text-sm font-medium outline-none transition focus:border-[var(--accent-rust)]"
                      />
                      <span className="pointer-events-none absolute right-3 rounded bg-[var(--ink-900)]/8 px-1.5 py-0.5 text-xs font-mono font-medium text-[var(--ink-700)]">
                        .zip
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={downloadAllAsZip}
                      disabled={isZipping || isResizing}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--ink-900)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--ink-800)] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <DownloadIcon className="h-4 w-4" />
                      {isZipping ? "Creating ZIP..." : "Download All (ZIP)"}
                    </button>
                    {resizedImages.length > 1 ? (
                      <button
                        type="button"
                        onClick={downloadAll}
                        disabled={isZipping || isResizing}
                        title="Download each resized image as a separate file"
                        className="inline-flex items-center justify-center rounded-xl border border-[var(--ink-900)]/15 bg-white px-3 py-2.5 text-xs font-semibold text-[var(--ink-800)] transition hover:bg-[var(--page-cream)] disabled:opacity-50"
                      >
                        Single Files
                      </button>
                    ) : null}
                  </div>
                </div>
                <p className="mt-2 text-xs text-[var(--ink-700)]/70">
                  Downloading as ZIP bundles all {resizedImages.length} files at once and prevents multiple browser download security popups.
                </p>
              </div>
            ) : null}

            {resizedImages.length === 0 ? (
              <div className="mt-6 rounded-[1.4rem] border border-dashed border-[var(--ink-900)]/12 bg-[var(--page-cream)] p-8 text-center text-sm text-[var(--ink-700)]">
                Resized files will appear here with dimension badges, file size savings, and instant download.
              </div>
            ) : (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {resizedImages.map((image) => {
                  const origPixels = image.originalWidth * image.originalHeight
                  const newPixels = image.width * image.height
                  const pixelDiff = newPixels - origPixels
                  const pixelPercent = origPixels > 0 ? Math.round((Math.abs(pixelDiff) / origPixels) * 100) : 0
                  const dimensionBadge =
                    newPixels < origPixels
                      ? `↓ -${pixelPercent}% px`
                      : newPixels > origPixels
                      ? `↑ +${pixelPercent}% px`
                      : "1:1 px"

                  return (
                    <ImageCard
                      key={image.id}
                      imageUrl={image.url}
                      title={image.fileName}
                      badge={image.scalePercent ? `${image.scalePercent}%` : `${image.width}×${image.height}`}
                      dimensionBadge={dimensionBadge}
                      originalDimensions={{ width: image.originalWidth, height: image.originalHeight }}
                      resizedDimensions={{ width: image.width, height: image.height }}
                      originalSize={image.originalSize}
                      resizedSize={image.size}
                      scalingAlgorithm={image.scalingAlgorithm}
                      actionLabel="Download"
                      onAction={() => downloadImage(image)}
                      onCompare={() => setCompareModalImage(image)}
                      disabled={isResizing}
                    />
                  )
                })}
              </div>
            )}
          </ToolPanel>
        </div>

      {compareModalImage ? (
        <ComparisonModal
          image={compareModalImage}
          index={currentModalIndex}
          total={resizedImages.length}
          hasPrev={hasPrevModal}
          hasNext={hasNextModal}
          onPrev={handlePrevModal}
          onNext={handleNextModal}
          onClose={() => setCompareModalImage(null)}
          onDownload={() => downloadImage(compareModalImage)}
        />
      ) : null}
    </>
  )
}

function ImageCard({
  imageUrl,
  title,
  subtitle,
  badge,
  dimensionBadge,
  originalDimensions,
  resizedDimensions,
  originalSize,
  resizedSize,
  scalingAlgorithm,
  actionLabel,
  onAction,
  onCompare,
  disabled = false,
}: {
  imageUrl: string
  title: string
  subtitle?: string
  badge?: string
  dimensionBadge?: string
  originalDimensions?: { width: number; height: number }
  resizedDimensions?: { width: number; height: number }
  originalSize?: number
  resizedSize?: number
  scalingAlgorithm?: ScalingAlgorithm
  actionLabel: string
  onAction: () => void
  onCompare?: () => void
  disabled?: boolean
}) {
  let statsBadge: React.ReactNode = null
  if (originalSize !== undefined && resizedSize !== undefined && originalSize > 0) {
    const diff = resizedSize - originalSize
    const percent = Math.round((Math.abs(diff) / originalSize) * 100)
    if (diff < 0) {
      statsBadge = (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 border border-emerald-200">
          <span>↓ -{percent}%</span>
          <span className="text-[10px] font-normal opacity-80">(-{formatBytes(Math.abs(diff))})</span>
        </span>
      )
    } else if (diff > 0) {
      statsBadge = (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 border border-amber-200">
          <span>↑ +{percent}%</span>
          <span className="text-[10px] font-normal opacity-80">(+{formatBytes(diff)})</span>
        </span>
      )
    } else {
      statsBadge = (
        <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
          0% size change
        </span>
      )
    }
  }

  return (
    <article className="overflow-hidden rounded-[1.4rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)] shadow-sm">
      <div
        className={`relative aspect-[4/3] bg-white ${onCompare ? "cursor-pointer group" : ""}`}
        onClick={onCompare}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={title}
          className="h-full w-full object-contain"
          style={scalingAlgorithm === "nearest" ? { imageRendering: "pixelated" } : undefined}
        />
        {dimensionBadge ? (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] font-mono font-medium text-white shadow-sm backdrop-blur-sm">
            {dimensionBadge}
          </span>
        ) : null}
        {badge ? (
          <span className="absolute top-2.5 right-2.5 rounded-full bg-[var(--ink-900)]/85 px-2.5 py-0.5 text-[11px] font-mono font-medium text-white shadow-sm backdrop-blur-sm">
            {badge}
          </span>
        ) : null}
        {onCompare ? (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition group-hover:opacity-100 backdrop-blur-[1px]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[var(--ink-900)] shadow-md">
              <CompareIcon className="h-3.5 w-3.5" />
              Compare Before / After
            </span>
          </div>
        ) : null}
      </div>
      <div className="space-y-3 p-4">
        <div>
          <p className="truncate text-sm font-semibold text-[var(--ink-900)]" title={title}>
            {title}
          </p>

          {originalDimensions && resizedDimensions ? (
            <div className="mt-2 space-y-1.5 border-t border-[var(--ink-900)]/6 pt-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[var(--ink-700)]/75">
                  {originalDimensions.width}×{originalDimensions.height}
                </span>
                <span className="text-[var(--accent-rust)] font-bold">→</span>
                <span className="font-semibold text-[var(--ink-900)]">
                  {resizedDimensions.width}×{resizedDimensions.height}
                </span>
              </div>
              {originalSize !== undefined && resizedSize !== undefined ? (
                <div className="flex items-center justify-between text-xs font-mono text-[var(--ink-700)]/85 pt-0.5">
                  <span className="line-through opacity-65">{formatBytes(originalSize)}</span>
                  <span className="font-semibold text-[var(--ink-900)]">→ {formatBytes(resizedSize)}</span>
                </div>
              ) : null}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {statsBadge}
                {scalingAlgorithm ? (
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold border ${
                      scalingAlgorithm === "nearest"
                        ? "bg-purple-50 text-purple-700 border-purple-200"
                        : scalingAlgorithm === "lanczos"
                        ? "bg-blue-50 text-blue-700 border-blue-200"
                        : "bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                  >
                    {scalingAlgorithm === "nearest"
                      ? "Nearest Neighbor"
                      : scalingAlgorithm === "lanczos"
                      ? "Lanczos Stepped"
                      : scalingAlgorithm === "bilinear"
                      ? "Bilinear"
                      : "Bicubic Smooth"}
                  </span>
                ) : null}
              </div>
            </div>
          ) : (
            <p className="mt-1 text-xs text-[var(--ink-700)]/75">{subtitle}</p>
          )}
        </div>
        {onCompare ? (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onAction}
              disabled={disabled}
              className="w-full rounded-full bg-[var(--ink-900)] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[var(--ink-800)] disabled:opacity-40"
            >
              {actionLabel}
            </button>
            <button
              type="button"
              onClick={onCompare}
              disabled={disabled}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[var(--ink-900)]/12 bg-white px-3 py-2 text-xs font-semibold text-[var(--ink-800)] transition hover:border-[var(--ink-900)]/30 hover:bg-[var(--page-cream)]/50 disabled:opacity-40"
            >
              <CompareIcon className="h-3.5 w-3.5" />
              Compare
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onAction}
            disabled={disabled}
            className="w-full rounded-full border border-[var(--ink-900)]/10 bg-white px-3 py-2 text-xs font-semibold text-[var(--ink-800)] transition hover:border-[var(--ink-900)]/25 disabled:opacity-40"
          >
            {actionLabel}
          </button>
        )}
      </div>
    </article>
  )
}

function drawWithAlgorithm(
  source: ImageBitmap,
  destCtx: CanvasRenderingContext2D,
  srcW: number,
  srcH: number,
  destX: number,
  destY: number,
  destW: number,
  destH: number,
  algorithm: ScalingAlgorithm,
) {
  if (algorithm === "nearest") {
    destCtx.imageSmoothingEnabled = false
    // @ts-expect-error browser compatibility prefix
    destCtx.mozImageSmoothingEnabled = false
    // @ts-expect-error browser compatibility prefix
    destCtx.webkitImageSmoothingEnabled = false
    // @ts-expect-error browser compatibility prefix
    destCtx.msImageSmoothingEnabled = false
    destCtx.drawImage(source, 0, 0, srcW, srcH, destX, destY, destW, destH)
    return
  }

  if (algorithm === "bilinear") {
    destCtx.imageSmoothingEnabled = true
    destCtx.imageSmoothingQuality = "medium"
    destCtx.drawImage(source, 0, 0, srcW, srcH, destX, destY, destW, destH)
    return
  }

  if (algorithm === "bicubic") {
    destCtx.imageSmoothingEnabled = true
    destCtx.imageSmoothingQuality = "high"
    destCtx.drawImage(source, 0, 0, srcW, srcH, destX, destY, destW, destH)
    return
  }

  // Lanczos: multi-pass iterative 50% stepping downscale
  destCtx.imageSmoothingEnabled = true
  destCtx.imageSmoothingQuality = "high"

  if (srcW > destW * 2 || srcH > destH * 2) {
    let curCanvas = document.createElement("canvas")
    curCanvas.width = srcW
    curCanvas.height = srcH
    let curCtx = curCanvas.getContext("2d")
    if (!curCtx) {
      destCtx.drawImage(source, 0, 0, srcW, srcH, destX, destY, destW, destH)
      return
    }
    curCtx.drawImage(source, 0, 0, srcW, srcH, 0, 0, srcW, srcH)

    let curW = srcW
    let curH = srcH

    while (curW > destW * 2 || curH > destH * 2) {
      const nextW = Math.max(destW, Math.floor(curW / 2))
      const nextH = Math.max(destH, Math.floor(curH / 2))

      const stepCanvas = document.createElement("canvas")
      stepCanvas.width = nextW
      stepCanvas.height = nextH
      const stepCtx = stepCanvas.getContext("2d")
      if (!stepCtx) break

      stepCtx.imageSmoothingEnabled = true
      stepCtx.imageSmoothingQuality = "high"
      stepCtx.drawImage(curCanvas, 0, 0, curW, curH, 0, 0, nextW, nextH)

      curCanvas.width = 0
      curCanvas.height = 0

      curCanvas = stepCanvas
      curCtx = stepCtx
      curW = nextW
      curH = nextH
    }

    destCtx.drawImage(curCanvas, 0, 0, curW, curH, destX, destY, destW, destH)
    curCanvas.width = 0
    curCanvas.height = 0
    return
  }

  destCtx.drawImage(source, 0, 0, srcW, srcH, destX, destY, destW, destH)
}

async function resizeImage({
  file,
  originalUrl,
  resizeType,
  targetWidth,
  targetHeight,
  scalePercent,
  resizeMode,
  scalingAlgorithm,
  outputFormat,
  extension,
  quality,
  background,
  webpLossless,
  trackUrl,
}: {
  file: File
  originalUrl: string
  resizeType: ResizeType
  targetWidth: number
  targetHeight: number
  scalePercent: number
  resizeMode: ResizeMode
  scalingAlgorithm: ScalingAlgorithm
  outputFormat: OutputFormat
  extension: string
  quality: number
  background: string
  webpLossless: boolean
  trackUrl: (url: string) => string
}): Promise<ResizedImage> {
  let bitmap: ImageBitmap | null = null
  let canvas: HTMLCanvasElement | null = null

  try {
    bitmap = await createImageBitmap(file)
    const origWidth = bitmap.width
    const origHeight = bitmap.height

    let finalWidth = targetWidth
    let finalHeight = targetHeight

    if (resizeType === "percentage") {
      const scale = scalePercent / 100
      finalWidth = Math.max(1, Math.round(origWidth * scale))
      finalHeight = Math.max(1, Math.round(origHeight * scale))
    }

    canvas = document.createElement("canvas")
    canvas.width = finalWidth
    canvas.height = finalHeight

    const context = canvas.getContext("2d", { willReadFrequently: false })
    if (!context) {
      throw new Error("Canvas is unavailable")
    }

    if ((resizeType === "dimensions" && resizeMode === "contain") || outputFormat === "image/jpeg") {
      context.fillStyle = background
      context.fillRect(0, 0, finalWidth, finalHeight)
    } else {
      context.clearRect(0, 0, finalWidth, finalHeight)
    }

    if (resizeType === "percentage") {
      drawWithAlgorithm(
        bitmap,
        context,
        origWidth,
        origHeight,
        0,
        0,
        finalWidth,
        finalHeight,
        scalingAlgorithm,
      )
    } else {
      const drawBox = getDrawBox(origWidth, origHeight, finalWidth, finalHeight, resizeMode)
      drawWithAlgorithm(
        bitmap,
        context,
        origWidth,
        origHeight,
        drawBox.x,
        drawBox.y,
        drawBox.width,
        drawBox.height,
        scalingAlgorithm,
      )
    }
    bitmap.close()
    bitmap = null

    const blob = await canvasToBlob(canvas, outputFormat, quality, webpLossless)

    const filePrefix = stripExtension(file.name)
    const algoSuffix = scalingAlgorithm !== "bicubic" ? `-${scalingAlgorithm}` : ""
    const outFileName =
      resizeType === "percentage"
        ? `${filePrefix}-${scalePercent}pct-${finalWidth}x${finalHeight}${algoSuffix}.${extension}`
        : `${filePrefix}-${finalWidth}x${finalHeight}${algoSuffix}.${extension}`

    return {
      id: `${file.name}-${Date.now()}-${crypto.randomUUID()}`,
      fileName: outFileName,
      originalName: file.name,
      originalSize: file.size,
      originalUrl,
      url: trackUrl(URL.createObjectURL(blob)),
      size: blob.size,
      width: finalWidth,
      height: finalHeight,
      originalWidth: origWidth,
      originalHeight: origHeight,
      scalePercent: resizeType === "percentage" ? scalePercent : undefined,
      scalingAlgorithm,
      blob,
    }
  } finally {
    if (bitmap) {
      bitmap.close()
    }
    if (canvas) {
      canvas.width = 0
      canvas.height = 0
    }
  }
}

function DownloadIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
      />
    </svg>
  )
}

function getDrawBox(
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
  targetHeight: number,
  resizeMode: ResizeMode,
) {
  if (resizeMode === "stretch") {
    return { x: 0, y: 0, width: targetWidth, height: targetHeight }
  }

  const scale =
    resizeMode === "cover"
      ? Math.max(targetWidth / sourceWidth, targetHeight / sourceHeight)
      : Math.min(targetWidth / sourceWidth, targetHeight / sourceHeight)
  const width = Math.round(sourceWidth * scale)
  const height = Math.round(sourceHeight * scale)

  return {
    x: Math.round((targetWidth - width) / 2),
    y: Math.round((targetHeight - height) / 2),
    width,
    height,
  }
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: OutputFormat,
  quality: number,
  webpLossless: boolean,
) {
  let effectiveQuality: number | undefined
  if (type === "image/png") {
    effectiveQuality = undefined
  } else if (type === "image/webp") {
    effectiveQuality = webpLossless ? 1.0 : quality
  } else {
    // jpeg or avif
    effectiveQuality = quality
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob)
          return
        }

        reject(new Error("Browser could not create an image file"))
      },
      type,
      effectiveQuality,
    )
  })
}

function parseSize(value: string) {
  const numericValue = Number(value)
  return Number.isFinite(numericValue) && numericValue > 0 ? Math.floor(numericValue) : 0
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

function CompareIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M12 3v18" />
      <path d="m8 9-3 3 3 3" />
      <path d="m16 9 3 3-3 3" />
    </svg>
  )
}

function ComparisonModal({
  image,
  index,
  total,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  onClose,
  onDownload,
}: {
  image: ResizedImage
  index: number
  total: number
  hasPrev: boolean
  hasNext: boolean
  onPrev: () => void
  onNext: () => void
  onClose: () => void
  onDownload: () => void
}) {
  const [viewMode, setViewMode] = useState<"slider" | "sideBySide" | "peek">("slider")
  const [sliderPos, setSliderPos] = useState(50)
  const [isHoldingOriginal, setIsHoldingOriginal] = useState(false)
  const sliderContainerRef = useRef<HTMLDivElement>(null)
  const isDraggingRef = useRef(false)

  // Keyboard navigation & escape listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose()
      } else if (e.key === "ArrowLeft" && hasPrev && e.altKey) {
        onPrev()
      } else if (e.key === "ArrowRight" && hasNext && e.altKey) {
        onNext()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [hasPrev, hasNext, onPrev, onNext, onClose])

  const updateSliderFromClientX = useCallback((clientX: number) => {
    if (!sliderContainerRef.current) return
    const rect = sliderContainerRef.current.getBoundingClientRect()
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width))
    const percent = Math.round((x / rect.width) * 100)
    setSliderPos(percent)
  }, [])

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    updateSliderFromClientX(e.clientX)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return
    updateSliderFromClientX(e.clientX)
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = false
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      // ignore
    }
  }

  const origPixels = image.originalWidth * image.originalHeight
  const newPixels = image.width * image.height
  const pixelDiff = newPixels - origPixels
  const pixelPercent = origPixels > 0 ? Math.round((Math.abs(pixelDiff) / origPixels) * 100) : 0

  const diffBytes = image.size - image.originalSize
  const diffPercent =
    image.originalSize > 0
      ? Math.round((Math.abs(diffBytes) / image.originalSize) * 100)
      : 0

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      onClick={onClose}
    >
      <div
        className="flex flex-col w-full max-w-5xl h-[92vh] max-h-[900px] overflow-hidden rounded-[1.6rem] border border-[var(--ink-900)]/12 bg-[var(--page-cream)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ink-900)]/8 bg-white/90 px-4 py-3 sm:px-6 backdrop-blur-md">
          <div className="min-w-0 flex items-center gap-3">
            <h2 id="compare-modal-title" className="truncate text-sm sm:text-base font-semibold text-[var(--ink-900)]">
              {image.originalName} → {image.fileName}
            </h2>
            {total > 1 ? (
              <span className="shrink-0 rounded-full bg-[var(--ink-900)]/8 px-2 py-0.5 text-xs font-semibold text-[var(--ink-800)]">
                {index + 1} of {total}
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Tabs */}
            <div className="flex rounded-xl border border-[var(--ink-900)]/10 bg-white p-0.5 shadow-2xs">
              <button
                type="button"
                onClick={() => setViewMode("slider")}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  viewMode === "slider"
                    ? "bg-[var(--ink-900)] text-white shadow-xs"
                    : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
                }`}
              >
                Split Slider
              </button>
              <button
                type="button"
                onClick={() => setViewMode("sideBySide")}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  viewMode === "sideBySide"
                    ? "bg-[var(--ink-900)] text-white shadow-xs"
                    : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
                }`}
              >
                Side by Side
              </button>
              <button
                type="button"
                onClick={() => setViewMode("peek")}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  viewMode === "peek"
                    ? "bg-[var(--ink-900)] text-white shadow-xs"
                    : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
                }`}
              >
                Toggle / Peek
              </button>
            </div>

            {/* Prev / Next */}
            {total > 1 ? (
              <div className="flex items-center gap-1 rounded-xl border border-[var(--ink-900)]/10 bg-white p-0.5">
                <button
                  type="button"
                  onClick={onPrev}
                  disabled={!hasPrev}
                  title="Previous image (Alt + Left Arrow)"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold text-[var(--ink-800)] transition hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  disabled={!hasNext}
                  title="Next image (Alt + Right Arrow)"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold text-[var(--ink-800)] transition hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent"
                >
                  ›
                </button>
              </div>
            ) : null}

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-[var(--ink-700)] transition hover:bg-slate-200/80 hover:text-[var(--ink-900)]"
              aria-label="Close comparison preview"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Comparison Stats Subheader */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ink-900)]/8 bg-[var(--page-cream)]/80 px-4 py-2 sm:px-6 text-xs">
          <div className="flex flex-wrap items-center gap-2 sm:gap-4 font-mono">
            <span className="text-[var(--ink-700)]">
              Dimensions: <strong className="text-[var(--ink-900)]">{image.originalWidth}×{image.originalHeight}</strong> → <strong className="text-[var(--ink-900)]">{image.width}×{image.height}</strong>
            </span>
            {newPixels < origPixels ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">
                ↓ -{pixelPercent}% px
              </span>
            ) : newPixels > origPixels ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                ↑ +{pixelPercent}% px
              </span>
            ) : (
              <span className="rounded-full bg-slate-200 px-2 py-0.5 font-medium text-slate-700">1:1 px</span>
            )}
            <span className="text-[var(--ink-700)]/40 hidden sm:inline">|</span>
            <span className="text-[var(--ink-700)]">
              Size: <span className="line-through opacity-70">{formatBytes(image.originalSize)}</span> → <strong className="text-[var(--ink-900)]">{formatBytes(image.size)}</strong>
            </span>
            {diffBytes < 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">
                ↓ -{diffPercent}% (-{formatBytes(Math.abs(diffBytes))})
              </span>
            ) : diffBytes > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                ↑ +{diffPercent}% (+{formatBytes(diffBytes)})
              </span>
            ) : (
              <span className="rounded-full bg-slate-200 px-2 py-0.5 font-medium text-slate-700">0%</span>
            )}
            <span className="text-[var(--ink-700)]/40 hidden sm:inline">|</span>
            <span
              className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 font-semibold text-[11px] border ${
                image.scalingAlgorithm === "nearest"
                  ? "bg-purple-100 text-purple-900 border-purple-300"
                  : image.scalingAlgorithm === "lanczos"
                  ? "bg-blue-100 text-blue-900 border-blue-300"
                  : "bg-slate-100 text-slate-800 border-slate-300"
              }`}
            >
              {image.scalingAlgorithm === "nearest"
                ? "Nearest Neighbor"
                : image.scalingAlgorithm === "lanczos"
                ? "Lanczos Stepped"
                : image.scalingAlgorithm === "bilinear"
                ? "Bilinear"
                : "Bicubic Smooth"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ink-900)] px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[var(--ink-800)]"
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              Download Resized
            </button>
          </div>
        </div>

        {/* Main Canvas / Viewer Area */}
        <div className="relative flex-1 overflow-auto bg-slate-900/5 p-3 sm:p-5 flex items-center justify-center">
          {viewMode === "slider" ? (
            <div className="relative flex flex-col items-center justify-center w-full h-full max-h-[70vh]">
              <div
                ref={sliderContainerRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                className="relative h-full max-h-[62vh] w-full max-w-4xl cursor-ew-resize select-none overflow-hidden rounded-2xl border border-[var(--ink-900)]/15 shadow-md flex items-center justify-center"
                style={{
                  backgroundImage: "repeating-conic-gradient(#e2e8f0 0% 25%, #ffffff 0% 50%)",
                  backgroundSize: "16px 16px",
                }}
              >
                {/* Resized Image (Base Layer - Right / Behind) */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.url}
                  alt={`Resized: ${image.fileName}`}
                  draggable={false}
                  className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                  style={image.scalingAlgorithm === "nearest" ? { imageRendering: "pixelated" } : undefined}
                />

                {/* Original Image (Clipped Layer - Left) */}
                <div
                  className="absolute inset-0 h-full w-full overflow-hidden"
                  style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.originalUrl}
                    alt={`Original: ${image.originalName}`}
                    draggable={false}
                    className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                  />
                </div>

                {/* Floating Badges */}
                <span className="pointer-events-none absolute top-3 left-3 z-20 rounded-md bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm shadow">
                  Before ({image.originalWidth}×{image.originalHeight})
                </span>
                <span className="pointer-events-none absolute top-3 right-3 z-20 rounded-md bg-[var(--ink-900)]/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm shadow">
                  After ({image.width}×{image.height})
                </span>

                {/* Divider Line & Handle */}
                <div
                  className="pointer-events-none absolute top-0 bottom-0 z-30 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.4)]"
                  style={{ left: `${sliderPos}%` }}
                >
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[var(--ink-900)] shadow-lg border border-black/10 text-xs font-bold">
                    ‹›
                  </div>
                </div>
              </div>

              {/* Slider Range Bar */}
              <div className="mt-3 flex w-full max-w-md items-center gap-3 px-2">
                <span className="text-[11px] font-semibold text-[var(--ink-700)]">Before</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={sliderPos}
                  onChange={(e) => setSliderPos(Number(e.target.value))}
                  aria-label="Split slider percentage"
                  className="w-full accent-[var(--accent-rust)] cursor-pointer"
                />
                <span className="text-[11px] font-semibold text-[var(--ink-700)]">After</span>
                <span className="font-mono text-xs text-[var(--ink-900)] font-semibold w-9 text-right">
                  {sliderPos}%
                </span>
              </div>
            </div>
          ) : viewMode === "sideBySide" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full h-full max-h-[70vh] max-w-5xl">
              {/* Left: Original */}
              <div className="flex flex-col rounded-2xl border border-[var(--ink-900)]/12 bg-white overflow-hidden shadow-sm">
                <div className="border-b border-[var(--ink-900)]/8 bg-[var(--page-cream)]/70 px-3 py-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--ink-900)]">Before (Original)</span>
                  <span className="font-mono text-[var(--ink-700)]">
                    {image.originalWidth}×{image.originalHeight} / {formatBytes(image.originalSize)}
                  </span>
                </div>
                <div
                  className="relative flex-1 flex items-center justify-center p-2 min-h-[220px]"
                  style={{
                    backgroundImage: "repeating-conic-gradient(#e2e8f0 0% 25%, #ffffff 0% 50%)",
                    backgroundSize: "16px 16px",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.originalUrl}
                    alt={`Original: ${image.originalName}`}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              </div>

              {/* Right: Resized */}
              <div className="flex flex-col rounded-2xl border border-[var(--ink-900)]/12 bg-white overflow-hidden shadow-sm">
                <div className="border-b border-[var(--ink-900)]/8 bg-[var(--page-cream)]/70 px-3 py-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--ink-900)]">After (Resized)</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[var(--ink-700)]">
                      {image.width}×{image.height} / {formatBytes(image.size)}
                    </span>
                    {diffBytes < 0 ? (
                      <span className="rounded-full bg-emerald-100 px-1.5 py-0.2 text-[10px] font-semibold text-emerald-800">
                        -{diffPercent}%
                      </span>
                    ) : null}
                  </div>
                </div>
                <div
                  className="relative flex-1 flex items-center justify-center p-2 min-h-[220px]"
                  style={{
                    backgroundImage: "repeating-conic-gradient(#e2e8f0 0% 25%, #ffffff 0% 50%)",
                    backgroundSize: "16px 16px",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.url}
                    alt={`Resized: ${image.fileName}`}
                    className="max-h-full max-w-full object-contain"
                    style={image.scalingAlgorithm === "nearest" ? { imageRendering: "pixelated" } : undefined}
                  />
                </div>
              </div>
            </div>
          ) : (
            /* Peek / Toggle Mode */
            <div className="flex flex-col items-center justify-center w-full h-full max-h-[70vh]">
              <div
                className="relative h-full max-h-[60vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-[var(--ink-900)]/15 shadow-md flex items-center justify-center"
                style={{
                  backgroundImage: "repeating-conic-gradient(#e2e8f0 0% 25%, #ffffff 0% 50%)",
                  backgroundSize: "16px 16px",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={isHoldingOriginal ? image.originalUrl : image.url}
                  alt={isHoldingOriginal ? "Original" : "Resized"}
                  className="max-h-full max-w-full object-contain transition-opacity duration-75"
                  style={!isHoldingOriginal && image.scalingAlgorithm === "nearest" ? { imageRendering: "pixelated" } : undefined}
                />

                <span className="absolute top-3 left-3 rounded-md bg-black/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm shadow">
                  Showing: {isHoldingOriginal ? `Original (${image.originalWidth}×${image.originalHeight})` : `Resized (${image.width}×${image.height})`}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onMouseDown={() => setIsHoldingOriginal(true)}
                  onMouseUp={() => setIsHoldingOriginal(false)}
                  onMouseLeave={() => setIsHoldingOriginal(false)}
                  onTouchStart={() => setIsHoldingOriginal(true)}
                  onTouchEnd={() => setIsHoldingOriginal(false)}
                  className="rounded-xl border border-[var(--ink-900)]/15 bg-white px-4 py-2 text-xs font-semibold text-[var(--ink-900)] shadow-xs transition active:bg-[var(--accent-rust)] active:text-white select-none cursor-pointer"
                >
                  Press &amp; Hold to Peek Original
                </button>
                <button
                  type="button"
                  onClick={() => setIsHoldingOriginal((v) => !v)}
                  className="rounded-xl bg-[var(--page-cream)] px-4 py-2 text-xs font-semibold text-[var(--ink-800)] border border-[var(--ink-900)]/10 hover:bg-white"
                >
                  Toggle View ({isHoldingOriginal ? "Switch to Resized" : "Switch to Original"})
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

