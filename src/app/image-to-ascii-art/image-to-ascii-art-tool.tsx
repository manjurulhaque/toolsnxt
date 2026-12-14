"use client"

import { useEffect, useId, useRef, useState } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { ResetButton } from "@/components/tools/actions"
import { FileList, FilePicker } from "@/components/tools/files"
import { ToolActions, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Dialog } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/field"
import { Badge } from "@/components/ui/surface"
import { copyToClipboard, downloadBlob, downloadTextFile } from "@/lib/browser-actions"
import {
  AsciiResult,
  ColorMode,
  TerminalTheme,
  Tone,
  DitherAlgorithm,
  EdgeMode,
  MonospaceFont,
  TONE_MAPS,
  TERMINAL_THEMES,
  DITHER_OPTIONS,
  EDGE_MODES,
  MONOSPACE_FONTS,
  loadImage,
  toAnsiString,
  toHtmlDocument,
  toHtmlSnippet,
  asciiToPngBlob,
  asciiToSvg,
} from "./ascii-export"
import { SAMPLE_PRESETS, SamplePreset } from "./ascii-samples"
import { AsciiWorkerBridge, WorkerJobPayload, executeAsciiDirect } from "./ascii-worker"

type ImageItem = {
  name: string
  url: string
  width: number
  height: number
  size: number
}

type ViewTab = "terminal" | "raw" | "export"

