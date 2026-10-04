"use client"

import { ChangeEvent, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"
import JSZip from "jszip"
import { ToolIntro, InfoBox, PanelHeader, ToolPanel } from "@/components/tool-page"
import { FilePicker } from "@/components/form-controls"
import { DownloadIcon } from "@/components/icons"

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
    clearConvertedImages()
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
        <ToolPanel>
          <ToolIntro eyebrow="Local tool" title="Image Converter">
            Convert images to PNG, JPG, or WebP in your browser. Files stay on this device, with
            optional quality and width controls.
          </ToolIntro>

          <FilePicker
            className="mt-6"
            label="Choose images"
            description="Select or drag & drop JPG, PNG, WebP, GIF, or BMP files"
            accept="image/*"
            multiple
            onChange={handleFiles}
          />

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
                clearConvertedImages()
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
                      clearConvertedImages()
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
                      clearConvertedImages()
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

          {/* Transparency & Background Color Controls */}
          <div className="mt-5 rounded-2xl border border-[var(--ink-900)]/8 bg-[var(--page-cream)]/70 p-4 shadow-2xs">
            {outputFormat === "image/jpeg" ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--ink-900)]">
                    JPEG Background Fill Color
                  </span>
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                    No Alpha in JPEG
                  </span>
                </div>
                <p className="text-[11px] text-[var(--ink-700)]/80">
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
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="block text-xs font-semibold text-[var(--ink-900)]">
                      Transparency & Matte
                    </span>
                    <span className="text-[11px] text-[var(--ink-700)]/80">
                      {preserveTransparency
                        ? "Keep transparent background (alpha channel enabled)"
                        : "Flatten transparent areas onto solid background"}
                    </span>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={preserveTransparency}
                      onChange={(e) => {
                        setPreserveTransparency(e.target.checked)
                        clearConvertedImages()
                      }}
                      className="h-4 w-4 rounded accent-[var(--accent-rust)] cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-[var(--ink-900)]">
                      Preserve Alpha
                    </span>
                  </label>
                </div>

                {!preserveTransparency ? (
                  <div className="mt-3 pt-3 border-t border-[var(--ink-900)]/8 space-y-2.5">
                    <span className="block text-[11px] font-semibold text-[var(--ink-800)]">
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
              Quality: {Math.round(quality * 100)}%
            </label>
            <input
              id="quality"
              type="range"
              min="0.45"
              max="1"
              step="0.01"
              value={quality}
              disabled={outputFormat === "image/png" || (outputFormat === "image/webp" && webpLossless)}
              onChange={(event) => setQuality(Number(event.target.value))}
              className="w-full accent-[var(--accent-rust)] disabled:opacity-40"
            />
            {outputFormat === "image/png" ? (
              <p className="text-xs text-[var(--ink-700)]/72">PNG output ignores quality because it is naturally lossless.</p>
            ) : outputFormat === "image/webp" && webpLossless ? (
              <p className="text-xs text-[var(--ink-700)]/72">Lossless WebP preserves 100% pixel fidelity with alpha transparency.</p>
            ) : outputFormat === "image/avif" ? (
              <p className="text-xs text-emerald-700">Next-gen AVIF delivers up to 50% smaller sizes than JPG at equal visual quality.</p>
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
              className="mt-2 w-full rounded-2xl border border-[var(--ink-900)]/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent-rust)]"
            />
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {isConverting ? (
              <button
                type="button"
                onClick={cancelConversion}
                className="rounded-full bg-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700"
              >
                Cancel Conversion ({progress?.percent ?? 0}%)
              </button>
            ) : (
              <button
                type="button"
                onClick={convertImages}
                disabled={images.length === 0}
                className="rounded-full bg-[var(--ink-900)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--ink-800)] disabled:cursor-not-allowed disabled:opacity-45"
              >
                Convert Images
              </button>
            )}
            <button
              type="button"
              onClick={clearImages}
              disabled={images.length === 0 || isConverting}
              className="rounded-full border border-[var(--ink-900)]/10 bg-white px-5 py-3 text-sm font-semibold text-[var(--ink-800)] transition hover:border-[var(--ink-900)]/25 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Clear
            </button>
          </div>

          {isConverting && progress ? (
            <div className="mt-6 rounded-2xl border border-[var(--ink-900)]/10 bg-white p-4 shadow-sm animate-in fade-in duration-200">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--ink-900)]">
                <span className="flex items-center gap-2">
                  <span className="inline-block h-2 w-2 rounded-full bg-[var(--accent-rust)] animate-ping" />
                  Converting {progress.current} of {progress.total}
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
                Your selected images will appear here before conversion.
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
                    disabled={isConverting}
                  />
                ))}
              </div>
            )}
          </ToolPanel>

          <ToolPanel>
            <PanelHeader
              eyebrow="Output"
              title="Converted Images"
              badge={`${convertedImages.length} files / ${formatBytes(convertedSize)}${
                convertedImages.length > 0
                  ? netSavingsBytes > 0
                    ? ` (-${netSavingsPercent}%)`
                    : netSavingsBytes < 0
                    ? ` (+${netSavingsPercent}%)`
                    : ""
                  : ""
              }`}
            />

            {convertedImages.length > 0 ? (
              <div className="mt-5 grid grid-cols-3 gap-2.5 rounded-2xl border border-[var(--ink-900)]/8 bg-white p-3 shadow-sm sm:gap-3 sm:p-4">
                <div className="rounded-xl bg-[var(--page-cream)]/70 p-2.5 sm:p-3">
                  <span className="block text-[11px] font-medium text-[var(--ink-700)]/75">Original Total</span>
                  <span className="mt-0.5 block font-mono text-xs sm:text-sm font-semibold text-[var(--ink-900)]">
                    {formatBytes(totalOriginalConvertedSize)}
                  </span>
                </div>
                <div className="rounded-xl bg-[var(--page-cream)]/70 p-2.5 sm:p-3">
                  <span className="block text-[11px] font-medium text-[var(--ink-700)]/75">Converted Total</span>
                  <span className="mt-0.5 block font-mono text-xs sm:text-sm font-semibold text-[var(--ink-900)]">
                    {formatBytes(convertedSize)}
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
              </div>
            ) : null}

            {convertedImages.length > 1 ? (
              <div className="mt-5 rounded-2xl border border-[var(--ink-900)]/10 bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <div className="flex-1">
                    <label htmlFor="zip-name" className="block text-xs font-semibold text-[var(--ink-700)]">
                      Batch ZIP Archive Filename
                    </label>
                    <div className="relative mt-1.5 flex items-center">
                      <input
                        id="zip-name"
                        type="text"
                        value={zipFileName}
                        onChange={(e) => setZipFileName(e.target.value)}
                        placeholder="converted-images"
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
                      disabled={isZipping}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--ink-900)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--ink-800)] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <DownloadIcon className="h-4 w-4" />
                      {isZipping ? "Creating ZIP..." : `Download All (ZIP)`}
                    </button>
                    <button
                      type="button"
                      onClick={downloadAllIndividually}
                      disabled={isZipping}
                      title="Download each converted image as a separate file"
                      className="inline-flex items-center justify-center rounded-xl border border-[var(--ink-900)]/15 bg-white px-3 py-2.5 text-xs font-semibold text-[var(--ink-800)] transition hover:bg-[var(--page-cream)]"
                    >
                      Single Files
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-xs text-[var(--ink-700)]/70">
                  Downloading as ZIP bundles all {convertedImages.length} files at once and prevents browser multi-download popup warnings.
                </p>
              </div>
            ) : null}

            {convertedImages.length === 0 ? (
              <div className="mt-6 rounded-[1.4rem] border border-dashed border-[var(--ink-900)]/12 bg-[var(--page-cream)] p-8 text-center text-sm text-[var(--ink-700)]">
                Converted files will appear here with file size savings, instant download, and ZIP packaging.
              </div>
            ) : (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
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
          </ToolPanel>
        </div>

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
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 border border-emerald-200">
          <span>↓ {percent}%</span>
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
          0% change
        </span>
      )
    }
  }

  return (
    <article className="overflow-hidden rounded-[1.4rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)] shadow-sm">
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
          <p className="truncate text-sm font-semibold text-[var(--ink-900)]" title={title}>
            {title}
          </p>
          {originalSize !== undefined && convertedSize !== undefined ? (
            <div className="mt-1.5 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono text-[var(--ink-700)]/85">
                <span className="line-through opacity-65">{formatBytes(originalSize)}</span>
                <span className="font-semibold text-[var(--ink-900)]">→ {formatBytes(convertedSize)}</span>
              </div>
              <div>{statsBadge}</div>
            </div>
          ) : (
            <p className="mt-1 text-xs text-[var(--ink-700)]/75">{subtitle}</p>
          )}
        </div>
        {onCompare ? (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onCompare}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--ink-900)]/15 bg-white px-3 py-2 text-xs font-semibold text-[var(--ink-900)] shadow-2xs transition hover:bg-[var(--page-cream)]"
            >
              <CompareIcon className="h-3.5 w-3.5" />
              Compare
            </button>
            <button
              type="button"
              onClick={onAction}
              disabled={disabled}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--ink-900)] px-3 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-[var(--ink-800)] disabled:opacity-40"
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
            className="w-full rounded-full border border-[var(--ink-900)]/10 bg-white px-3 py-2 text-xs font-semibold text-[var(--ink-800)] transition hover:border-[var(--ink-900)]/25 disabled:opacity-40"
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
  let bitmap: ImageBitmap | null = null
  let canvas: HTMLCanvasElement | null = null

  try {
    bitmap = await createImageBitmap(file)
    const scale = maxWidth && bitmap.width > maxWidth ? maxWidth / bitmap.width : 1
    const width = Math.max(1, Math.round(bitmap.width * scale))
    const height = Math.max(1, Math.round(bitmap.height * scale))

    canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height

    const context = canvas.getContext("2d", { willReadFrequently: false })
    if (!context) {
      throw new Error("Canvas context is unavailable")
    }

    if (outputFormat === "image/jpeg" || fillBackground) {
      const validColor = isValidHexColor(backgroundColor) ? backgroundColor : "#ffffff"
      context.fillStyle = validColor
      context.fillRect(0, 0, width, height)
    }

    context.drawImage(bitmap, 0, 0, width, height)
    bitmap.close()
    bitmap = null

    const blob = await canvasToBlob(canvas, outputFormat, quality, webpLossless)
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
              title={`${preset.name} (${preset.hex})`}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                isSelected
                  ? "border-[var(--accent-rust)] bg-white text-[var(--ink-900)] font-semibold shadow-xs ring-1 ring-[var(--accent-rust)]/30"
                  : "border-[var(--ink-900)]/12 bg-white/70 text-[var(--ink-700)] hover:border-[var(--ink-900)]/30 hover:bg-white"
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
          className="h-9 w-10 cursor-pointer rounded-lg border border-[var(--ink-900)]/15 bg-white p-0.5 shadow-2xs"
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
            className="w-full rounded-lg border border-[var(--ink-900)]/12 bg-white px-3 py-1.5 font-mono text-xs font-medium text-[var(--ink-900)] outline-none transition focus:border-[var(--accent-rust)]"
          />
        </div>
        <div
          className="h-9 px-3 rounded-lg border border-[var(--ink-900)]/15 flex items-center justify-center font-mono text-xs font-semibold shadow-2xs"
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
              Before: <strong className="text-[var(--ink-900)]">{formatBytes(image.originalSize)}</strong>
            </span>
            <span className="text-[var(--ink-700)]">→</span>
            <span className="text-[var(--ink-700)]">
              After: <strong className="text-[var(--ink-900)]">{formatBytes(image.size)}</strong>
            </span>
            {diffBytes < 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">
                ↓ {diffPercent}% (-{formatBytes(Math.abs(diffBytes))})
              </span>
            ) : diffBytes > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                ↑ +{diffPercent}% (+{formatBytes(diffBytes)})
              </span>
            ) : (
              <span className="rounded-full bg-slate-200 px-2 py-0.5 font-medium text-slate-700">0%</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ink-900)] px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[var(--ink-800)]"
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              Download Converted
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
                <span className="pointer-events-none absolute top-3 right-3 z-20 rounded-md bg-[var(--ink-900)]/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm shadow">
                  After (Converted)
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
                  <span className="font-mono text-[var(--ink-700)]">{formatBytes(image.originalSize)}</span>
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
              <div className="flex flex-col rounded-2xl border border-[var(--ink-900)]/12 bg-white overflow-hidden shadow-sm">
                <div className="border-b border-[var(--ink-900)]/8 bg-[var(--page-cream)]/70 px-3 py-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--ink-900)]">After (Converted)</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[var(--ink-700)]">{formatBytes(image.size)}</span>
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
                className="relative h-full max-h-[60vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-[var(--ink-900)]/15 shadow-md flex items-center justify-center"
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
                  className="rounded-xl border border-[var(--ink-900)]/15 bg-white px-4 py-2 text-xs font-semibold text-[var(--ink-900)] shadow-xs transition active:bg-[var(--accent-rust)] active:text-white select-none cursor-pointer"
                >
                  Press &amp; Hold to Peek Original
                </button>
                <button
                  type="button"
                  onClick={() => setIsHoldingOriginal((v) => !v)}
                  className="rounded-xl bg-[var(--page-cream)] px-4 py-2 text-xs font-semibold text-[var(--ink-800)] border border-[var(--ink-900)]/10 hover:bg-white"
                >
                  Toggle View ({isHoldingOriginal ? "Switch to Converted" : "Switch to Original"})
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}


