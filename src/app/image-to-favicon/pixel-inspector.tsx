"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { ToolActions, ToolResult } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import type { BgMode, CropMode, MaskShape } from "./image-to-favicon-tool"

export type ScalingAlgorithm = "multipass" | "bicubic" | "nearest"
export type SharpenLevel = "off" | "subtle" | "crisp" | "high"

export interface LegibilityReport {
  totalPixels: number
  visiblePixels: number
  fillPercent: number
  averageLuminance: number
  contrastOnLight: number
  contrastOnDark: number
  status: "excellent" | "good" | "warning"
  headline: string
  tips: string[]
}

interface PixelInspectorProps {
  sourceImageUrl?: string
  sourceWidth?: number
  sourceHeight?: number
  cropMode: CropMode
  zoom: number
  panX: number
  panY: number
  padding: number
  maskShape: MaskShape
  borderRadius: number
  bgMode: BgMode
  solidColor: string
  gradientColor1: string
  gradientColor2: string
  gradientAngle: number
  contrastBorder: boolean
  borderColor: string
  dropShadow: boolean
  scalingAlgorithm: ScalingAlgorithm
  sharpenLevel: SharpenLevel
  onUpdatePadding?: (newPadding: number) => void
  onToggleBorder?: () => void
  onSetSharpen?: (level: SharpenLevel) => void
}

export function drawImageMultiPass(
  destCtx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  srcW: number,
  srcH: number,
  destX: number,
  destY: number,
  destW: number,
  destH: number,
  algorithm: ScalingAlgorithm,
) {
  destCtx.imageSmoothingEnabled = algorithm !== "nearest"
  if (algorithm === "nearest") {
    destCtx.imageSmoothingQuality = "low"
    destCtx.drawImage(source, 0, 0, srcW, srcH, destX, destY, destW, destH)
    return
  }

  if (algorithm === "bicubic") {
    destCtx.imageSmoothingQuality = "high"
    destCtx.drawImage(source, 0, 0, srcW, srcH, destX, destY, destW, destH)
    return
  }

  // Progressive multi-pass downscaling (halving step-down)
  if (srcW > destW * 2 || srcH > destH * 2) {
    let curCanvas = document.createElement("canvas")
    curCanvas.width = srcW
    curCanvas.height = srcH
    const curCtx = curCanvas.getContext("2d")
    if (!curCtx) {
      destCtx.imageSmoothingQuality = "high"
      destCtx.drawImage(source, 0, 0, srcW, srcH, destX, destY, destW, destH)
      return
    }

    curCtx.imageSmoothingEnabled = true
    curCtx.imageSmoothingQuality = "high"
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
      curW = nextW
      curH = nextH
    }

    destCtx.imageSmoothingEnabled = true
    destCtx.imageSmoothingQuality = "high"
    destCtx.drawImage(curCanvas, 0, 0, curW, curH, destX, destY, destW, destH)
    curCanvas.width = 0
    curCanvas.height = 0
    return
  }

  destCtx.imageSmoothingQuality = "high"
  destCtx.drawImage(source, 0, 0, srcW, srcH, destX, destY, destW, destH)
}

export function applyMicroSharpening(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  level: SharpenLevel,
) {
  if (level === "off") return

  const factorMap: Record<SharpenLevel, number> = {
    off: 0,
    subtle: 0.16,
    crisp: 0.32,
    high: 0.52,
  }
  const strength = factorMap[level]
  if (!strength) return

  const imgData = ctx.getImageData(0, 0, width, height)
  const data = imgData.data
  const copy = new Uint8ClampedArray(data)

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4
      const alpha = copy[idx + 3]
      if (alpha === 0) continue

      for (let c = 0; c < 3; c++) {
        const center = copy[idx + c]
        const top = copy[((y - 1) * width + x) * 4 + c]
        const bottom = copy[((y + 1) * width + x) * 4 + c]
        const left = copy[(y * width + (x - 1)) * 4 + c]
        const right = copy[(y * width + (x + 1)) * 4 + c]

        const laplacian = 4 * center - (top + bottom + left + right)
        const val = center + laplacian * strength
        data[idx + c] = Math.max(0, Math.min(255, Math.round(val)))
      }
    }
  }

  ctx.putImageData(imgData, 0, 0)
}

