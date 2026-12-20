"use client"

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"
import JSZip from "jszip"
import { InfoBox } from "@/components/tool-page"
import { Stack } from "@/components/layout/layout-primitives"
import { ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Badge } from "@/components/ui/surface"
import { Dialog } from "@/components/ui/dialog"
import { FilePicker } from "@/components/tools/files"
import { DownloadIcon } from "@/components/icons"
import { Slider, Switch } from "@/components/ui/selection-controls"
import { encodeImage } from "@/lib/image-encoding"
import { formatBytes } from "@/lib/numbers"

type OutputFormat = "image/png" | "image/jpeg" | "image/webp" | "image/avif"

type ImageItem = {
  id: string
  file: File
  url: string
}

type ConvertedImage = {
  id: string
  fileName: string
  originalName: string
  originalSize: number
  originalUrl: string
  url: string
  size: number
  blob: Blob
}

type ProgressState = {
  current: number
  total: number
  percent: number
  activeName: string
}

const formatOptions: Array<{ label: string; value: OutputFormat; extension: string }> = [
  { label: "WebP (Modern Web)", value: "image/webp", extension: "webp" },
  { label: "AVIF (Next-Gen Ultra)", value: "image/avif", extension: "avif" },
  { label: "PNG (Lossless)", value: "image/png", extension: "png" },
  { label: "JPG (Standard Photo)", value: "image/jpeg", extension: "jpg" },
]

const BG_COLOR_PRESETS = [
  { name: "White", hex: "#ffffff" },
  { name: "Off-White", hex: "#f8fafc" },
  { name: "Cream", hex: "#f5efe6" },
  { name: "Slate", hex: "#1e293b" },
  { name: "Black", hex: "#000000" },
  { name: "Sky Blue", hex: "#3b82f6" },
]

function isValidHexColor(hex: string): boolean {
  return /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(hex)
}

function isDarkColor(hex: string): boolean {
  let c = hex.replace("#", "")
  if (c.length === 3) {
    c = c.split("").map((ch) => ch + ch).join("")
  }
  const r = parseInt(c.slice(0, 2), 16) || 0
  const g = parseInt(c.slice(2, 4), 16) || 0
  const b = parseInt(c.slice(4, 6), 16) || 0
  const brightness = Math.sqrt(0.299 * (r * r) + 0.587 * (g * g) + 0.114 * (b * b))
  return brightness < 128
}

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

