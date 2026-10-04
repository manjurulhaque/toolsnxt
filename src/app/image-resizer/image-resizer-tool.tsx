"use client"

import { FilePicker, NumberField } from "@/components/form-controls"
import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react"
import { ToolIntro, InfoBox, PanelHeader, ToolPanel } from "@/components/tool-page"

type OutputFormat = "image/png" | "image/jpeg" | "image/webp"
type ResizeMode = "contain" | "cover" | "stretch"

type ImageItem = {
  id: string
  file: File
  url: string
}

type ResizedImage = {
  id: string
  fileName: string
  url: string
  size: number
  width: number
  height: number
}

type ProgressState = {
  current: number
  total: number
  percent: number
  activeName: string
}

const formatOptions: Array<{ label: string; value: OutputFormat; extension: string }> = [
  { label: "PNG", value: "image/png", extension: "png" },
  { label: "JPG", value: "image/jpeg", extension: "jpg" },
  { label: "WebP", value: "image/webp", extension: "webp" },
]

const presets = [
  { label: "Avatar", width: 512, height: 512 },
  { label: "Social", width: 1200, height: 630 },
  { label: "HD", width: 1280, height: 720 },
  { label: "Square", width: 1080, height: 1080 },
]

export function ImageResizerTool() {
  const [images, setImages] = useState<ImageItem[]>([])
  const [resizedImages, setResizedImages] = useState<ResizedImage[]>([])
  const [width, setWidth] = useState("800")
  const [height, setHeight] = useState("600")
  const [lockAspectRatio, setLockAspectRatio] = useState(true)
  const [resizeMode, setResizeMode] = useState<ResizeMode>("contain")
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("image/webp")
  const [quality, setQuality] = useState(0.9)
  const [background, setBackground] = useState("#ffffff")
  const [isResizing, setIsResizing] = useState(false)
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
    clearResizedImages()
    setMessage("Selection cleared.")
  }

  function clearResizedImages() {
    setResizedImages((currentImages) => {
      currentImages.forEach((image) => revokeUrl(image.url))
      return []
    })
  }

  function applyPreset(widthValue: number, heightValue: number) {
    setWidth(String(widthValue))
    setHeight(String(heightValue))
    clearResizedImages()
  }

  function updateWidth(nextWidth: string) {
    setWidth(nextWidth)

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
    const targetWidth = parseSize(width)
    const targetHeight = parseSize(height)

    if (images.length === 0) {
      setMessage("Add images before resizing.")
      return
    }

    if (!targetWidth || !targetHeight) {
      setMessage("Enter a valid width and height.")
      return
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
          const resized = await resizeImage(
            image.file,
            targetWidth,
            targetHeight,
            resizeMode,
            selectedFormat.value,
            selectedFormat.extension,
            quality,
            background,
            trackUrl,
          )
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

          <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {presets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset.width, preset.height)}
                className="rounded-full border border-[var(--ink-900)]/10 bg-[var(--page-cream)] px-4 py-2 text-sm font-semibold text-[var(--ink-700)] transition hover:bg-white"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <NumberField min="1" id="resize-width" label="Width" value={width} onChange={updateWidth} />
            <NumberField min="1" id="resize-height" label="Height" value={height} onChange={updateHeight} />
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

          <div className="mt-6">
            <label htmlFor="resize-mode" className="block text-sm font-medium">
              Resize mode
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
              <option value="contain">Fit inside canvas</option>
              <option value="cover">Fill and crop</option>
              <option value="stretch">Stretch to exact size</option>
            </select>
          </div>

          <div className="mt-6">
            <label htmlFor="format" className="block text-sm font-medium">
              Output format
            </label>
            <select
              id="format"
              value={outputFormat}
              onChange={(event) => {
                setOutputFormat(event.target.value as OutputFormat)
                clearResizedImages()
              }}
              className="mt-2 w-full rounded-2xl border border-[var(--ink-900)]/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent-rust)]"
            >
              {formatOptions.map((format) => (
                <option key={format.value} value={format.value}>
                  {format.label}
                </option>
              ))}
            </select>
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
              disabled={outputFormat === "image/png"}
              onChange={(event) => {
                setQuality(Number(event.target.value))
                clearResizedImages()
              }}
              className="w-full accent-[var(--accent-rust)] disabled:opacity-40"
            />
          </div>

          {resizeMode === "contain" || outputFormat === "image/jpeg" ? (
            <label htmlFor="background" className="mt-6 block text-sm font-medium">
              Background color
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
            <PanelHeader eyebrow="Output" title="Resized Images" badge={`${resizedImages.length} files / ${formatBytes(outputSize)}`} />

            {resizedImages.length > 1 ? (
              <button
                type="button"
                onClick={downloadAll}
                disabled={isResizing}
                className="mt-5 rounded-full bg-[var(--accent-gold)] px-5 py-3 text-sm font-semibold text-[var(--ink-900)] transition hover:bg-[var(--accent-sand)] disabled:opacity-40"
              >
                Download All
              </button>
            ) : null}

            {resizedImages.length === 0 ? (
              <div className="mt-6 rounded-[1.4rem] border border-dashed border-[var(--ink-900)]/12 bg-[var(--page-cream)] p-8 text-center text-sm text-[var(--ink-700)]">
                Resized files will appear here with download buttons.
              </div>
            ) : (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {resizedImages.map((image) => (
                  <ImageCard
                    key={image.id}
                    imageUrl={image.url}
                    title={image.fileName}
                    subtitle={`${image.width} x ${image.height} / ${formatBytes(image.size)}`}
                    actionLabel="Download"
                    onAction={() => downloadImage(image)}
                    disabled={isResizing}
                  />
                ))}
              </div>
            )}
          </ToolPanel>
        </div>
    </>
  )
}

function ImageCard({
  imageUrl,
  title,
  subtitle,
  actionLabel,
  onAction,
  disabled = false,
}: {
  imageUrl: string
  title: string
  subtitle: string
  actionLabel: string
  onAction: () => void
  disabled?: boolean
}) {
  return (
    <article className="overflow-hidden rounded-[1.4rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)]">
      <div className="aspect-[4/3] bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl} alt={title} className="h-full w-full object-contain" />
      </div>
      <div className="space-y-3 p-4">
        <div>
          <p className="truncate text-sm font-semibold">{title}</p>
          <p className="mt-1 text-xs text-[var(--ink-700)]/75">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onAction}
          disabled={disabled}
          className="w-full rounded-full border border-[var(--ink-900)]/10 bg-white px-3 py-2 text-xs font-semibold text-[var(--ink-800)] transition hover:border-[var(--ink-900)]/25 disabled:opacity-40"
        >
          {actionLabel}
        </button>
      </div>
    </article>
  )
}