export function analyzeLegibility(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): LegibilityReport {
  const imgData = ctx.getImageData(0, 0, width, height)
  const data = imgData.data
  const totalPixels = width * height
  let visiblePixels = 0
  let totalLuminance = 0

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3]
    if (a > 24) {
      visiblePixels++
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
      totalLuminance += lum
    }
  }

  const fillPercent = Math.round((visiblePixels / totalPixels) * 100)
  const avgLum = visiblePixels > 0 ? totalLuminance / visiblePixels : 255

  const lumIconNorm = (avgLum + 0.05) / 255
  const lumLightNorm = 0.94
  const lumDarkNorm = 0.12

  const rawLightContrast = (lumLightNorm + 0.05) / (lumIconNorm + 0.05)
  const rawDarkContrast = (lumIconNorm + 0.05) / (lumDarkNorm + 0.05)

  const contrastOnLight = Number(
    (rawLightContrast >= 1 ? rawLightContrast : 1 / rawLightContrast).toFixed(1),
  )
  const contrastOnDark = Number(
    (rawDarkContrast >= 1 ? rawDarkContrast : 1 / rawDarkContrast).toFixed(1),
  )

  const tips: string[] = []
  let status: "excellent" | "good" | "warning" = "excellent"
  let headline = "Crisp & Legible at 16×16"

  if (fillPercent < 25) {
    status = "warning"
    headline = "Artwork Too Small at 16px"
    tips.push("Artwork fills under 25% of the 16×16 canvas. Lower Icon Padding or use Extract Symbol to enlarge.")
  } else if (fillPercent > 92) {
    status = "good"
    headline = "Tight Margins at 16px"
    tips.push("Artwork fills >90% of the grid. Consider adding 4-8% padding so the icon has breathing room.")
  }

  if (contrastOnDark < 2.2 && fillPercent > 0) {
    tips.push("Low contrast against dark tabs. Enable Smart Contrast Border or choose a lighter background.")
    if (status !== "warning") status = "good"
  }

  if (contrastOnLight < 2.2 && fillPercent > 0) {
    tips.push("Low contrast against light tabs. Consider a darker background or contrast border.")
    if (status !== "warning") status = "good"
  }

  if (tips.length === 0) {
    tips.push("Artwork fill and edge contrast are well balanced for optimal tab legibility across all browser themes.")
  }

  return {
    totalPixels,
    visiblePixels,
    fillPercent,
    averageLuminance: Math.round(avgLum),
    contrastOnLight,
    contrastOnDark,
    status,
    headline,
    tips,
  }
}