export function ImageConverterTool() {
  const [images, setImages] = useState<ImageItem[]>([])
  const [convertedImages, setConvertedImages] = useState<ConvertedImage[]>([])
  const [compareModalImage, setCompareModalImage] = useState<ConvertedImage | null>(null)
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("image/webp")
  const [webpLossless, setWebpLossless] = useState(false)
  const [preserveTransparency, setPreserveTransparency] = useState(true)
  const [backgroundColor, setBackgroundColor] = useState("#ffffff")
  const hasAvifSupport = useSyncExternalStore(subscribeNoop, getAvifSnapshot, getServerSnapshotFalse)
  const [quality, setQuality] = useState(0.88)
  const losslessOutput = outputFormat === "image/png" || (outputFormat === "image/webp" && webpLossless)
  const [maxWidth, setMaxWidth] = useState("")
  const [isConverting, setIsConverting] = useState(false)
  const [isZipping, setIsZipping] = useState(false)
  const [progress, setProgress] = useState<ProgressState | null>(null)
  const [zipFileName, setZipFileName] = useState("converted-images")
  const [message, setMessage] = useState("Choose images, pick a format, then convert them locally.")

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

  const convertedSize = useMemo(
    () => convertedImages.reduce((sum, image) => sum + image.size, 0),
    [convertedImages],
  )

  const totalOriginalConvertedSize = useMemo(
    () => convertedImages.reduce((sum, image) => sum + image.originalSize, 0),
    [convertedImages],
  )

  const netSavingsBytes = totalOriginalConvertedSize - convertedSize
  const netSavingsPercent =
    totalOriginalConvertedSize > 0
      ? Math.round((Math.abs(netSavingsBytes) / totalOriginalConvertedSize) * 100)
      : 0

  function handleFiles(files: File[]) {
    const selectedFiles = files.filter((file) => file.type.startsWith("image/"))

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
    clearConvertedImages()
    setMessage(`${selectedFiles.length} image${selectedFiles.length === 1 ? "" : "s"} added.`)
  }

  function removeImage(id: string) {
    setImages((currentImages) => {
      const image = currentImages.find((item) => item.id === id)
      if (image) {
        revokeUrl(image.url)
      }

      return currentImages.filter((item) => item.id !== id)
    })
    clearConvertedImages()
  }

  function clearImages() {
    images.forEach((image) => revokeUrl(image.url))
    setImages([])
    clearConvertedImages()
    setMessage("Selection cleared.")
  }

  function clearConvertedImages() {
    setCompareModalImage(null)
    setConvertedImages((currentImages) => {
      currentImages.forEach((image) => revokeUrl(image.url))
      return []
    })
  }

  function cancelConversion() {
    if (!isConverting) return
    abortRef.current = true
    setMessage("Stopping conversion...")
  }

  async function convertImages() {
    if (images.length === 0) {
      setMessage("Add images before converting.")
      return
    }

    abortRef.current = false
    setIsConverting(true)
    clearConvertedImages()

    const widthLimit = Number(maxWidth)
    const normalizedWidthLimit = Number.isFinite(widthLimit) && widthLimit > 0 ? widthLimit : null
    const selectedFormat = formatOptions.find((format) => format.value === outputFormat) ?? formatOptions[0]

    const total = images.length
    const results: ConvertedImage[] = []
    let failedCount = 0

    setProgress({
      current: 1,
      total,
      percent: 0,
      activeName: images[0]?.file.name ?? "",
    })
    setMessage(`Starting sequential conversion for ${total} image${total === 1 ? "" : "s"}...`)

    try {
      for (let i = 0; i < total; i++) {
        if (abortRef.current) {
          setMessage(`Conversion stopped by user. ${results.length} of ${total} images converted.`)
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
          setMessage(`Conversion stopped by user. ${results.length} of ${total} images converted.`)
          break
        }

        try {
          const converted = await convertImage(
            image.file,
            image.url,
            selectedFormat.value,
            selectedFormat.extension,
            quality,
            normalizedWidthLimit,
            webpLossless,
            outputFormat === "image/jpeg" || !preserveTransparency,
            backgroundColor,
            trackUrl,
          )
          results.push(converted)
          // Live incremental update so converted images appear progressively
          setConvertedImages([...results])
        } catch (err) {
          failedCount++
          console.warn(`Failed to convert image ${image.file.name}:`, err)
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
            `Converted ${results.length} of ${total} images. (${failedCount} file${failedCount === 1 ? "" : "s"} could not be decoded).`,
          )
        } else {
          setMessage(
            `Successfully converted all ${results.length} image${results.length === 1 ? "" : "s"}. Ready to download!`,
          )
        }
      }
    } catch (error) {
      console.error("Batch conversion error:", error)
      setMessage("Something went wrong during conversion. Please check your image files.")
    } finally {
      setIsConverting(false)
      setProgress(null)
    }
  }

  function downloadImage(image: ConvertedImage) {
    const link = document.createElement("a")
    link.href = image.url
    link.download = image.fileName
    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  function downloadAllIndividually() {
    if (convertedImages.length === 0) return
    convertedImages.forEach((image, index) => {
      setTimeout(() => {
        downloadImage(image)
      }, index * 200)
    })
    setMessage(`Triggered download for ${convertedImages.length} files.`)
  }

  async function downloadAllAsZip() {
    if (convertedImages.length === 0 || isZipping) return
    setIsZipping(true)
    setMessage("Packaging converted images into ZIP...")

    try {
      const zip = new JSZip()
      const usedNames = new Set<string>()

      for (const item of convertedImages) {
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

      const baseName = zipFileName.trim() || "converted-images"
      const cleanName = baseName.replace(/\.zip$/i, "")
      const downloadUrl = URL.createObjectURL(zipBlob)
      const link = document.createElement("a")
      link.href = downloadUrl
      link.download = `${cleanName}.zip`
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(downloadUrl), 45000)

      setMessage(`Downloaded "${cleanName}.zip" containing ${convertedImages.length} image${convertedImages.length === 1 ? "" : "s"}.`)
    } catch (err) {
      console.error("Failed to generate ZIP", err)
      setMessage("Could not create ZIP archive. Try downloading files individually.")
    } finally {
      setIsZipping(false)
    }
  }

  return (
    <>
      <ToolWorkspace settings={(
        <ToolSettings title="Conversion settings">
          <FilePicker
            label="Choose images"
            description="Select or drag & drop JPG, PNG, WebP, GIF, or BMP files"
            accept="image/*"
            multiple
            onFiles={handleFiles}
          />

          <div className="mt-6">
            <div className="flex items-center justify-between">
              <label htmlFor="format" className="block text-sm font-medium">
                Output format
              </label>
              {hasAvifSupport ? (
                <span className="rounded-full bg-mds-success-subtle px-2.5 py-0.5 text-[11px] font-semibold text-mds-success-text">
                  AVIF Supported
                </span>
              ) : null}
            </div>
            <select
              id="format"
              value={outputFormat}
              onChange={(event) => {
                setOutputFormat(event.target.value as OutputFormat)
                clearConvertedImages()
              }}
              className="mt-2 w-full rounded-2xl border border-mds-border bg-mds-surface px-4 py-3 text-sm outline-none transition focus:border-mds-primary"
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
            <div className="mt-4 rounded-2xl border border-mds-border bg-mds-background/70 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="block text-xs font-semibold text-mds-foreground">
                    WebP Compression Mode
                  </span>
                  <span className="text-[11px] text-mds-muted-foreground">
                    {webpLossless
                      ? "Lossless: 100% pixel fidelity, ~26% smaller than PNG"
                      : "Lossy: Adjustable quality slider for smaller size"}
                  </span>
                </div>
                <div className="flex shrink-0 rounded-xl border border-mds-border bg-mds-surface p-0.5 shadow-sm">
                  <button
                    type="button"
                    aria-pressed={!webpLossless}
                    onClick={() => {
                      setWebpLossless(false)
                      clearConvertedImages()
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      !webpLossless
                        ? "bg-mds-primary text-mds-primary-foreground shadow"
                        : "text-mds-muted-foreground hover:text-mds-foreground"
                    }`}
                  >
                    Lossy
                  </button>
                  <button
                    type="button"
                    aria-pressed={webpLossless}
                    onClick={() => {
                      setWebpLossless(true)
                      clearConvertedImages()
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      webpLossless
                        ? "bg-mds-primary text-mds-primary-foreground shadow"
                        : "text-mds-muted-foreground hover:text-mds-foreground"
                    }`}
                  >
                    Lossless
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          {/* Transparency & Background Color Controls */}
          <div className="mt-5 rounded-2xl border border-mds-border bg-mds-background/70 p-4 shadow-2xs">
            {outputFormat === "image/jpeg" ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-mds-foreground">
                    JPEG Background Fill Color
                  </span>
                  <span className="rounded-full border border-mds-warning-border bg-mds-warning-subtle px-2 py-0.5 text-[10px] font-semibold text-mds-warning-text">
                    No Alpha in JPEG
                  </span>
                </div>
                <p className="text-[11px] text-mds-muted-foreground">
                  JPEG does not support transparency. Transparent areas are automatically rendered against this solid background color.
                </p>
                <BackgroundColorSelector
                  value={backgroundColor}
                  onChange={(color) => {
                    setBackgroundColor(color)
                    if (isValidHexColor(color)) {
                      clearConvertedImages()
                    }
                  }}
                />
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="block text-xs font-semibold text-mds-foreground">
                      Transparency & Matte
                    </span>
                    <span id="preserve-alpha-help" className="text-[11px] text-mds-muted-foreground">
                      {preserveTransparency
                        ? "Keep transparent background (alpha channel enabled)"
                        : "Flatten transparent areas onto solid background"}
                    </span>
                  </div>
                  <div className="shrink-0">
                    <Switch
                      label="Preserve alpha"
                      aria-describedby="preserve-alpha-help"
                      checked={preserveTransparency}
                      onChange={(event) => {
                        setPreserveTransparency(event.currentTarget.checked)
                        clearConvertedImages()
                      }}
                    />
                  </div>
                </div>

                {!preserveTransparency ? (
                  <div className="mt-3 pt-3 border-t border-mds-border space-y-2.5">
                    <span className="block text-[11px] font-semibold text-mds-muted-foreground">
                      Matte Background Color
                    </span>
                    <BackgroundColorSelector
                      value={backgroundColor}
                      onChange={(color) => {
                        setBackgroundColor(color)
                        if (isValidHexColor(color)) {
                          clearConvertedImages()
                        }
                      }}
                    />
                  </div>
                ) : null}
              </div>
            )}
          </div>

          <div className="mt-6 space-y-3">
            <label htmlFor="quality" className="block text-sm font-medium">
              Quality<span aria-hidden="true">: {Math.round(quality * 100)}%</span>
            </label>
            <Slider
              id="quality"
              min="0.45"
              max="1"
              step="0.01"
              value={quality}
              aria-valuetext={`${Math.round(quality * 100)}%`}
              aria-describedby={losslessOutput || outputFormat === "image/avif" ? "quality-help" : undefined}
              disabled={losslessOutput}
              onChange={(event) => setQuality(Number(event.target.value))}
            />
            {outputFormat === "image/png" ? (
              <p id="quality-help" className="text-xs text-mds-muted-foreground">PNG output ignores quality because it is naturally lossless.</p>
            ) : outputFormat === "image/webp" && webpLossless ? (
              <p id="quality-help" className="text-xs text-mds-muted-foreground">Lossless WebP preserves 100% pixel fidelity with alpha transparency.</p>
            ) : outputFormat === "image/avif" ? (
              <p id="quality-help" className="text-xs text-mds-success-text">Next-gen AVIF delivers up to 50% smaller sizes than JPG at equal visual quality.</p>
            ) : null}
          </div>

          <div className="mt-6">
            <label htmlFor="max-width" className="block text-sm font-medium">
              Max width
            </label>
            <input
              id="max-width"
              type="number"
              min="1"
              inputMode="numeric"
              value={maxWidth}
              onChange={(event) => {
                setMaxWidth(event.target.value)
                clearConvertedImages()
              }}
              placeholder="Keep original"
              className="mt-2 w-full rounded-2xl border border-mds-border bg-mds-surface px-4 py-3 text-sm outline-none transition focus:border-mds-primary"
            />
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {isConverting ? (
              <button
                type="button"
                onClick={cancelConversion}
                className="rounded-full bg-mds-destructive px-5 py-3 text-sm font-semibold text-mds-destructive-foreground shadow-sm transition hover:bg-mds-destructive-hover"
              >
                Cancel Conversion ({progress?.percent ?? 0}%)
              </button>
            ) : (
              <button
                type="button"
                onClick={convertImages}
                disabled={images.length === 0}
                className="rounded-full bg-mds-primary px-5 py-3 text-sm font-semibold text-mds-primary-foreground transition hover:bg-mds-primary-hover disabled:cursor-not-allowed disabled:opacity-45"
              >
                Convert Images
              </button>
            )}
            <button
              type="button"
              onClick={clearImages}
              disabled={images.length === 0 || isConverting}
              className="rounded-full border border-mds-border bg-mds-surface px-5 py-3 text-sm font-semibold text-mds-muted-foreground transition hover:border-mds-input disabled:cursor-not-allowed disabled:opacity-45"
            >
              Clear
            </button>
          </div>

          {isConverting && progress ? (
            <div className="mt-6 rounded-2xl border border-mds-border bg-mds-surface p-4 shadow-sm animate-in fade-in duration-200">
              <div className="flex items-center justify-between text-xs font-semibold text-mds-foreground">
                <span className="flex items-center gap-2">
                  <span className="inline-block h-2 w-2 rounded-full bg-mds-primary animate-ping" />
                  Converting {progress.current} of {progress.total}
                </span>
                <span className="font-mono text-mds-primary">{progress.percent}%</span>
              </div>
              <p className="mt-1.5 truncate text-xs text-mds-muted-foreground">
                {progress.activeName}
              </p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-mds-secondary">
                <div
                  className="h-full rounded-full bg-mds-primary transition-all duration-300 ease-out"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
            </div>
          ) : null}

          <div role="status" aria-live="polite">
            <InfoBox className="mt-6">{message}</InfoBox>
          </div>
        </ToolSettings>
      )}>
        <Stack gap={4} className="@container">
          <ToolResult title="Selected Images" actions={<Badge>{images.length + " files / " + formatBytes(selectedSize)}</Badge>}>
            {images.length === 0 ? (
              <div className="mt-6 rounded-[1.4rem] border border-dashed border-mds-input bg-mds-background p-8 text-center text-sm text-mds-muted-foreground">
                Your selected images will appear here before conversion.
              </div>
            ) : (
              <div className="mt-6 grid gap-4 @lg:grid-cols-2">
                {images.map((image) => (
                  <ImageCard
                    key={image.id}
                    imageUrl={image.url}
                    title={image.file.name}
                    subtitle={formatBytes(image.file.size)}
                    actionLabel="Remove"
                    onAction={() => removeImage(image.id)}
                    disabled={isConverting}
                  />
                ))}
              </div>
            )}
          </ToolResult>

          <ToolResult
            title="Converted Images"
            actions={<Badge>{`${convertedImages.length} files / ${formatBytes(convertedSize)}${
                convertedImages.length > 0
                  ? netSavingsBytes > 0
                    ? ` (-${netSavingsPercent}%)`
                    : netSavingsBytes < 0
                    ? ` (+${netSavingsPercent}%)`
                    : ""
                  : ""
              }`}</Badge>}
          >
            {convertedImages.length > 0 ? (
              <div className="mt-5 grid grid-cols-1 gap-2.5 rounded-2xl @sm:grid-cols-3 border border-mds-border bg-mds-surface p-3 shadow-sm sm:gap-3 sm:p-4">
                <div className="rounded-xl bg-mds-background/70 p-2.5 sm:p-3">
                  <span className="block text-[11px] font-medium text-mds-muted-foreground">Original Total</span>
                  <span className="mt-0.5 block font-mono text-xs sm:text-sm font-semibold text-mds-foreground">
                    {formatBytes(totalOriginalConvertedSize)}
                  </span>
                </div>
                <div className="rounded-xl bg-mds-background/70 p-2.5 sm:p-3">
                  <span className="block text-[11px] font-medium text-mds-muted-foreground">Converted Total</span>
                  <span className="mt-0.5 block font-mono text-xs sm:text-sm font-semibold text-mds-foreground">
                    {formatBytes(convertedSize)}
                  </span>
                </div>
                <div
                  className={`rounded-xl p-2.5 sm:p-3 border ${
                    netSavingsBytes > 0
                      ? "bg-mds-success-subtle border-mds-success-border text-mds-success-text"
                      : netSavingsBytes < 0
                      ? "bg-mds-warning-subtle border-mds-warning-border text-mds-warning-text"
                      : "bg-mds-background/70 border-mds-border text-mds-foreground"
                  }`}
                >
                  <span
                    className={`block text-[11px] font-semibold ${
                      netSavingsBytes >= 0 ? "text-mds-success-text" : "text-mds-warning-text"
                    }`}
                  >
                    {netSavingsBytes >= 0 ? "Net Space Saved" : "Size Increase"}
                  </span>
                  <div className="mt-0.5 flex flex-wrap items-baseline gap-1 font-mono text-xs sm:text-sm font-bold">
                    <span className={netSavingsBytes >= 0 ? "text-mds-success-text" : "text-mds-warning-text"}>
                      {netSavingsBytes >= 0 ? `-${formatBytes(netSavingsBytes)}` : `+${formatBytes(Math.abs(netSavingsBytes))}`}
                    </span>
                    <span
                      className={`text-[10px] sm:text-[11px] font-medium ${
                        netSavingsBytes >= 0 ? "text-mds-success-text" : "text-mds-warning-text"
                      }`}
                    >
                      ({netSavingsBytes >= 0 ? `-${netSavingsPercent}%` : `+${netSavingsPercent}%`})
                    </span>
                  </div>
                </div>
              </div>
            ) : null}

            {convertedImages.length > 1 ? (
              <div className="mt-5 rounded-2xl border border-mds-border bg-mds-surface p-4 shadow-sm">
                <div className="flex flex-col gap-3 @lg:flex-row @lg:items-end">
                  <div className="min-w-0 flex-1">
                    <label htmlFor="zip-name" className="block text-xs font-semibold text-mds-muted-foreground">
                      Batch ZIP Archive Filename
                    </label>
                    <div className="relative mt-1.5 flex items-center">
                      <input
                        id="zip-name"
                        type="text"
                        value={zipFileName}
                        onChange={(e) => setZipFileName(e.target.value)}
                        placeholder="converted-images"
                        className="w-full rounded-xl border border-mds-input bg-mds-background/50 px-3.5 py-2 pr-14 text-sm font-medium outline-none transition focus:border-mds-primary"
                      />
                      <span className="pointer-events-none absolute right-3 rounded bg-mds-secondary px-1.5 py-0.5 text-xs font-mono font-medium text-mds-muted-foreground">
                        .zip
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={downloadAllAsZip}
                      disabled={isZipping}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-mds-primary px-4 py-2.5 text-sm font-semibold text-mds-primary-foreground shadow-sm transition hover:bg-mds-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <DownloadIcon className="h-4 w-4" />
                      {isZipping ? "Creating ZIP..." : `Download All (ZIP)`}
                    </button>
                    <button
                      type="button"
                      onClick={downloadAllIndividually}
                      disabled={isZipping}
                      title="Download each converted image as a separate file"
                      className="inline-flex items-center justify-center rounded-xl border border-mds-input bg-mds-surface px-3 py-2.5 text-xs font-semibold text-mds-muted-foreground transition hover:bg-mds-background"
                    >
                      Single Files
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-xs text-mds-muted-foreground">
                  Downloading as ZIP bundles all {convertedImages.length} files at once and prevents browser multi-download popup warnings.
                </p>
              </div>
            ) : null}

            {convertedImages.length === 0 ? (
              <div className="mt-6 rounded-[1.4rem] border border-dashed border-mds-input bg-mds-background p-8 text-center text-sm text-mds-muted-foreground">
                Converted files will appear here with file size savings, instant download, and ZIP packaging.
              </div>
            ) : (
              <div className="mt-6 grid gap-4 @lg:grid-cols-2">
                {convertedImages.map((image) => (
                  <ImageCard
                    key={image.id}
                    imageUrl={image.url}
                    title={image.fileName}
                    originalSize={image.originalSize}
                    convertedSize={image.size}
                    actionLabel="Download"
                    onAction={() => downloadImage(image)}
                    onCompare={() => setCompareModalImage(image)}
                  />
                ))}
              </div>
            )}
          </ToolResult>
        </Stack>
      </ToolWorkspace>

      {compareModalImage ? (
        <ComparisonModal
          image={compareModalImage}
          index={convertedImages.findIndex((img) => img.id === compareModalImage.id)}
          total={convertedImages.length}
          hasPrev={convertedImages.findIndex((img) => img.id === compareModalImage.id) > 0}
          hasNext={
            convertedImages.findIndex((img) => img.id === compareModalImage.id) >= 0 &&
            convertedImages.findIndex((img) => img.id === compareModalImage.id) < convertedImages.length - 1
          }
          onPrev={() => {
            const idx = convertedImages.findIndex((img) => img.id === compareModalImage.id)
            if (idx > 0) setCompareModalImage(convertedImages[idx - 1])
          }}
          onNext={() => {
            const idx = convertedImages.findIndex((img) => img.id === compareModalImage.id)
            if (idx >= 0 && idx < convertedImages.length - 1) {
              setCompareModalImage(convertedImages[idx + 1])
            }
          }}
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
  originalSize,
  convertedSize,
  actionLabel,
  onAction,
  onCompare,
  disabled = false,
}: {
  imageUrl: string
  title: string
  subtitle?: string
  originalSize?: number
  convertedSize?: number
  actionLabel: string
  onAction: () => void
  onCompare?: () => void
  disabled?: boolean
}) {
  let statsBadge: React.ReactNode = null
  if (originalSize !== undefined && convertedSize !== undefined && originalSize > 0) {
    const diff = convertedSize - originalSize
    const percent = Math.round((Math.abs(diff) / originalSize) * 100)
    if (diff < 0) {
      statsBadge = (
        <span className="inline-flex items-center gap-1 rounded-full bg-mds-success-subtle px-2 py-0.5 text-[11px] font-semibold text-mds-success-text border border-mds-success-border">
          <span>↓ {percent}%</span>
          <span className="text-[10px] font-normal">(-{formatBytes(Math.abs(diff))})</span>
        </span>
      )
    } else if (diff > 0) {
      statsBadge = (
        <span className="inline-flex items-center gap-1 rounded-full bg-mds-warning-subtle px-2 py-0.5 text-[11px] font-semibold text-mds-warning-text border border-mds-warning-border">
          <span>↑ +{percent}%</span>
          <span className="text-[10px] font-normal">(+{formatBytes(diff)})</span>
        </span>
      )
    } else {
      statsBadge = (
        <span className="inline-flex items-center rounded-full bg-mds-secondary px-2 py-0.5 text-[11px] font-semibold text-mds-muted-foreground">
          0% change
        </span>
      )
    }
  }

  return (
    <article className="overflow-hidden rounded-[1.4rem] border border-mds-border bg-mds-background shadow-sm">
      <div
        onClick={onCompare}
        className={`aspect-[4/3] flex items-center justify-center overflow-hidden ${
          onCompare ? "cursor-pointer group/card" : ""
        }`}
        style={{
          backgroundImage: "repeating-conic-gradient(#e2e8f0 0% 25%, #ffffff 0% 50%)",
          backgroundSize: "16px 16px",
        }}
        title={onCompare ? "Click to open before vs. after comparison" : undefined}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={title}
          className={`h-full w-full object-contain transition duration-200 ${
            onCompare ? "group-hover/card:scale-[1.03]" : ""
          }`}
        />
      </div>
      <div className="space-y-3 p-4">
        <div>
          <p className="truncate text-sm font-semibold text-mds-foreground" title={title}>
            {title}
          </p>
          {originalSize !== undefined && convertedSize !== undefined ? (
            <div className="mt-1.5 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono text-mds-muted-foreground">
                <span className="line-through">{formatBytes(originalSize)}</span>
                <span className="font-semibold text-mds-foreground">→ {formatBytes(convertedSize)}</span>
              </div>
              <div>{statsBadge}</div>
            </div>
          ) : (
            <p className="mt-1 text-xs text-mds-muted-foreground">{subtitle}</p>
          )}
        </div>
        {onCompare ? (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onCompare}
              aria-haspopup="dialog"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-mds-input bg-mds-surface px-3 py-2 text-xs font-semibold text-mds-foreground shadow-2xs transition hover:bg-mds-background"
            >
              <CompareIcon className="h-3.5 w-3.5" />
              Compare
            </button>
            <button
              type="button"
              onClick={onAction}
              disabled={disabled}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-mds-primary px-3 py-2 text-xs font-semibold text-mds-primary-foreground shadow-2xs transition hover:bg-mds-primary-hover disabled:opacity-40"
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              {actionLabel}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onAction}
            disabled={disabled}
            className="w-full rounded-full border border-mds-border bg-mds-surface px-3 py-2 text-xs font-semibold text-mds-muted-foreground transition hover:border-mds-input disabled:opacity-40"
          >
            {actionLabel}
          </button>
        )}
      </div>
    </article>
  )
}