export function ImageToAsciiArtTool() {
  const [image, setImage] = useState<ImageItem | null>(null)
  const [fileError, setFileError] = useState("")
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null)
  const [workerBenchmark, setWorkerBenchmark] = useState<{ durationMs: number; isWorker: boolean } | null>(null)
  const [asciiResult, setAsciiResult] = useState<AsciiResult | null>(null)
  const [width, setWidth] = useState("100")
  const [tone, setTone] = useState<Tone>("standard")
  const [customToneChars, setCustomToneChars] = useState("")
  const [colorMode, setColorMode] = useState<ColorMode>("color")
  const [terminalTheme, setTerminalTheme] = useState<TerminalTheme>("obsidian")
  const [fontFamily, setFontFamily] = useState<MonospaceFont>("modern")
  const [crtScanlines, setCrtScanlines] = useState(false)
  const [crtGlow, setCrtGlow] = useState(true)
  const [zoom, setZoom] = useState(1.0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [autoUpdate, setAutoUpdate] = useState(true)
  const [dither, setDither] = useState<DitherAlgorithm>("floyd-steinberg")
  const [edgeMode, setEdgeMode] = useState<EdgeMode>("none")
  const [edgeThreshold, setEdgeThreshold] = useState(35)
  const [brailleThreshold, setBrailleThreshold] = useState(128)
  const [contrast, setContrast] = useState("1")
  const [brightness, setBrightness] = useState(0)
  const [gamma, setGamma] = useState(1.0)
  const [sharpen, setSharpen] = useState(0)
  const [invert, setInvert] = useState(false)
  const [aspectCorrection, setAspectCorrection] = useState(0.48)
  const [fontSize, setFontSize] = useState(10)
  const [viewTab, setViewTab] = useState<ViewTab>("terminal")
  const [isConverting, setIsConverting] = useState(false)
  const [isExportingPng, setIsExportingPng] = useState(false)
  const [exportMessage, setExportMessage] = useState("")
  const [message, setMessage] = useState("Choose an image or select a sample preset to generate ASCII art.")

  const workerBridgeRef = useRef<AsciiWorkerBridge | null>(null)
  const sourceRequest = useRef(0)
  const conversionRequest = useRef(0)
  const filePickerRef = useRef<HTMLInputElement>(null)
  const terminalTitleId = useId()

  // Initialize Web Worker instance on mount & terminate on unmount
  useEffect(() => {
    workerBridgeRef.current = new AsciiWorkerBridge()
    return () => {
      sourceRequest.current += 1
      conversionRequest.current += 1
      workerBridgeRef.current?.terminate()
    }
  }, [])

  const imageUrl = image?.url
  useEffect(() => () => {
    if (imageUrl?.startsWith("blob:")) URL.revokeObjectURL(imageUrl)
  }, [imageUrl])

  function resetResult() {
    conversionRequest.current += 1
    setIsConverting(false)
    setAsciiResult(null)
    setWorkerBenchmark(null)
    setIsFullscreen(false)
    setExportMessage("")
  }

  async function handleFile(file: File) {
    const request = ++sourceRequest.current
    setFileError("")
    if (!file.type.startsWith("image/")) {
      setFileError("Choose a valid image file.")
      return
    }

    const objectUrl = URL.createObjectURL(file)
    try {
      const img = await loadImage(objectUrl)
      if (request !== sourceRequest.current) {
        URL.revokeObjectURL(objectUrl)
        return
      }
      resetResult()
      setSelectedPresetId(null)
      setImage({
        name: file.name,
        url: objectUrl,
        width: img.naturalWidth,
        height: img.naturalHeight,
        size: file.size,
      })
      setMessage(`${file.name} (${img.naturalWidth}×${img.naturalHeight}) ready. Click "Generate ASCII" or tune parameters.`)
    } catch {
      URL.revokeObjectURL(objectUrl)
      if (request === sourceRequest.current) setFileError("This image could not be opened.")
    }
  }

  function loadSamplePreset(preset: SamplePreset) {
    sourceRequest.current += 1
    setFileError("")
    resetResult()
    setSelectedPresetId(preset.id)
    setImage({
      name: `${preset.title}.svg`,
      url: preset.dataUrl,
      width: preset.width,
      height: preset.height,
      size: 4096,
    })

    const rec = preset.recommended
    if (rec.width) setWidth(rec.width)
    if (rec.tone) {
      setTone(rec.tone)
      setCustomToneChars("")
    }
    if (rec.colorMode) setColorMode(rec.colorMode)
    if (rec.terminalTheme) setTerminalTheme(rec.terminalTheme)
    if (rec.fontFamily) setFontFamily(rec.fontFamily)
    if (rec.dither) setDither(rec.dither)
    if (rec.edgeMode) setEdgeMode(rec.edgeMode)
    if (rec.edgeThreshold !== undefined) setEdgeThreshold(rec.edgeThreshold)
    if (rec.brailleThreshold !== undefined) setBrailleThreshold(rec.brailleThreshold)
    if (rec.contrast !== undefined) setContrast(rec.contrast)
    if (rec.brightness !== undefined) setBrightness(rec.brightness)
    if (rec.gamma !== undefined) setGamma(rec.gamma)
    if (rec.sharpen !== undefined) setSharpen(rec.sharpen)
    if (rec.invert !== undefined) setInvert(rec.invert)
    if (rec.crtScanlines !== undefined) setCrtScanlines(rec.crtScanlines)
    if (rec.crtGlow !== undefined) setCrtGlow(rec.crtGlow)

    setMessage(`Loaded "${preset.title}" preset with optimized studio parameters.`)
  }

  function handleAutoMeasureAspect() {
    if (typeof document === "undefined") return
    const canvas = document.createElement("canvas")
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const fontConfig = MONOSPACE_FONTS[fontFamily]
    const testSize = 100
    ctx.font = `${testSize}px ${fontConfig.family}`
    const metrics = ctx.measureText("M")
    const charW = metrics.width || 60
    const cellH = testSize * 1.15
    const ratio = Number((charW / cellH).toFixed(2))
    const clampedRatio = Math.min(Math.max(ratio, 0.35), 0.65)
    setAspectCorrection(clampedRatio)
    setMessage(`Calibrated font aspect ratio to ${clampedRatio.toFixed(2)}x based on ${fontConfig.label}.`)
  }

  function resetTuning() {
    setContrast("1")
    setBrightness(0)
    setGamma(1.0)
    setSharpen(0)
    setInvert(false)
    setAspectCorrection(0.48)
    setDither("floyd-steinberg")
    setEdgeMode("none")
    setEdgeThreshold(35)
    setBrailleThreshold(128)
    setFontFamily("modern")
    setCrtScanlines(false)
    setCrtGlow(true)
    setZoom(1.0)
    setMessage("Tuning parameters reset to default studio values.")
  }

  // Live Auto-Update effect: debounces rendering by 160ms on slider change
  useEffect(() => {
    if (!autoUpdate || !image) return
    const timer = setTimeout(() => {
      convertImage()
    }, 160)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    autoUpdate,
    image,
    width,
    tone,
    customToneChars,
    invert,
    contrast,
    brightness,
    gamma,
    sharpen,
    dither,
    edgeMode,
    edgeThreshold,
    brailleThreshold,
    aspectCorrection,
  ])

  async function convertImage() {
    if (!image) {
      setMessage("Choose an image before converting.")
      return
    }

    const request = ++conversionRequest.current
    setIsConverting(true)
    setExportMessage("")
    setMessage("Processing through multithreaded engine...")

    try {
      const activeToneMap = customToneChars.trim()
        ? customToneChars
        : TONE_MAPS[tone]?.chars || TONE_MAPS.standard.chars

      const clampedWidth = clampNumber(width, 24, 240, 100)
      const img = await loadImage(image.url)
      if (request !== conversionRequest.current) return
      const naturalAspect = img.naturalHeight / img.naturalWidth
      const fontAspect = aspectCorrection

      let sampleWidth = clampedWidth
      let sampleHeight = Math.max(1, Math.round(clampedWidth * naturalAspect * fontAspect))
      let outputWidth = clampedWidth
      let outputHeight = sampleHeight
      const isBraille = tone === "braille"

      if (isBraille) {
        sampleWidth = clampedWidth * 2
        const rawSampleHeight = Math.max(4, Math.round(clampedWidth * naturalAspect * fontAspect * 4))
        sampleHeight = Math.ceil(rawSampleHeight / 4) * 4
        outputHeight = sampleHeight / 4
        outputWidth = clampedWidth
      }

      const canvas = document.createElement("canvas")
      canvas.width = sampleWidth
      canvas.height = sampleHeight
      const ctx = canvas.getContext("2d", { willReadFrequently: true })
      if (!ctx) throw new Error("Canvas is unavailable")
      ctx.drawImage(img, 0, 0, sampleWidth, sampleHeight)
      const pixels = ctx.getImageData(0, 0, sampleWidth, sampleHeight).data

      const payload: WorkerJobPayload = {
        pixels,
        sampleWidth,
        sampleHeight,
        outputWidth,
        outputHeight,
        isBraille,
        options: {
          tone,
          toneChars: activeToneMap,
          invert,
          contrast: clampFloat(contrast, 0.4, 2.6, 1),
          brightness: clampFloat(String(brightness), -80, 80, 0),
          gamma: clampFloat(String(gamma), 0.4, 2.5, 1),
          sharpen: clampNumber(String(sharpen), 0, 100, 0),
          dither,
          edgeMode,
          edgeThreshold: clampNumber(String(edgeThreshold), 10, 95, 35),
          brailleThreshold: clampNumber(String(brailleThreshold), 20, 240, 128),
        },
      }

      let response: { result: AsciiResult; durationMs: number; isWorker: boolean }
      if (workerBridgeRef.current) {
        response = await workerBridgeRef.current.process(payload)
      } else {
        response = { ...executeAsciiDirect(payload), isWorker: false }
      }

      if (request !== conversionRequest.current) return
      setAsciiResult(response.result)
      setWorkerBenchmark({ durationMs: response.durationMs, isWorker: response.isWorker })
      const ditherLabel = DITHER_OPTIONS[dither].label
      const toneLabel = TONE_MAPS[tone]?.label || "Custom"
      const edgeLabel = edgeMode !== "none" ? ` • ${EDGE_MODES[edgeMode].label}` : ""
      const engineLabel = response.isWorker ? "Web Worker" : "Main Thread"
      setMessage(`Generated ${response.result.width}×${response.result.height} ASCII art (${response.result.charCount.toLocaleString()} chars) in ${response.durationMs}ms via ${engineLabel} • ${toneLabel} • ${ditherLabel}${edgeLabel}.`)
    } catch (error) {
      if (request !== conversionRequest.current) return
      console.error("Image to ASCII conversion failed", error)
      setMessage("Could not convert that image. Try a different file.")
    } finally {
      if (request === conversionRequest.current) setIsConverting(false)
    }
  }

  async function handleCopy(text: string, label: string) {
    const copied = await copyToClipboard(text, undefined, { announce: false })
    setExportMessage(copied ? `${label} copied.` : `Could not copy ${label}. Try again or download the file.`)
  }

  function downloadPlainText() {
    if (!asciiResult) return
    downloadTextFile(asciiResult.text, `${sanitizeFileName(image?.name || "ascii")}.txt`)
  }

  function downloadHtmlDoc() {
    if (!asciiResult) return
    const themeBg = TERMINAL_THEMES[terminalTheme].bg
    const fontStr = MONOSPACE_FONTS[fontFamily].family
    const html = toHtmlDocument(
      asciiResult.lines,
      image?.name || "ASCII Art",
      themeBg,
      colorMode,
      fontStr,
    )
    downloadTextFile(html, `${sanitizeFileName(image?.name || "ascii")}.html`, "text/html;charset=utf-8")
  }

  function downloadAnsiFile() {
    if (!asciiResult) return
    const ansi = toAnsiString(asciiResult.lines)
    downloadTextFile(ansi, `${sanitizeFileName(image?.name || "ascii")}.ansi`)
  }

  async function downloadPngImage() {
    if (!asciiResult) return
    setIsExportingPng(true)
    try {
      const themeBg = TERMINAL_THEMES[terminalTheme].bg
      const fontStr = MONOSPACE_FONTS[fontFamily].family
      const blob = await asciiToPngBlob(asciiResult, colorMode, themeBg, Math.max(12, fontSize * 1.4), fontStr)
      downloadBlob(blob, `${sanitizeFileName(image?.name || "ascii")}-ascii.png`)
    } catch (err) {
      console.error("Failed to render PNG", err)
      setExportMessage("Failed to export PNG image. Try again.")
    } finally {
      setIsExportingPng(false)
    }
  }

  function downloadSvgFile() {
    if (!asciiResult) return
    const themeBg = TERMINAL_THEMES[terminalTheme].bg
    const fontStr = MONOSPACE_FONTS[fontFamily].family
    const svg = asciiToSvg(asciiResult, colorMode, themeBg, Math.max(10, fontSize), fontStr)
    downloadTextFile(svg, `${sanitizeFileName(image?.name || "ascii")}.svg`, "image/svg+xml;charset=utf-8")
  }

  function clearImage() {
    sourceRequest.current += 1
    setFileError("")
    resetResult()
    setImage(null)
    setSelectedPresetId(null)
    setMessage("Image cleared.")
    filePickerRef.current?.focus()
  }

  const terminalPreview = asciiResult ? (
    <TerminalCanvasViewer
      result={asciiResult}
      colorMode={colorMode}
      theme={terminalTheme}
      fontSize={fontSize}
      fontFamily={fontFamily}
      crtScanlines={crtScanlines}
      crtGlow={crtGlow}
      zoom={zoom}
      onSetZoom={setZoom}
      onToggleScanlines={() => setCrtScanlines((prev) => !prev)}
      onToggleGlow={() => setCrtGlow((prev) => !prev)}
      onSetFontFamily={setFontFamily}
      dither={dither}
      edgeMode={edgeMode}
      workerBenchmark={workerBenchmark}
    />
  ) : null

  return (
    <ToolWorkspace settings={(
      <ToolSettings title="Image settings">
        <div className="@container space-y-mds-3">
          <FilePicker
            inputRef={filePickerRef}
            label="Choose image"
            description="Select or drop a PNG, JPG, WebP, SVG, or GIF."
            accept="image/*"
            error={fileError}
            onFiles={([file]) => handleFile(file)}
          />
          {image ? (
            <FileList label="Source file" items={[{ id: image.url, file: { name: image.name, size: image.size } }]} />
          ) : null}
          {/* Preset Sample Gallery */}
          <div className="mt-6 rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)]/70 p-4 space-y-3">
            <div>
              <h3 className="text-mds-label">Sample presets</h3>
              <p className="text-mds-caption text-mds-muted-foreground">Choose a sample to load its image and recommended settings.</p>
            </div>

            <div className="grid grid-cols-2 @md:grid-cols-3 gap-2">
              {SAMPLE_PRESETS.map((preset) => {
                const isSelected = selectedPresetId === preset.id
                return (
                  <button
                    key={preset.id}
                    aria-pressed={isSelected}
                    type="button"
                    onClick={() => loadSamplePreset(preset)}
                    className={`group relative flex flex-col items-start overflow-hidden rounded-xl border p-2 text-left transition ${
                      isSelected
                        ? "border-[var(--accent-rust)] bg-white shadow-xs ring-1 ring-[var(--accent-rust)]"
                        : "border-[var(--ink-900)]/10 bg-white/70 hover:border-[var(--ink-900)]/25 hover:bg-white"
                    }`}
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-black/5 border border-[var(--ink-900)]/5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={preset.dataUrl}
                        alt={preset.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                      <span
                        className={`absolute bottom-1 left-1 rounded px-1 py-0.5 text-[8px] font-semibold uppercase tracking-wider border shadow-2xs ${preset.badgeColor}`}
                      >
                        {preset.badge}
                      </span>
                    </div>

                    <span className="mt-1.5 text-xs font-bold text-[var(--ink-900)] group-hover:text-mds-primary transition-colors truncate w-full">
                      {preset.title}
                    </span>
                    <span className="text-[9px] text-mds-muted-foreground line-clamp-1 leading-tight mt-0.5">
                      {preset.subtitle}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Resolution & Grid Sizing */}
          <div className="mt-6 rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)]/70 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-800)]">
                Output Width & Columns
              </span>
              <span className="font-mono text-xs font-bold text-mds-primary">
                {width} cols
              </span>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="range"
                aria-label="Output width"
                min="24"
                max="240"
                step="4"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                className="w-full accent-[var(--accent-rust)]"
              />
              <input
                type="number"
                aria-label="Output columns"
                min="24"
                max="240"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                className="w-20 rounded-xl border border-[var(--ink-900)]/12 bg-white px-2.5 py-1 text-center font-mono text-xs outline-none focus:border-[var(--accent-rust)]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
              <span className="text-mds-muted-foreground">Presets:</span>
              {[
                { label: "40 (Mobile)", val: "40" },
                { label: "80 (Terminal)", val: "80" },
                { label: "120 (Standard)", val: "120" },
                { label: "160 (High-Res)", val: "160" },
                { label: "200 (Poster)", val: "200" },
              ].map((p) => (
                <button
                  key={p.val}
                  aria-pressed={width === p.val}
                  type="button"
                  onClick={() => setWidth(p.val)}
                  className={`rounded-md px-2 py-0.5 font-medium transition ${
                    width === p.val
                      ? "bg-mds-primary text-mds-primary-foreground shadow-2xs"
                      : "border border-[var(--ink-900)]/10 bg-white text-[var(--ink-800)] hover:border-[var(--ink-900)]/30"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Character Aspect Correction */}
            <div className="border-t border-[var(--ink-900)]/8 pt-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--ink-700)]">Font Aspect Stretch:</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAutoMeasureAspect}
                    className="rounded-md border border-[var(--ink-900)]/12 bg-white px-2 py-0.5 text-[10px] font-semibold text-mds-primary hover:bg-[var(--page-cream)] transition shadow-2xs"
                    title="Calibrate aspect ratio by measuring the active monospace font"
                  >
                    📐 Auto-Calibrate
                  </button>
                  <span className="font-mono font-semibold text-mds-primary">{aspectCorrection.toFixed(2)}x</span>
                </div>
              </div>

              <input
                type="range"
                aria-label="Font aspect stretch"
                min="0.35"
                max="0.65"
                step="0.01"
                value={aspectCorrection}
                onChange={(e) => setAspectCorrection(Number(e.target.value))}
                className="w-full accent-[var(--accent-rust)]"
              />

              <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                <span className="text-mds-muted-foreground">Aspect Presets:</span>
                {[
                  { label: "0.38 (Condensed)", val: 0.38 },
                  { label: "0.48 (Standard)", val: 0.48 },
                  { label: "0.55 (Wide Console)", val: 0.55 },
                  { label: "0.62 (Broad IBM)", val: 0.62 },
                ].map((ap) => (
                  <button
                    key={ap.val}
                    aria-pressed={Math.abs(aspectCorrection - ap.val) < 0.015}
                    type="button"
                    onClick={() => setAspectCorrection(ap.val)}
                    className={`rounded px-1.5 py-0.5 font-medium transition ${
                      Math.abs(aspectCorrection - ap.val) < 0.015
                        ? "bg-mds-primary text-mds-primary-foreground"
                        : "border border-[var(--ink-900)]/10 bg-white/80 hover:bg-white text-[var(--ink-800)]"
                    }`}
                  >
                    {ap.label}
                  </button>
                ))}
              </div>

              {/* Live Auto-Update toggle */}
              <div className="pt-1.5 border-t border-[var(--ink-900)]/8">
                <label className="flex items-center gap-2 text-xs font-medium text-[var(--ink-800)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoUpdate}
                    onChange={(e) => setAutoUpdate(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[var(--accent-rust)] rounded"
                  />
                  <span className="flex items-center gap-1.5">
                    <span className="text-amber-500 font-bold">⚡</span>
                    <span>Live Auto-Update (Instant re-render on slider change)</span>
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Color Mode Selector */}
          <div className="mt-6 rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)]/70 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-800)]">
                Color Styling Mode
              </span>
              <span className="rounded-full bg-[var(--accent-rust)]/10 px-2 py-0.5 text-[10px] font-semibold text-mds-primary">
                {colorMode.toUpperCase()}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 @md:grid-cols-3">
              {[
                { id: "color", label: "TrueColor RGB", sub: "24-bit original", icon: "🌈" },
                { id: "monochrome", label: "Monochrome", sub: "Classic ASCII", icon: "⚪" },
                { id: "retro-matrix", label: "Phosphor Green", sub: "1982 CRT", icon: "🟢" },
                { id: "retro-amber", label: "Amber CRT", sub: "Warm vintage", icon: "🟠" },
                { id: "cyberpunk", label: "Cyberpunk", sub: "Cyan & Magenta", icon: "⚡" },
              ].map((m) => (
                <button
                  key={m.id}
                  aria-pressed={colorMode === m.id}
                  type="button"
                  onClick={() => setColorMode(m.id as ColorMode)}
                  className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition ${
                    colorMode === m.id
                      ? "border-[var(--accent-rust)] bg-white shadow-xs ring-1 ring-[var(--accent-rust)]"
                      : "border-[var(--ink-900)]/10 bg-white/70 hover:border-[var(--ink-900)]/25 hover:bg-white"
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs">{m.icon}</span>
                    <span className="text-xs font-bold text-[var(--ink-900)]">{m.label}</span>
                  </div>
                  <span className="mt-0.5 text-[10px] text-mds-muted-foreground">{m.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Character Tone Ramp */}
          <div className="mt-6 rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)]/70 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-800)]">
                Character Density & Matrix Ramp
              </span>
              <span className="font-mono text-[10px] text-mds-muted-foreground">
                {customToneChars ? `${customToneChars.length} custom chars` : `${TONE_MAPS[tone]?.chars.length} glyphs`}
              </span>
            </div>

            <div className="grid grid-cols-2 @md:grid-cols-3 gap-1.5">
              {(Object.keys(TONE_MAPS) as Tone[]).map((t) => {
                const item = TONE_MAPS[t]
                const isSelected = tone === t && !customToneChars
                return (
                  <button
                    key={t}
                    aria-pressed={tone === t}
                    type="button"
                    onClick={() => {
                      setTone(t)
                      setCustomToneChars("")
                    }}
                    className={`rounded-xl border p-2 text-left transition ${
                      isSelected
                        ? "border-[var(--accent-rust)] bg-white shadow-xs ring-1 ring-[var(--accent-rust)]"
                        : "border-[var(--ink-900)]/10 bg-white/70 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[var(--ink-900)]">{item.label}</span>
                      {item.badge && (
                        <span className="text-[9px] font-semibold text-mds-primary bg-[var(--accent-rust)]/10 px-1 py-0.5 rounded">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-[10px] text-mds-muted-foreground truncate mt-0.5">{item.chars}</div>
                  </button>
                )
              })}
            </div>

            {/* Braille Special Threshold Slider */}
            {tone === "braille" && !customToneChars && (
              <div className="rounded-xl border border-teal-500/20 bg-teal-500/5 p-3 space-y-2 mt-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-teal-900">Braille Dot Sensitivity:</span>
                  <span className="font-mono font-bold text-teal-700">{brailleThreshold}</span>
                </div>
                <input
                  type="range"
                  aria-label="Braille threshold"
                  min="30"
                  max="220"
                  step="2"
                  value={brailleThreshold}
                  onChange={(e) => setBrailleThreshold(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
                <p className="text-[10px] text-teal-900/80 leading-normal">
                  Unicode Braille packs 8 subpixel dots (2×4 matrix <code>⠀</code>–<code>⣿</code>) per character cell for 8× higher resolution. Lower thresholds create delicate stippling; higher values add dense dot coverage.
                </p>
              </div>
            )}

            {/* Custom Character Ramp */}
            <div className="border-t border-[var(--ink-900)]/8 pt-3 space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="custom-tone" className="text-[11px] font-medium text-[var(--ink-700)]">
                  Or Custom Character Ramp (dark to light):
                </label>
                {customToneChars && (
                  <button
                    type="button"
                    onClick={() => setCustomToneChars((prev) => prev.split("").reverse().join(""))}
                    className="text-[10px] font-semibold text-mds-primary hover:underline inline-flex items-center gap-1"
                  >
                    <span>⇄ Invert Ramp</span>
                  </button>
                )}
              </div>
              <input
                id="custom-tone"
                type="text"
                value={customToneChars}
                onChange={(e) => setCustomToneChars(e.target.value)}
                placeholder="e.g.  .:-=+*#%@"
                className="w-full rounded-xl border border-[var(--ink-900)]/12 bg-white px-3 py-1.5 font-mono text-xs outline-none focus:border-[var(--accent-rust)]"
              />
              <div className="flex flex-wrap items-center gap-1 pt-0.5 text-[10px]">
                <span className="text-mds-muted-foreground">Insert preset:</span>
                {[
                  { name: "Punctuation", chars: " .,:;!?" },
                  { name: "Letters", chars: " .oO0@" },
                  { name: "Shades", chars: " ░▒▓█" },
                  { name: "Cross", chars: " ·+xX#" },
                ].map((p) => (
                  <button
                    key={p.name}
                    aria-pressed={customToneChars === p.chars}
                    type="button"
                    onClick={() => setCustomToneChars(p.chars)}
                    className="rounded-md border border-[var(--ink-900)]/10 bg-white/80 px-1.5 py-0.5 font-mono text-[var(--ink-800)] hover:bg-white"
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Dithering Engine Selector */}
          <div className="mt-6 rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)]/70 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-800)]">
                Dithering & Diffusion Engine
              </span>
              <span className="rounded-full bg-[var(--accent-rust)]/10 px-2 py-0.5 text-[10px] font-semibold text-mds-primary">
                {DITHER_OPTIONS[dither].label}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(DITHER_OPTIONS) as DitherAlgorithm[]).map((alg) => {
                const opt = DITHER_OPTIONS[alg]
                const isSelected = dither === alg
                return (
                  <button
                    key={alg}
                    aria-pressed={dither === alg}
                    type="button"
                    onClick={() => setDither(alg)}
                    className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition ${
                      isSelected
                        ? "border-[var(--accent-rust)] bg-white shadow-xs ring-1 ring-[var(--accent-rust)]"
                        : "border-[var(--ink-900)]/10 bg-white/70 hover:border-[var(--ink-900)]/25 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs font-bold text-[var(--ink-900)]">{opt.label}</span>
                      {alg === "floyd-steinberg" && (
                        <span className="text-[9px] font-semibold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded">
                          Best
                        </span>
                      )}
                    </div>
                    <span className="mt-0.5 text-[10px] font-medium text-[var(--ink-700)]">{opt.sub}</span>
                    <span className="mt-1 text-[9px] text-mds-muted-foreground line-clamp-2 leading-tight">
                      {opt.desc}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Sobel Edge Detection & Contour Engine */}
          <div className="mt-6 rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)]/70 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-800)]">
                Sobel Contour & Edge Detection
              </span>
              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                {EDGE_MODES[edgeMode].label}
              </span>
            </div>

            <div className="grid grid-cols-2 @md:grid-cols-3 gap-2">
              {(Object.keys(EDGE_MODES) as EdgeMode[]).map((em) => {
                const opt = EDGE_MODES[em]
                const isSelected = edgeMode === em
                return (
                  <button
                    key={em}
                    aria-pressed={edgeMode === em}
                    type="button"
                    onClick={() => setEdgeMode(em)}
                    className={`flex flex-col items-start rounded-xl border p-2 text-left transition ${
                      isSelected
                        ? "border-[var(--accent-rust)] bg-white shadow-xs ring-1 ring-[var(--accent-rust)]"
                        : "border-[var(--ink-900)]/10 bg-white/70 hover:bg-white"
                    }`}
                  >
                    <span className="text-xs font-bold text-[var(--ink-900)]">{opt.label}</span>
                    <span className="mt-0.5 text-[9px] text-mds-muted-foreground leading-tight">{opt.sub}</span>
                  </button>
                )
              })}
            </div>

            {edgeMode !== "none" && (
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 space-y-2 mt-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-indigo-950">Edge Threshold Sensitivity:</span>
                  <span className="font-mono font-bold text-indigo-700">{edgeThreshold}</span>
                </div>
                <input
                  type="range"
                  aria-label="Edge threshold"
                  min="10"
                  max="90"
                  step="2"
                  value={edgeThreshold}
                  onChange={(e) => setEdgeThreshold(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
                <p className="text-[10px] text-indigo-800/80 leading-normal">
                  Contours are mapped to directional text glyphs (<code>/</code>, <code>\</code>, <code>|</code>, <code>-</code>, <code>+</code>) following pixel gradients. Lower thresholds capture subtler details; higher values isolate bold silhouettes.
                </p>
              </div>
            )}
          </div>

          {/* Luminance, Contrast, Gamma & Sharpening Suite */}
          <div className="mt-6 rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)]/70 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-800)]">
                Luminance & Tuning Suite
              </span>
              <button
                type="button"
                onClick={resetTuning}
                className="text-[11px] font-semibold text-mds-primary hover:underline"
              >
                Reset Tuning
              </button>
            </div>

            {/* Contrast */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--ink-700)]">Contrast:</span>
                <span className="font-mono font-bold text-mds-primary">
                  {clampFloat(contrast, 0.4, 2.6, 1).toFixed(1)}x
                </span>
              </div>
              <input
                type="range"
                aria-label="Contrast"
                min="0.4"
                max="2.6"
                step="0.1"
                value={clampFloat(contrast, 0.4, 2.6, 1)}
                onChange={(event) => setContrast(event.target.value)}
                className="w-full accent-[var(--accent-rust)]"
              />
            </div>

            {/* Brightness */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--ink-700)]">Brightness Offset:</span>
                <span className="font-mono font-bold text-mds-primary">
                  {brightness > 0 ? `+${brightness}` : brightness}
                </span>
              </div>
              <input
                type="range"
                aria-label="Brightness"
                min="-60"
                max="60"
                step="2"
                value={brightness}
                onChange={(event) => setBrightness(Number(event.target.value))}
                className="w-full accent-[var(--accent-rust)]"
              />
            </div>

            {/* Gamma */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--ink-700)]">Gamma Correction:</span>
                <span className="font-mono font-bold text-mds-primary">
                  {gamma.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                aria-label="Gamma"
                min="0.5"
                max="2.2"
                step="0.05"
                value={gamma}
                onChange={(event) => setGamma(Number(event.target.value))}
                className="w-full accent-[var(--accent-rust)]"
              />
            </div>

            {/* Sharpening */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--ink-700)]">Laplacian Sharpening:</span>
                <span className="font-mono font-bold text-mds-primary">
                  {sharpen}%
                </span>
              </div>
              <input
                type="range"
                aria-label="Laplacian sharpening"
                min="0"
                max="100"
                step="5"
                value={sharpen}
                onChange={(event) => setSharpen(Number(event.target.value))}
                className="w-full accent-[var(--accent-rust)]"
              />
            </div>

            {/* Invert */}
            <label className="flex items-center gap-2.5 pt-1 text-xs font-medium text-[var(--ink-800)] cursor-pointer border-t border-[var(--ink-900)]/8">
              <input
                type="checkbox"
                checked={invert}
                onChange={(event) => setInvert(event.target.checked)}
                className="h-3.5 w-3.5 accent-[var(--accent-rust)] rounded"
              />
              <span>Invert Luminance (Negative text rendering)</span>
            </label>
          </div>

          {/* Terminal Canvas Background & Typeface */}
          <div className="mt-6 rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)]/70 p-4 space-y-3">
            <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-800)]">
              Terminal Theme & Environment
            </span>

            <div className="flex flex-wrap gap-2">
              {(Object.keys(TERMINAL_THEMES) as TerminalTheme[]).map((th) => {
                const item = TERMINAL_THEMES[th]
                const isSelected = terminalTheme === th
                return (
                  <button
                    key={th}
                    aria-pressed={terminalTheme === th}
                    type="button"
                    onClick={() => setTerminalTheme(th)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      isSelected
                        ? "border-[var(--accent-rust)] bg-white shadow-xs ring-1 ring-[var(--accent-rust)] text-[var(--ink-900)]"
                        : "border-[var(--ink-900)]/10 bg-white/70 text-[var(--ink-700)] hover:bg-white"
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-black/20"
                      style={{ backgroundColor: item.bg }}
                    />
                    <span>{item.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Monospace Typeface */}
            <div className="border-t border-[var(--ink-900)]/8 pt-3 space-y-1.5">
              <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-800)]">
                Monospace Typeface
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {(Object.keys(MONOSPACE_FONTS) as MonospaceFont[]).map((mf) => {
                  const item = MONOSPACE_FONTS[mf]
                  const isSelected = fontFamily === mf
                  return (
                    <button
                      key={mf}
                      aria-pressed={fontFamily === mf}
                      type="button"
                      onClick={() => setFontFamily(mf)}
                      className={`rounded-xl border p-2 text-left transition ${
                        isSelected
                          ? "border-[var(--accent-rust)] bg-white shadow-xs ring-1 ring-[var(--accent-rust)]"
                          : "border-[var(--ink-900)]/10 bg-white/70 hover:bg-white"
                      }`}
                    >
                      <span className="text-xs font-bold text-[var(--ink-900)]">{item.label}</span>
                      <span className="block mt-0.5 text-[9px] text-mds-muted-foreground truncate">{item.desc}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* CRT Effects */}
            <div className="border-t border-[var(--ink-900)]/8 pt-3 flex flex-wrap items-center gap-4 text-xs font-medium text-[var(--ink-800)]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={crtScanlines}
                  onChange={(e) => setCrtScanlines(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[var(--accent-rust)] rounded"
                />
                <span>⚡ CRT Scanlines</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={crtGlow}
                  onChange={(e) => setCrtGlow(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[var(--accent-rust)] rounded"
                />
                <span>✨ Phosphor Bloom</span>
              </label>
            </div>
          </div>

          <ToolActions>
            <Button onClick={convertImage} disabled={!image} loading={isConverting}>
              {isConverting ? "Generating ASCII..." : "Generate ASCII"}
            </Button>
            <ResetButton type="button" onClick={clearImage} disabled={!image && !fileError} label="Clear" />
          </ToolActions>
          <p role="status" className="wrap-anywhere text-mds-body-sm text-mds-muted-foreground">{message}</p>
        </div>
      </ToolSettings>
    )}>
      <Stack gap={4} className="@container">
        <ToolResult
          title="Source Image"
          actions={<Badge>{image ? image.width + "?" + image.height + " px ? " + formatBytes(image.size) : "No file"}</Badge>}
        >
          <div className="flex min-h-[220px] items-center justify-center overflow-hidden rounded-[1.5rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)] p-4">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image.url} alt={image.name} className="max-h-[380px] w-full object-contain" />
            ) : (
              <p className="text-center text-sm text-[var(--ink-700)]">
                Your selected image will appear here.
              </p>
            )}
          </div>
        </ToolResult>

        <ToolResult title="ASCII Terminal & Export" busy={isConverting}>
          <ToolActions role="group" aria-label="Output view" gap={2}>
            {([["terminal", "Terminal View"], ["raw", "Raw Text"], ["export", "Export Suite"]] as const).map(([view, label]) => (
              <Button key={view} size="small" variant={viewTab === view ? "primary" : "secondary"}
                aria-pressed={viewTab === view} onClick={() => setViewTab(view)}>
                {label}
              </Button>
            ))}
          </ToolActions>
          {asciiResult ? (
            <div className="mt-4 space-y-4">
              {/* Terminal View Sub-tab */}
              {viewTab === "terminal" && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[11px] text-mds-muted-foreground">
                        {asciiResult.width}×{asciiResult.height} • {asciiResult.charCount.toLocaleString()} chars
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-medium text-[var(--ink-700)]">Font Size:</span>
                      <input
                        type="range"
                        aria-label="Font size"
                        min="6"
                        max="18"
                        step="1"
                        value={fontSize}
                        onChange={(e) => setFontSize(Number(e.target.value))}
                        className="w-24 accent-[var(--accent-rust)]"
                      />
                      <span className="font-mono text-[11px] font-semibold text-mds-primary">{fontSize}px</span>
                    </div>
                  </div>

                  <Button variant="secondary" size="small" aria-haspopup="dialog" onClick={() => setIsFullscreen(true)}>
                    Fullscreen
                  </Button>
                  {isFullscreen ? (
                    <Dialog labelledBy={terminalTitleId} onClose={() => setIsFullscreen(false)} className="max-w-[90rem]">
                      <Stack gap={3}>
                        <ToolActions className="justify-between">
                          <h2 id={terminalTitleId} className="text-mds-h3">Fullscreen terminal</h2>
                          <Button variant="secondary" onClick={() => setIsFullscreen(false)}>Exit fullscreen</Button>
                        </ToolActions>
                        {terminalPreview}
                      </Stack>
                    </Dialog>
                  ) : terminalPreview}
                </div>
              )}

              {/* Raw Text Sub-tab */}
              {viewTab === "raw" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-[var(--ink-700)]">
                    <span>Monochrome Plain Monospace Text</span>
                    <span className="font-mono">{asciiResult.lineCount} lines</span>
                  </div>
                  <Textarea
                    wrap="off"
                    value={asciiResult.text}
                    readOnly
                    rows={18}
                    className="whitespace-pre font-mds-mono"
                    aria-label="Raw ASCII text"
                  />
                </div>
              )}

              <div className="space-y-mds-3 border-t border-mds-border pt-mds-3">
                <h3 className="text-mds-label">Export formats</h3>
                <div role="status" className="text-mds-body-sm text-mds-muted-foreground">{exportMessage}</div>
                <div className="grid gap-mds-2 @lg:grid-cols-2">
                  {[
                    { label: "Plain Text", format: "TXT", download: downloadPlainText, copyLabel: "Copy text", copy: () => asciiResult.text },
                    { label: "Color Webpage", format: "HTML", download: downloadHtmlDoc, copyLabel: "Copy HTML snippet", copy: () => toHtmlSnippet(asciiResult.lines, colorMode) },
                    { label: "Rendered Image", format: "PNG", download: downloadPngImage },
                    { label: "Vector Graphic", format: "SVG", download: downloadSvgFile },
                    { label: "Terminal ANSI", format: "ANSI", download: downloadAnsiFile, copyLabel: "Copy ANSI", copy: () => toAnsiString(asciiResult.lines) },
                    { label: "Markdown Snippet", format: "MD", copyLabel: "Copy Markdown", copy: () => "```\n" + asciiResult.text + "\n```" },
                  ].map(({ label, format, download, copyLabel, copy }) => (
                    <div key={format} className="space-y-mds-2 rounded-mds-md border border-mds-border bg-mds-background p-mds-3">
                      <div className="flex flex-wrap items-center justify-between gap-mds-2">
                        <h4 className="text-mds-label">{label}</h4>
                        <Badge>.{format.toLowerCase()}</Badge>
                      </div>
                      <ToolActions gap={2}>
                        {download ? (
                          <Button size="small" variant="secondary" loading={format === "PNG" && isExportingPng}
                            onClick={async () => {
                              setExportMessage("")
                              try { await download() } catch { setExportMessage("Could not start the download. Try again.") }
                            }}>
                            {format === "PNG" && isExportingPng ? "Rendering..." : "Download " + format}
                          </Button>
                        ) : null}
                        {copy ? (
                          <Button size="small" variant="secondary" onClick={() => handleCopy(copy(), label)}>
                            {copyLabel}
                          </Button>
                        ) : null}
                      </ToolActions>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-[var(--ink-900)]/12 bg-[var(--page-cream)]/50 p-10 text-center text-sm text-[var(--ink-700)]">
              {image ? 'Click "Generate ASCII" to process the image.' : "Upload an image to preview and export ASCII art."}
            </div>
          )}
        </ToolResult>
      </Stack>
    </ToolWorkspace>
  )
}

type TerminalCanvasViewerProps = {
  result: AsciiResult
  colorMode: ColorMode
  theme: TerminalTheme
  fontSize: number
  fontFamily: MonospaceFont
  crtScanlines: boolean
  crtGlow: boolean
  zoom: number
  onSetZoom: React.Dispatch<React.SetStateAction<number>>
  onToggleScanlines: () => void
  onToggleGlow: () => void
  onSetFontFamily: (font: MonospaceFont) => void
  dither: DitherAlgorithm
  edgeMode: EdgeMode
  workerBenchmark?: { durationMs: number; isWorker: boolean } | null
}

function TerminalCanvasViewer({
  result,
  colorMode,
  theme,
  fontSize,
  fontFamily,
  crtScanlines,
  crtGlow,
  zoom,
  onSetZoom,
  onToggleScanlines,
  onToggleGlow,
  onSetFontFamily,
  dither,
  edgeMode,
  workerBenchmark,
}: TerminalCanvasViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const themeConfig = TERMINAL_THEMES[theme]
  const [hoveredCell, setHoveredCell] = useState<{
    char: string
    r: number
    g: number
    b: number
    a: number
    luminance: number
    col: number
    row: number
  } | null>(null)

  const effectiveFontSize = Math.max(6, Math.round(fontSize * zoom))
  const charWidth = effectiveFontSize * 0.6
  const charHeight = effectiveFontSize * 1.05
  const pad = 16

  const totalWidth = Math.ceil(result.width * charWidth + pad * 2)
  const totalHeight = Math.ceil(result.height * charHeight + pad * 2)

  // Re-draw canvas on parameters change (not on hover)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !result) return

    canvas.width = totalWidth
    canvas.height = totalHeight

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.fillStyle = themeConfig.bg
    ctx.fillRect(0, 0, totalWidth, totalHeight)

    const fontConfig = MONOSPACE_FONTS[fontFamily] || MONOSPACE_FONTS.modern
    ctx.font = `${effectiveFontSize}px ${fontConfig.family}`
    ctx.textBaseline = "top"

    result.lines.forEach((line, rowIdx) => {
      const y = pad + rowIdx * charHeight
      line.forEach((cell, colIdx) => {
        if (cell.char === " " || cell.char === "⠀" || cell.a === 0) return
        const x = pad + colIdx * charWidth

        let fill = themeConfig.text
        if (colorMode === "color") {
          fill = `rgba(${cell.r}, ${cell.g}, ${cell.b}, ${cell.a})`
        } else if (colorMode === "retro-matrix") {
          fill = "#22c55e"
        } else if (colorMode === "retro-amber") {
          fill = "#f59e0b"
        } else if (colorMode === "cyberpunk") {
          const ratio = (colIdx + rowIdx) / (result.width + result.height)
          fill = ratio < 0.5 ? "#06b6d4" : "#ec4899"
        }

        ctx.fillStyle = fill

        if (crtGlow) {
          ctx.shadowColor = fill
          ctx.shadowBlur = Math.max(2, Math.round(3 * zoom))
        } else {
          ctx.shadowBlur = 0
        }

        ctx.fillText(cell.char, x, y)
      })
    })
  }, [
    result,
    colorMode,
    theme,
    fontSize,
    zoom,
    fontFamily,
    crtGlow,
    themeConfig,
    effectiveFontSize,
    charWidth,
    charHeight,
    totalWidth,
    totalHeight,
  ])

  function handleMouseMove(e: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current
    if (!canvas || !result) return
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / (rect.width || 1)
    const scaleY = canvas.height / (rect.height || 1)
    const x = (e.clientX - rect.left) * scaleX
    const y = (e.clientY - rect.top) * scaleY

    const col = Math.floor((x - pad) / charWidth)
    const row = Math.floor((y - pad) / charHeight)

    if (row >= 0 && row < result.height && col >= 0 && col < result.width) {
      const cell = result.lines[row]?.[col]
      if (cell) {
        setHoveredCell({
          char: cell.char,
          r: cell.r,
          g: cell.g,
          b: cell.b,
          a: cell.a,
          luminance: Math.round(0.2126 * cell.r + 0.7152 * cell.g + 0.0722 * cell.b),
          col,
          row,
        })
        return
      }
    }
    setHoveredCell(null)
  }

  function handleMouseLeave() {
    setHoveredCell(null)
  }

  const zoomPercent = Math.round(zoom * 100)

  return (
    <div className="min-w-0 overflow-hidden rounded-mds-lg border shadow-sm" style={{ backgroundColor: themeConfig.bg, borderColor: themeConfig.border }}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-slate-950 px-3.5 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] font-medium text-slate-300">
            terminal ~ {result.width}?{result.height} cols
          </span>
          <span className="font-mono text-[10px] text-slate-300">
            ({colorMode} ? {DITHER_OPTIONS[dither].label}
            {edgeMode !== "none" ? " ? " + EDGE_MODES[edgeMode].label : ""})
          </span>
        </div>
        {/* Toolbar Controls */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Monospace Font selector (compact) */}
          <div className="flex items-center rounded-lg border border-white/15 bg-white/5 p-0.5 text-[10px]">
            {(Object.keys(MONOSPACE_FONTS) as MonospaceFont[]).map((mf) => (
              <button
                key={mf}
                aria-pressed={fontFamily === mf}
                type="button"
                onClick={() => onSetFontFamily(mf)}
                className={`rounded px-1.5 py-0.5 font-medium transition ${
                  fontFamily === mf
                    ? "bg-white/20 text-white font-bold"
                    : "text-slate-400 hover:text-slate-200"
                }`}
                title={MONOSPACE_FONTS[mf].desc}
              >
                {MONOSPACE_FONTS[mf].label.split(" ")[0]}
              </button>
            ))}
          </div>

          {/* Quick Zoom Controls */}
          <div className="flex items-center rounded-lg border border-white/15 bg-white/5 p-0.5 text-[10px]">
            <button
              type="button"
              onClick={() => onSetZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
              className="rounded px-1.5 py-0.5 text-slate-300 hover:bg-white/10 hover:text-white transition font-bold"
              title="Zoom out"
            >
              −
            </button>
            <button
              type="button"
              onClick={() => onSetZoom(1.0)}
              className="px-1.5 py-0.5 font-mono text-slate-200 hover:text-white"
              title="Reset Zoom to 100%"
            >
              {zoomPercent}%
            </button>
            <button
              type="button"
              onClick={() => onSetZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
              className="rounded px-1.5 py-0.5 text-slate-300 hover:bg-white/10 hover:text-white transition font-bold"
              title="Zoom in"
            >
              +
            </button>
          </div>

          {/* CRT Scanlines Toggle */}
          <button
            type="button"
            onClick={onToggleScanlines}
            aria-pressed={crtScanlines}
            className={`rounded-lg border px-2 py-0.5 text-[10px] font-semibold transition ${
              crtScanlines
                ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-300"
                : "border-white/15 bg-white/5 text-slate-400 hover:text-white"
            }`}
            title="Toggle CRT Scanline Overlay"
          >
            ⚡ CRT
          </button>

          {/* Phosphor Glow Toggle */}
          <button
            type="button"
            onClick={onToggleGlow}
            aria-pressed={crtGlow}
            className={`rounded-lg border px-2 py-0.5 text-[10px] font-semibold transition ${
              crtGlow
                ? "border-amber-500/50 bg-amber-500/20 text-amber-300"
                : "border-white/15 bg-white/5 text-slate-400 hover:text-white"
            }`}
            title="Toggle CRT Phosphor Bloom Glow"
          >
            ✨ Glow
          </button>

        </div>
      </div>

      {/* Terminal Viewport */}
      <div role="region" aria-label="Scrollable terminal preview" tabIndex={0}
        className="relative max-h-[55dvh] overflow-auto p-2 scrollbar-thin">
        <div
          className="relative inline-block select-none"
          style={{ width: totalWidth, height: totalHeight }}
        >
          <canvas
            ref={canvasRef}
            role="img"
            aria-label="ASCII art preview. Select Raw Text for the character output."
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="block cursor-crosshair"
            style={{ width: totalWidth, height: totalHeight }}
          />

          {/* Real-time Cursor Highlight Box */}
          {hoveredCell && (
            <div
              className="pointer-events-none absolute border-2 border-white bg-white/20 transition-none z-20"
              style={{
                left: `${pad + hoveredCell.col * charWidth}px`,
                top: `${pad + hoveredCell.row * charHeight}px`,
                width: `${charWidth}px`,
                height: `${charHeight}px`,
                boxShadow: "0 0 8px rgba(255, 255, 255, 0.6)",
              }}
            />
          )}

          {/* CRT Scanline Overlay */}
          {crtScanlines && (
            <div
              className="pointer-events-none absolute inset-0 z-10"
              style={{
                background:
                  "linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.38) 50%), radial-gradient(circle at center, transparent 65%, rgba(0, 0, 0, 0.4) 100%)",
                backgroundSize: "100% 4px, 100% 100%",
                opacity: 0.85,
              }}
            />
          )}
        </div>
      </div>

      {/* Real-time Cell Inspector HUD Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 bg-slate-950 px-3.5 py-2 text-xs">
        {hoveredCell ? (
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            {/* Glyph display */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                Cell:
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded border border-white/25 bg-white/10 font-mono text-sm font-bold text-white shadow-2xs">
                {hoveredCell.char === " " ? "␣" : hoveredCell.char}
              </span>
              <span className="font-mono text-[11px] text-slate-300 font-semibold">
                U+{hoveredCell.char.codePointAt(0)?.toString(16).toUpperCase().padStart(4, "0")}
              </span>
            </div>

            {/* RGB Swatch & Hex */}
            <div className="flex items-center gap-2 border-l border-white/15 pl-3">
              <span
                className="h-3.5 w-3.5 rounded-full border border-white/40 shadow-2xs inline-block"
                style={{ backgroundColor: `rgb(${hoveredCell.r}, ${hoveredCell.g}, ${hoveredCell.b})` }}
              />
              <span className="font-mono text-[11px] font-bold text-slate-100">
                #{((1 << 24) + (hoveredCell.r << 16) + (hoveredCell.g << 8) + hoveredCell.b)
                  .toString(16)
                  .slice(1)
                  .toUpperCase()}
              </span>
              <span className="font-mono text-[10px] text-slate-400 hidden sm:inline">
                rgb({hoveredCell.r}, {hoveredCell.g}, {hoveredCell.b})
              </span>
              <span className="font-mono text-[10px] text-slate-400">
                Lum {hoveredCell.luminance}
              </span>
            </div>

            {/* Coordinates */}
            <div className="flex items-center gap-1.5 border-l border-white/15 pl-3 font-mono text-[11px] text-emerald-400">
              <span className="font-bold">Col {hoveredCell.col + 1}</span>
              <span className="text-slate-500">/</span>
              <span>Row {hoveredCell.row + 1}</span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-slate-400">
            <span className="text-amber-400 text-xs">🔍</span>
            <span className="text-[11px]">
              Hover over any terminal cell to inspect glyph, unicode code point, RGB swatch, hex, and coordinates.
            </span>
          </div>
        )}

        <div className="flex items-center gap-2 font-mono text-[10px] text-slate-400 ml-auto">
          {workerBenchmark && (
            <>
              <span className="text-emerald-400 font-semibold">
                ⚡ {workerBenchmark.isWorker ? "Web Worker" : "Main"}: {workerBenchmark.durationMs}ms
              </span>
              <span className="text-slate-600">•</span>
            </>
          )}
          <span>{MONOSPACE_FONTS[fontFamily].label}</span>
          <span className="text-slate-600">•</span>
          <span>Zoom: {zoomPercent}%</span>
        </div>
      </div>
    </div>
  )
}

function sanitizeFileName(name: string) {
  return name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_") || "ascii-art"
}

function clampNumber(value: string, min: number, max: number, fallback: number) {
  const numericValue = Number(value)
  if (!Number.isFinite(numericValue)) return fallback
  return Math.min(Math.max(Math.floor(numericValue), min), max)
}

function clampFloat(value: string, min: number, max: number, fallback: number) {
  const numericValue = Number(value)
  if (!Number.isFinite(numericValue)) return fallback
  return Math.min(Math.max(numericValue, min), max)
}

function formatBytes(bytes: number) {
  if (bytes === 0) return "0 B"
  const units = ["B", "KB", "MB", "GB"]
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  const v = bytes / 1024 ** i
  return `${v.toFixed(v >= 10 || i === 0 ? 0 : 1)} ${units[i]}`
}