export function PixelInspectorCard({
  sourceImageUrl,
  sourceWidth,
  sourceHeight,
  cropMode,
  zoom,
  panX,
  panY,
  padding,
  maskShape,
  borderRadius,
  bgMode,
  solidColor,
  gradientColor1,
  gradientColor2,
  gradientAngle,
  contrastBorder,
  borderColor,
  dropShadow,
  scalingAlgorithm,
  sharpenLevel,
  onUpdatePadding,
  onToggleBorder,
  onSetSharpen,
}: PixelInspectorProps) {
  const [inspectSize, setInspectSize] = useState<16 | 32>(16)
  const [showGrid, setShowGrid] = useState(true)
  const [previewBg, setPreviewBg] = useState<"checker" | "light" | "dark">("checker")
  const [hoverPixel, setHoverPixel] = useState<{
    x: number
    y: number
    hex: string
    alpha: number
  } | null>(null)
  const [report, setReport] = useState<LegibilityReport | null>(null)

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null)

  const paintMagnifiedView = useCallback(
    (micro: HTMLCanvasElement, size: number) => {
      const mainCanvas = canvasRef.current
      if (!mainCanvas) return
      const ctx = mainCanvas.getContext("2d")
      if (!ctx) return

      const displaySize = 256
      mainCanvas.width = displaySize
      mainCanvas.height = displaySize

      ctx.clearRect(0, 0, displaySize, displaySize)

      // Optional background behind transparency
      if (previewBg === "light") {
        ctx.fillStyle = "#f1f5f9"
        ctx.fillRect(0, 0, displaySize, displaySize)
      } else if (previewBg === "dark") {
        ctx.fillStyle = "#1e293b"
        ctx.fillRect(0, 0, displaySize, displaySize)
      }

      // Paint micro canvas magnified with pixelated sharpness
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(micro, 0, 0, size, size, 0, 0, displaySize, displaySize)

      // Draw pixel grid lines
      if (showGrid) {
        const pixelWidth = displaySize / size
        ctx.strokeStyle = previewBg === "dark" ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.08)"
        ctx.lineWidth = 1

        for (let i = 1; i < size; i++) {
          const pos = Math.round(i * pixelWidth) - 0.5
          // vertical
          ctx.beginPath()
          ctx.moveTo(pos, 0)
          ctx.lineTo(pos, displaySize)
          ctx.stroke()
          // horizontal
          ctx.beginPath()
          ctx.moveTo(0, pos)
          ctx.lineTo(displaySize, pos)
          ctx.stroke()
        }
      }
    },
    [previewBg, showGrid],
  )

  // Render micro canvas (16px or 32px) and paint magnified view
  useEffect(() => {
    if (!sourceImageUrl) {
      return
    }

    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      const size = inspectSize
      const microCanvas = document.createElement("canvas")
      microCanvas.width = size
      microCanvas.height = size
      const ctx = microCanvas.getContext("2d")
      if (!ctx) return

      ctx.clearRect(0, 0, size, size)

      const drawShape = (c: CanvasRenderingContext2D, inset: number = 0) => {
        const s = Math.max(1, size - inset * 2)
        const x = inset
        const y = inset
        c.beginPath()
        if (maskShape === "circle") {
          c.arc(size / 2, size / 2, s / 2, 0, Math.PI * 2)
        } else if (maskShape === "squircle") {
          const r = s * 0.225
          if (typeof c.roundRect === "function") {
            c.roundRect(x, y, s, s, r)
          } else {
            c.rect(x, y, s, s)
          }
        } else if (maskShape === "rounded") {
          const r = s * (borderRadius / 100)
          if (typeof c.roundRect === "function") {
            c.roundRect(x, y, s, s, r)
          } else {
            c.rect(x, y, s, s)
          }
        } else {
          c.rect(x, y, s, s)
        }
      }

      // Draw background
      if (bgMode === "solid") {
        drawShape(ctx, 0)
        ctx.fillStyle = solidColor
        ctx.fill()
      } else if (bgMode === "gradient") {
        drawShape(ctx, 0)
        const angleRad = (gradientAngle * Math.PI) / 180
        const half = size / 2
        const dx = Math.cos(angleRad) * half
        const dy = Math.sin(angleRad) * half
        const grad = ctx.createLinearGradient(half - dx, half - dy, half + dx, half + dy)
        grad.addColorStop(0, gradientColor1)
        grad.addColorStop(1, gradientColor2)
        ctx.fillStyle = grad
        ctx.fill()
      }

      // Clip for image drawing
      ctx.save()
      drawShape(ctx, 0)
      ctx.clip()

      const pad = Math.round(size * (padding / 100))
      const availableSize = Math.max(1, size - pad * 2)

      const srcW = sourceWidth || img.naturalWidth
      const srcH = sourceHeight || img.naturalHeight

      if (cropMode === "contain") {
        const scale = Math.min(availableSize / srcW, availableSize / srcH)
        const width = Math.max(1, Math.round(srcW * scale))
        const height = Math.max(1, Math.round(srcH * scale))
        const x = Math.round((size - width) / 2)
        const y = Math.round((size - height) / 2)
        drawImageMultiPass(ctx, img, srcW, srcH, x, y, width, height, scalingAlgorithm)
      } else if (cropMode === "cover") {
        const aspect = srcW / srcH
        let sx = 0
        let sy = 0
        let sw = srcW
        let sh = srcH
        if (aspect > 1) {
          sw = srcH
          sx = (srcW - srcH) / 2
        } else if (aspect < 1) {
          sh = srcW
          sy = (srcH - srcW) / 2
        }
        const x = Math.round((size - availableSize) / 2)
        const y = Math.round((size - availableSize) / 2)

        // Draw cropped section through intermediate canvas
        const cropCanvas = document.createElement("canvas")
        cropCanvas.width = sw
        cropCanvas.height = sh
        const cropCtx = cropCanvas.getContext("2d")
        if (cropCtx) {
          cropCtx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh)
          drawImageMultiPass(ctx, cropCanvas, sw, sh, x, y, availableSize, availableSize, scalingAlgorithm)
        }
      } else {
        // focus
        const minDim = Math.min(srcW, srcH)
        const effectiveZoom = Math.max(1, zoom)
        const cropSize = Math.max(1, Math.round(minDim / effectiveZoom))
        const maxX = Math.max(0, srcW - cropSize)
        const maxY = Math.max(0, srcH - cropSize)
        const sx = Math.max(0, Math.min(srcW - cropSize, Math.round((panX / 100) * maxX)))
        const sy = Math.max(0, Math.min(srcH - cropSize, Math.round((panY / 100) * maxY)))
        const x = Math.round((size - availableSize) / 2)
        const y = Math.round((size - availableSize) / 2)

        const focusCanvas = document.createElement("canvas")
        focusCanvas.width = cropSize
        focusCanvas.height = cropSize
        const focusCtx = focusCanvas.getContext("2d")
        if (focusCtx) {
          focusCtx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, cropSize, cropSize)
          drawImageMultiPass(ctx, focusCanvas, cropSize, cropSize, x, y, availableSize, availableSize, scalingAlgorithm)
        }
      }

      ctx.restore()

      // Sharpening
      applyMicroSharpening(ctx, size, size, sharpenLevel)

      // Contrast border
      if (contrastBorder) {
        const strokeWidth = 1
        drawShape(ctx, 0.5)
        ctx.lineWidth = strokeWidth
        ctx.strokeStyle = borderColor
        ctx.stroke()
      }

      offscreenCanvasRef.current = microCanvas

      // Legibility analysis
      const analysis = analyzeLegibility(ctx, size, size)
      setReport(analysis)

      // Now paint magnified view to visible canvas
      paintMagnifiedView(microCanvas, size)
    }

    img.src = sourceImageUrl
  }, [
    sourceImageUrl,
    sourceWidth,
    sourceHeight,
    inspectSize,
    cropMode,
    zoom,
    panX,
    panY,
    padding,
    maskShape,
    borderRadius,
    bgMode,
    solidColor,
    gradientColor1,
    gradientColor2,
    gradientAngle,
    contrastBorder,
    borderColor,
    dropShadow,
    scalingAlgorithm,
    sharpenLevel,
    paintMagnifiedView,
  ])

  // Repaint when grid or background changes
  useEffect(() => {
    if (offscreenCanvasRef.current) {
      paintMagnifiedView(offscreenCanvasRef.current, inspectSize)
    }
  }, [paintMagnifiedView, inspectSize])

  function handleMouseMove(e: React.MouseEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    inspectPixel(
      Math.floor(((e.clientX - rect.left) / rect.width) * inspectSize),
      Math.floor(((e.clientY - rect.top) / rect.height) * inspectSize),
    )
  }

  function inspectPixel(x: number, y: number) {
    if (x < 0 || x >= inspectSize || y < 0 || y >= inspectSize) return
    const context = offscreenCanvasRef.current?.getContext("2d")
    if (!context) return
    const p = context.getImageData(x, y, 1, 1).data
    const hex = `#${((1 << 24) + (p[0] << 16) + (p[1] << 8) + p[2]).toString(16).slice(1).toUpperCase()}`
    const alpha = Math.round((p[3] / 255) * 100)
    setHoverPixel({ x, y, hex, alpha })
  }

  function handleMouseLeave() {
    setHoverPixel(null)
  }

  return (
    <ToolResult title="16×16 Pixel Inspector & Legibility" description="Magnify standard tab pixels at 1600% zoom with live diagnostics and edge-contrast health checks.">
      <ToolActions gap={2} role="group" aria-label="Pixel magnification">
          <Button
            size="small"
            onClick={() => setInspectSize(16)}
            aria-pressed={inspectSize === 16}
            variant={inspectSize === 16 ? "primary" : "secondary"}
          >
            16×16 (1600% Zoom)
          </Button>
          <Button
            size="small"
            onClick={() => setInspectSize(32)}
            aria-pressed={inspectSize === 32}
            variant={inspectSize === 32 ? "primary" : "secondary"}
          >
            32×32 (800% Zoom)
          </Button>
      </ToolActions>


      {sourceImageUrl ? (
        <div className="mt-4 grid gap-6 @2xl:grid-cols-[minmax(0,280px)_minmax(0,1fr)]">
          {/* Magnified Canvas Column */}
          <div className="flex flex-col items-center">
            <div
              className="relative aspect-square w-full max-w-[256px] rounded-2xl border-2 border-mds-border shadow-sm overflow-hidden select-none cursor-crosshair focus-within:ring-2 focus-within:ring-mds-primary"
              style={{
                backgroundImage:
                  previewBg === "checker"
                    ? "repeating-conic-gradient(#e2e8f0 0% 25%, #ffffff 0% 50%)"
                    : undefined,
                backgroundSize: "16px 16px",
              }}
            >
              <canvas
                ref={canvasRef}
                width={256}
                height={256}
                tabIndex={0}
                aria-label="Magnified favicon pixels. Use arrow keys to inspect."
                aria-describedby="favicon-pixel-readout"
                onFocus={() => inspectPixel(0, 0)}
                onBlur={handleMouseLeave}
                onKeyDown={(event) => {
                  const x = hoverPixel?.x ?? 0
                  const y = hoverPixel?.y ?? 0
                  switch (event.key) {
                    case "ArrowLeft":
                      inspectPixel(x - 1, y)
                      break
                    case "ArrowRight":
                      inspectPixel(x + 1, y)
                      break
                    case "ArrowUp":
                      inspectPixel(x, y - 1)
                      break
                    case "ArrowDown":
                      inspectPixel(x, y + 1)
                      break
                    default:
                      return
                  }
                  event.preventDefault()
                }}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className="h-full w-full"
                style={{ imageRendering: "pixelated" }}
              />

              {/* Hover indicator overlay */}
              {hoverPixel && (
                <div
                  className="pointer-events-none absolute border border-[var(--accent-rust)] shadow-sm"
                  style={{
                    left: `${(hoverPixel.x / inspectSize) * 100}%`,
                    top: `${(hoverPixel.y / inspectSize) * 100}%`,
                    width: `${100 / inspectSize}%`,
                    height: `${100 / inspectSize}%`,
                    backgroundColor: "rgba(194, 65, 12, 0.2)",
                  }}
                />
              )}
            </div>

            {/* Canvas Controls */}
            <div className="mt-3 flex w-full max-w-[256px] flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--ink-700)]">
              <label className="flex items-center gap-1.5 cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={showGrid}
                  onChange={(e) => setShowGrid(e.target.checked)}
                  className="h-3 w-3 accent-[var(--accent-rust)]"
                />
                <span>Pixel Grid</span>
              </label>

              {/* Background Picker */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPreviewBg("checker")}
                  title="Checkerboard (Alpha)"
                  className={`h-4 w-4 rounded border ${
                    previewBg === "checker" ? "ring-2 ring-[var(--accent-rust)]" : "border-slate-300"
                  }`}
                  style={{
                    backgroundImage: "repeating-conic-gradient(#cbd5e1 0% 25%, #fff 0% 50%)",
                    backgroundSize: "6px 6px",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setPreviewBg("light")}
                  title="Light Tab Background"
                  className={`h-4 w-4 rounded border bg-slate-100 ${
                    previewBg === "light" ? "ring-2 ring-[var(--accent-rust)]" : "border-slate-300"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setPreviewBg("dark")}
                  title="Dark Tab Background"
                  className={`h-4 w-4 rounded border bg-slate-900 ${
                    previewBg === "dark" ? "ring-2 ring-[var(--accent-rust)]" : "border-slate-600"
                  }`}
                />
              </div>
            </div>

            {/* Pixel Color Readout */}
            <div id="favicon-pixel-readout" className="mt-2.5 w-full max-w-[256px] rounded-xl border border-[var(--ink-900)]/8 bg-[var(--page-cream)]/70 px-3 py-1.5 font-mono text-[11px] flex items-center justify-between">
              {hoverPixel ? (
                <>
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-3 w-3 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: hoverPixel.hex }}
                    />
                    <span>
                      ({hoverPixel.x}, {hoverPixel.y})
                    </span>
                  </div>
                  <span className="font-semibold text-[var(--ink-900)]">{hoverPixel.hex}</span>
                  <span className="text-[10px] text-mds-muted-foreground">{hoverPixel.alpha}% α</span>
                </>
              ) : (
                <span className="text-center w-full text-mds-muted-foreground text-[10px]">
                  Hover over a pixel or use the arrow keys
                </span>
              )}
            </div>
          </div>

          {/* Diagnostics Column */}
          <div className="space-y-4">
            {report && (
              <>
                {/* Health Status Banner */}
                <div
                  className={`rounded-2xl border p-4 transition ${
                    report.status === "excellent"
                      ? "border-emerald-500/25 bg-emerald-50/70 text-emerald-950"
                      : report.status === "good"
                      ? "border-sky-500/25 bg-sky-50/70 text-sky-950"
                      : "border-amber-500/25 bg-amber-50/70 text-amber-950"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-base">
                        {report.status === "excellent" ? "🟢" : report.status === "good" ? "🔵" : "⚠️"}
                      </span>
                      <h4 className="text-sm font-bold">{report.headline}</h4>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        report.status === "excellent"
                          ? "bg-emerald-600 text-white"
                          : report.status === "good"
                          ? "bg-sky-700 text-white"
                          : "bg-amber-600 text-white"
                      }`}
                    >
                      {report.fillPercent}% Fill Ratio
                    </span>
                  </div>

                  <ul className="mt-2.5 space-y-1.5 text-xs text-[var(--ink-800)]">
                    {report.tips.map((tip, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-[var(--accent-rust)] font-bold">•</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Key Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-xl border border-[var(--ink-900)]/8 bg-white p-3 text-center">
                    <span className="block text-[10px] font-semibold uppercase text-mds-muted-foreground">
                      Pixel Fill
                    </span>
                    <span className="mt-0.5 text-base font-extrabold text-[var(--ink-900)]">
                      {report.visiblePixels} / {report.totalPixels}
                    </span>
                    <span className="text-[10px] text-emerald-800 font-medium">
                      {report.fillPercent}% of grid
                    </span>
                  </div>

                  <div className="rounded-xl border border-[var(--ink-900)]/8 bg-white p-3 text-center">
                    <span className="block text-[10px] font-semibold uppercase text-mds-muted-foreground">
                      Light Contrast
                    </span>
                    <span className="mt-0.5 text-base font-extrabold text-[var(--ink-900)]">
                      {report.contrastOnLight}:1
                    </span>
                    <span className={`text-[10px] font-medium ${report.contrastOnLight >= 3 ? "text-emerald-800" : "text-amber-800"}`}>
                      {report.contrastOnLight >= 3 ? "High Contrast" : "Low Contrast"}
                    </span>
                  </div>

                  <div className="rounded-xl border border-[var(--ink-900)]/8 bg-white p-3 text-center">
                    <span className="block text-[10px] font-semibold uppercase text-mds-muted-foreground">
                      Dark Contrast
                    </span>
                    <span className="mt-0.5 text-base font-extrabold text-[var(--ink-900)]">
                      {report.contrastOnDark}:1
                    </span>
                    <span className={`text-[10px] font-medium ${report.contrastOnDark >= 3 ? "text-emerald-800" : "text-amber-800"}`}>
                      {report.contrastOnDark >= 3 ? "High Contrast" : "Low Contrast"}
                    </span>
                  </div>

                  <div className="rounded-xl border border-[var(--ink-900)]/8 bg-white p-3 text-center">
                    <span className="block text-[10px] font-semibold uppercase text-mds-muted-foreground">
                      Downscaler
                    </span>
                    <span className="mt-0.5 text-xs font-bold text-mds-foreground uppercase">
                      {scalingAlgorithm === "multipass"
                        ? "Stepped"
                        : scalingAlgorithm === "bicubic"
                        ? "Bicubic"
                        : "Nearest"}
                    </span>
                    <span className="text-[10px] text-mds-muted-foreground">
                      Sharpen: {sharpenLevel}
                    </span>
                  </div>
                </div>

                {/* Quick 1-Click Optimizer Chips */}
                <div className="rounded-xl border border-[var(--ink-900)]/8 bg-[var(--page-cream)]/60 p-3 space-y-2">
                  <span className="block text-[11px] font-semibold text-[var(--ink-800)]">
                    Quick 16px Legibility Tweaks:
                  </span>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {onUpdatePadding && (
                      <>
                        <button
                          type="button"
                          onClick={() => onUpdatePadding(4)}
                          className="rounded-lg border border-[var(--ink-900)]/12 bg-white px-2.5 py-1 text-[11px] font-medium transition hover:border-[var(--accent-rust)] hover:text-[var(--accent-rust)]"
                        >
                          Compact 4% Padding
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdatePadding(12)}
                          className="rounded-lg border border-[var(--ink-900)]/12 bg-white px-2.5 py-1 text-[11px] font-medium transition hover:border-[var(--accent-rust)] hover:text-[var(--accent-rust)]"
                        >
                          Generous 12% Padding
                        </button>
                      </>
                    )}
                    {onToggleBorder && (
                      <button
                        type="button"
                        onClick={onToggleBorder}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                          contrastBorder
                            ? "border-[var(--accent-rust)] bg-[var(--accent-rust)]/10 text-[var(--accent-rust)] font-semibold"
                            : "border-[var(--ink-900)]/12 bg-white hover:border-[var(--accent-rust)] hover:text-[var(--accent-rust)]"
                        }`}
                      >
                        {contrastBorder ? "✓ 1px Border Enabled" : "+ Add Contrast Border"}
                      </button>
                    )}
                    {onSetSharpen && sharpenLevel === "off" && (
                      <button
                        type="button"
                        onClick={() => onSetSharpen("subtle")}
                        className="rounded-lg border border-[var(--ink-900)]/12 bg-white px-2.5 py-1 text-[11px] font-medium transition hover:border-[var(--accent-rust)] hover:text-[var(--accent-rust)]"
                      >
                        + Enable Micro-Sharpening
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-dashed border-[var(--ink-900)]/12 bg-[var(--page-cream)]/50 p-6 text-center text-xs text-[var(--ink-700)]">
          Upload an image to inspect sub-pixel downscaling and legibility at 16×16.
        </div>
      )}
    </ToolResult>
  )
}