async function resizeImage(
  file: File,
  targetWidth: number,
  targetHeight: number,
  resizeMode: ResizeMode,
  outputFormat: OutputFormat,
  extension: string,
  quality: number,
  background: string,
  trackUrl: (url: string) => string,
): Promise<ResizedImage> {
  let bitmap: ImageBitmap | null = null
  let canvas: HTMLCanvasElement | null = null

  try {
    bitmap = await createImageBitmap(file)
    canvas = document.createElement("canvas")
    canvas.width = targetWidth
    canvas.height = targetHeight

    const context = canvas.getContext("2d", { willReadFrequently: false })
    if (!context) {
      throw new Error("Canvas is unavailable")
    }

    if (resizeMode === "contain" || outputFormat === "image/jpeg") {
      context.fillStyle = background
      context.fillRect(0, 0, targetWidth, targetHeight)
    } else {
      context.clearRect(0, 0, targetWidth, targetHeight)
    }

    context.imageSmoothingEnabled = true
    context.imageSmoothingQuality = "high"

    const drawBox = getDrawBox(bitmap.width, bitmap.height, targetWidth, targetHeight, resizeMode)
    context.drawImage(bitmap, drawBox.x, drawBox.y, drawBox.width, drawBox.height)
    bitmap.close()
    bitmap = null

    const blob = await canvasToBlob(canvas, outputFormat, quality)

    return {
      id: `${file.name}-${Date.now()}-${crypto.randomUUID()}`,
      fileName: `${stripExtension(file.name)}-${targetWidth}x${targetHeight}.${extension}`,
      url: trackUrl(URL.createObjectURL(blob)),
      size: blob.size,
      width: targetWidth,
      height: targetHeight,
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

function canvasToBlob(canvas: HTMLCanvasElement, type: OutputFormat, quality: number) {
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
      type === "image/png" ? undefined : quality,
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