async function convertImage(
  file: File,
  originalUrl: string,
  outputFormat: OutputFormat,
  extension: string,
  quality: number,
  maxWidth: number | null,
  webpLossless: boolean,
  fillBackground: boolean,
  backgroundColor: string,
  trackUrl: (url: string) => string,
): Promise<ConvertedImage> {
  const effectiveQuality = webpLossless && outputFormat === "image/webp" ? 1 : quality
  const matte = isValidHexColor(backgroundColor) ? backgroundColor : "#ffffff"
  const blob = await encodeImage(file, {
    type: outputFormat,
    quality: outputFormat === "image/png" ? undefined : effectiveQuality,
    maxWidth,
    backgroundColor: outputFormat === "image/jpeg" || fillBackground ? matte : undefined,
  })

  return {
    id: `${file.name}-${Date.now()}-${crypto.randomUUID()}`,
    fileName: `${stripExtension(file.name)}.${extension}`,
    originalName: file.name,
    originalSize: file.size,
    originalUrl,
    url: trackUrl(URL.createObjectURL(blob)),
    size: blob.size,
    blob,
  }
}

function stripExtension(fileName: string) {
  return fileName.replace(/\.[^.]+$/, "")
}

function BackgroundColorSelector({
  value,
  onChange,
}: {
  value: string
  onChange: (color: string) => void
}) {
  return (
    <div className="space-y-2.5 pt-1">
      <div className="flex flex-wrap items-center gap-1.5">
        {BG_COLOR_PRESETS.map((preset) => {
          const isSelected = value.toLowerCase() === preset.hex.toLowerCase()
          return (
            <button
              key={preset.hex}
              type="button"
              onClick={() => onChange(preset.hex)}
              aria-pressed={isSelected}
              title={`${preset.name} (${preset.hex})`}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                isSelected
                  ? "border-mds-primary bg-mds-surface text-mds-foreground font-semibold shadow-xs ring-1 ring-mds-focus-ring/30"
                  : "border-mds-input bg-mds-surface/70 text-mds-muted-foreground hover:border-mds-input hover:bg-mds-surface"
              }`}
            >
              <span
                className="h-3 w-3 rounded-full border border-black/15 shrink-0 shadow-2xs"
                style={{ backgroundColor: preset.hex }}
              />
              <span>{preset.name}</span>
            </button>
          )
        })}
      </div>

      <div className="flex items-center gap-2 pt-1">
        <input
          type="color"
          aria-label="Pick custom background color"
          value={isValidHexColor(value) ? value : "#ffffff"}
          onChange={(e) => onChange(e.target.value.toLowerCase())}
          className="h-9 w-10 cursor-pointer rounded-lg border border-mds-input bg-mds-surface p-0.5 shadow-2xs"
        />
        <div className="relative flex-1">
          <input
            type="text"
            aria-label="Hex color code"
            value={value}
            maxLength={7}
            placeholder="#ffffff"
            onChange={(e) => {
              const val = e.target.value.trim()
              onChange(val)
            }}
            className="w-full rounded-lg border border-mds-input bg-mds-surface px-3 py-1.5 font-mono text-xs font-medium text-mds-foreground outline-none transition focus:border-mds-primary"
          />
        </div>
        <div
          className="h-9 px-3 rounded-lg border border-mds-input flex items-center justify-center font-mono text-xs font-semibold shadow-2xs"
          style={{
            backgroundColor: isValidHexColor(value) ? value : "#ffffff",
            color: isDarkColor(isValidHexColor(value) ? value : "#ffffff") ? "#ffffff" : "#0f172a",
          }}
        >
          Preview
        </div>
      </div>
    </div>
  )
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
  image: ConvertedImage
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

  // Navigate the batch with Alt and an arrow key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" && hasPrev && e.altKey) {
        onPrev()
      } else if (e.key === "ArrowRight" && hasNext && e.altKey) {
        onNext()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [hasPrev, hasNext, onPrev, onNext])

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

  const diffBytes = image.size - image.originalSize
  const diffPercent =
    image.originalSize > 0
      ? Math.round((Math.abs(diffBytes) / image.originalSize) * 100)
      : 0

  return (
    <Dialog labelledBy="compare-modal-title" onClose={onClose} closeOnBackdrop theme="light"
      className="max-w-5xl! overflow-hidden! backdrop:bg-black/75!" contentClassName="p-0!"
    >
      <div className="flex h-[min(900px,calc(100dvh-2rem))] min-w-0 flex-col">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-mds-border bg-mds-surface/90 px-4 py-3 sm:px-6 backdrop-blur-md">
          <div className="min-w-0 flex items-center gap-3">
            <h2 id="compare-modal-title" className="wrap-anywhere text-sm sm:text-base font-semibold text-mds-foreground">
              {image.originalName} → {image.fileName}
            </h2>
            {total > 1 ? (
              <span className="shrink-0 rounded-full bg-mds-secondary px-2 py-0.5 text-xs font-semibold text-mds-muted-foreground">
                {index + 1} of {total}
              </span>
            ) : null}
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {/* View Mode Tabs */}
            <div role="group" aria-label="Comparison view" className="flex flex-wrap rounded-xl border border-mds-border bg-mds-surface p-0.5 shadow-2xs">
              <button
                type="button"
                onClick={() => setViewMode("slider")}
                aria-pressed={viewMode === "slider"}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  viewMode === "slider"
                    ? "bg-mds-primary text-mds-primary-foreground shadow-xs"
                    : "text-mds-muted-foreground hover:text-mds-foreground"
                }`}
              >
                Split Slider
              </button>
              <button
                type="button"
                onClick={() => setViewMode("sideBySide")}
                aria-pressed={viewMode === "sideBySide"}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  viewMode === "sideBySide"
                    ? "bg-mds-primary text-mds-primary-foreground shadow-xs"
                    : "text-mds-muted-foreground hover:text-mds-foreground"
                }`}
              >
                Side by Side
              </button>
              <button
                type="button"
                onClick={() => setViewMode("peek")}
                aria-pressed={viewMode === "peek"}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  viewMode === "peek"
                    ? "bg-mds-primary text-mds-primary-foreground shadow-xs"
                    : "text-mds-muted-foreground hover:text-mds-foreground"
                }`}
              >
                Toggle / Peek
              </button>
            </div>

            {/* Prev / Next */}
            {total > 1 ? (
              <div className="flex items-center gap-1 rounded-xl border border-mds-border bg-mds-surface p-0.5">
                <button
                  type="button"
                  onClick={onPrev}
                  disabled={!hasPrev}
                  title="Previous image (Alt + Left Arrow)"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold text-mds-muted-foreground transition hover:bg-mds-secondary disabled:opacity-30 disabled:hover:bg-transparent"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  disabled={!hasNext}
                  title="Next image (Alt + Right Arrow)"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold text-mds-muted-foreground transition hover:bg-mds-secondary disabled:opacity-30 disabled:hover:bg-transparent"
                >
                  ›
                </button>
              </div>
            ) : null}

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-mds-muted-foreground transition hover:bg-mds-secondary hover:text-mds-foreground"
              aria-label="Close comparison preview"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Comparison Stats Subheader */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-mds-border bg-mds-background/80 px-4 py-2 sm:px-6 text-xs">
          <div className="flex flex-wrap items-center gap-2 sm:gap-4 font-mono">
            <span className="text-mds-muted-foreground">
              Before: <strong className="text-mds-foreground">{formatBytes(image.originalSize)}</strong>
            </span>
            <span className="text-mds-muted-foreground">→</span>
            <span className="text-mds-muted-foreground">
              After: <strong className="text-mds-foreground">{formatBytes(image.size)}</strong>
            </span>
            {diffBytes < 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-mds-success-subtle px-2 py-0.5 font-semibold text-mds-success-text">
                ↓ {diffPercent}% (-{formatBytes(Math.abs(diffBytes))})
              </span>
            ) : diffBytes > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-mds-warning-subtle px-2 py-0.5 font-semibold text-mds-warning-text">
                ↑ +{diffPercent}% (+{formatBytes(diffBytes)})
              </span>
            ) : (
              <span className="rounded-full bg-mds-secondary px-2 py-0.5 font-medium text-mds-muted-foreground">0%</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-mds-primary px-3 py-1.5 text-xs font-semibold text-mds-primary-foreground shadow-xs transition hover:bg-mds-primary-hover"
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              Download Converted
            </button>
          </div>
        </div>

        {/* Main Canvas / Viewer Area */}
        <div className="relative min-h-0 flex-1 overflow-auto bg-slate-900/5 p-3 sm:p-5 flex items-center justify-center">
          {viewMode === "slider" ? (
            <div className="relative flex flex-col items-center justify-center w-full h-full max-h-[70vh]">
              <div
                ref={sliderContainerRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                className="relative h-full max-h-[62vh] w-full max-w-4xl cursor-ew-resize select-none overflow-hidden rounded-2xl border border-mds-input shadow-md flex items-center justify-center"
                style={{
                  backgroundImage: "repeating-conic-gradient(#e2e8f0 0% 25%, #ffffff 0% 50%)",
                  backgroundSize: "16px 16px",
                }}
              >
                {/* Converted Image (Base Layer - Right / Behind) */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.url}
                  alt={`Converted: ${image.fileName}`}
                  draggable={false}
                  className="pointer-events-none absolute inset-0 h-full w-full object-contain"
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
                  Before (Original)
                </span>
                <span className="pointer-events-none absolute top-3 right-3 z-20 rounded-md bg-[var(--mds-slate-950)]/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm shadow">
                  After (Converted)
                </span>

                {/* Divider Line & Handle */}
                <div
                  className="pointer-events-none absolute top-0 bottom-0 z-30 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.4)]"
                  style={{ left: `${sliderPos}%` }}
                >
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-mds-surface text-mds-foreground shadow-lg border border-black/10 text-xs font-bold">
                    ‹›
                  </div>
                </div>
              </div>

              {/* Slider Range Bar */}
              <div className="mt-3 flex w-full max-w-md items-center gap-3 px-2">
                <span className="text-[11px] font-semibold text-mds-muted-foreground">Before</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={sliderPos}
                  onChange={(e) => setSliderPos(Number(e.target.value))}
                  aria-label="Split slider percentage"
                  className="w-full min-w-0 accent-mds-primary cursor-pointer"
                />
                <span className="text-[11px] font-semibold text-mds-muted-foreground">After</span>
                <span className="font-mono text-xs text-mds-foreground font-semibold w-9 text-right">
                  {sliderPos}%
                </span>
              </div>
            </div>
          ) : viewMode === "sideBySide" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full h-full max-h-[70vh] max-w-5xl">
              {/* Left: Original */}
              <div className="flex flex-col rounded-2xl border border-mds-input bg-mds-surface overflow-hidden shadow-sm">
                <div className="border-b border-mds-border bg-mds-background/70 px-3 py-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-mds-foreground">Before (Original)</span>
                  <span className="font-mono text-mds-muted-foreground">{formatBytes(image.originalSize)}</span>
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

              {/* Right: Converted */}
              <div className="flex flex-col rounded-2xl border border-mds-input bg-mds-surface overflow-hidden shadow-sm">
                <div className="border-b border-mds-border bg-mds-background/70 px-3 py-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-mds-foreground">After (Converted)</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-mds-muted-foreground">{formatBytes(image.size)}</span>
                    {diffBytes < 0 ? (
                      <span className="rounded-full bg-mds-success-subtle px-1.5 py-0.2 text-[10px] font-semibold text-mds-success-text">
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
                    alt={`Converted: ${image.fileName}`}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              </div>
            </div>
          ) : (
            /* Peek / Toggle Mode */
            <div className="flex flex-col items-center justify-center w-full h-full max-h-[70vh]">
              <div
                className="relative h-full max-h-[60vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-mds-input shadow-md flex items-center justify-center"
                style={{
                  backgroundImage: "repeating-conic-gradient(#e2e8f0 0% 25%, #ffffff 0% 50%)",
                  backgroundSize: "16px 16px",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={isHoldingOriginal ? image.originalUrl : image.url}
                  alt={isHoldingOriginal ? "Original" : "Converted"}
                  className="max-h-full max-w-full object-contain transition-opacity duration-75"
                />

                <span className="absolute top-3 left-3 rounded-md bg-black/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm shadow">
                  Showing: {isHoldingOriginal ? "Original (Before)" : "Converted (After)"}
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
                  className="rounded-xl border border-mds-input bg-mds-surface px-4 py-2 text-xs font-semibold text-mds-foreground shadow-xs transition active:bg-mds-primary active:text-mds-primary-foreground select-none cursor-pointer"
                >
                  Press &amp; Hold to Peek Original
                </button>
                <button
                  type="button"
                  onClick={() => setIsHoldingOriginal((v) => !v)}
                  className="rounded-xl bg-mds-background px-4 py-2 text-xs font-semibold text-mds-muted-foreground border border-mds-border hover:bg-mds-surface"
                >
                  Toggle View ({isHoldingOriginal ? "Switch to Converted" : "Switch to Original"})
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Dialog>
  )
}


