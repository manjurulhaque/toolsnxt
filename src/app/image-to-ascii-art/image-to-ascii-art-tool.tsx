"use client"

import { ChangeEvent, useEffect, useRef, useState } from "react"
import { ToolIntro, InfoBox, PanelHeader, ToolPanel } from "@/components/tool-page"
import { FilePicker } from "@/components/form-controls"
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
  width?: number
  height?: number
  size?: number
}

type ViewTab = "terminal" | "raw" | "export"

export function ImageToAsciiArtTool() {
  const [image, setImage] = useState<ImageItem | null>(null)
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
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [message, setMessage] = useState("Choose an image or select a sample preset to generate ASCII art.")

  const workerBridgeRef = useRef<AsciiWorkerBridge | null>(null)

  // Initialize Web Worker instance on mount & terminate on unmount
  useEffect(() => {
    workerBridgeRef.current = new AsciiWorkerBridge()
    return () => {
      workerBridgeRef.current?.terminate()
    }
  }, [])

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    if (!file || !file.type.startsWith("image/")) {
      setMessage("Choose a valid image file.")
      return
    }

    if (image?.url.startsWith("blob:")) {
      URL.revokeObjectURL(image.url)
    }
    setSelectedPresetId(null)

    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      setImage({
        name: file.name,
        url: objectUrl,
        width: img.naturalWidth,
        height: img.naturalHeight,
        size: file.size,
      })
      setAsciiResult(null)
      setMessage(`${file.name} (${img.naturalWidth}×${img.naturalHeight}) ready. Click "Generate ASCII" or tune parameters.`)
    }
    img.src = objectUrl
    event.target.value = ""
  }

  function loadSamplePreset(preset: SamplePreset) {
    if (image?.url.startsWith("blob:")) {
      URL.revokeObjectURL(image.url)
    }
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

  // Keyboard shortcut listener: Escape exits fullscreen mode
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setIsFullscreen(false)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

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

    setIsConverting(true)
    setMessage("Processing through multithreaded engine...")

    try {
      const activeToneMap = customToneChars.trim()
        ? customToneChars
        : TONE_MAPS[tone]?.chars || TONE_MAPS.standard.chars

      const clampedWidth = clampNumber(width, 24, 240, 100)
      const img = await loadImage(image.url)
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

      setAsciiResult(response.result)
      setWorkerBenchmark({ durationMs: response.durationMs, isWorker: response.isWorker })
      const ditherLabel = DITHER_OPTIONS[dither].label
      const toneLabel = TONE_MAPS[tone]?.label || "Custom"
      const edgeLabel = edgeMode !== "none" ? ` • ${EDGE_MODES[edgeMode].label}` : ""
      const engineLabel = response.isWorker ? "Web Worker" : "Main Thread"
      setMessage(`Generated ${response.result.width}×${response.result.height} ASCII art (${response.result.charCount.toLocaleString()} chars) in ${response.durationMs}ms via ${engineLabel} • ${toneLabel} • ${ditherLabel}${edgeLabel}.`)
    } catch (error) {
      console.error("Image to ASCII conversion failed", error)
      setMessage("Could not convert that image. Try a different file.")
    } finally {
      setIsConverting(false)
    }
  }

  function handleCopy(text: string, key: string, label: string) {
    copyToClipboard(text, `Copied ${label} to clipboard!`)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 2500)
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
      setMessage("Failed to export PNG image.")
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
    if (image?.url.startsWith("blob:")) {
      URL.revokeObjectURL(image.url)
    }
    setImage(null)
    setSelectedPresetId(null)
    setAsciiResult(null)
    setWorkerBenchmark(null)
    setMessage("Image cleared.")
  }

  return (
    <>
      <ToolPanel>
        <ToolIntro eyebrow="Creative Tool" title="Image to ASCII Art & Exporter">
          Convert any photo, logo, or artwork into TrueColor RGB or classic monochrome ASCII text art with real-time terminal simulation, multi-threaded Web Worker processing, and 1-click exports for HTML, ANSI, PNG, and SVG.
        </ToolIntro>

        {workerBenchmark && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-800 animate-in fade-in">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-bold">
              ⚡ {workerBenchmark.isWorker ? "Web Worker Engine" : "Main Thread"}
            </span>
            <span className="text-emerald-700/80">•</span>
            <span className="font-mono font-semibold">{workerBenchmark.durationMs}ms</span>
            <span className="text-[11px] text-emerald-700/70 hidden sm:inline">(Zero main-thread jank)</span>
          </div>
        )}

        <FilePicker
          className="mt-6"
          label="Choose image"
          description="Select or drag & drop PNG, JPG, WebP, SVG, or GIF"
          accept="image/*"
          onChange={handleFile}
          selectedFileName={image?.name}
          selectedFileSize={image?.size}
          onClear={clearImage}
        />

        {/* Preset Sample Gallery */}
        <div className="mt-6 rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)]/70 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-800)]">
                🎨 Preset Sample Gallery
              </span>
              <p className="text-[11px] text-[var(--ink-700)]/70 mt-0.5">
                Load high-detail showcase artwork with 1-click optimized parameters
              </p>
            </div>
            {selectedPresetId && (
              <span className="rounded-full bg-emerald-50 border border-emerald-500/20 px-2 py-0.5 text-[9px] font-mono font-semibold text-emerald-700">
                Preset Active
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {SAMPLE_PRESETS.map((preset) => {
              const isSelected = selectedPresetId === preset.id
              return (
                <button
                  key={preset.id}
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

                  <span className="mt-1.5 text-xs font-bold text-[var(--ink-900)] group-hover:text-[var(--accent-rust)] transition-colors truncate w-full">
                    {preset.title}
                  </span>
                  <span className="text-[9px] text-[var(--ink-700)]/70 line-clamp-1 leading-tight mt-0.5">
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
            <span className="font-mono text-xs font-bold text-[var(--accent-rust)]">
              {width} cols
            </span>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="range"
              min="24"
              max="240"
              step="4"
              value={width}
              onChange={(e) => setWidth(e.target.value)}
              className="w-full accent-[var(--accent-rust)]"
            />
            <input
              type="number"
              min="24"
              max="240"
              value={width}
              onChange={(e) => setWidth(e.target.value)}
              className="w-20 rounded-xl border border-[var(--ink-900)]/12 bg-white px-2.5 py-1 text-center font-mono text-xs outline-none focus:border-[var(--accent-rust)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
            <span className="text-[var(--ink-700)]/70">Presets:</span>
            {[
              { label: "40 (Mobile)", val: "40" },
              { label: "80 (Terminal)", val: "80" },
              { label: "120 (Standard)", val: "120" },
              { label: "160 (High-Res)", val: "160" },
              { label: "200 (Poster)", val: "200" },
            ].map((p) => (
              <button
                key={p.val}
                type="button"
                onClick={() => setWidth(p.val)}
                className={`rounded-md px-2 py-0.5 font-medium transition ${
                  width === p.val
                    ? "bg-[var(--accent-rust)] text-white shadow-2xs"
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
                  className="rounded-md border border-[var(--ink-900)]/12 bg-white px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-rust)] hover:bg-[var(--page-cream)] transition shadow-2xs"
                  title="Calibrate aspect ratio by measuring the active monospace font"
                >
                  📐 Auto-Calibrate
                </button>
                <span className="font-mono font-semibold text-[var(--accent-rust)]">{aspectCorrection.toFixed(2)}x</span>
              </div>
            </div>

            <input
              type="range"
              min="0.35"
              max="0.65"
              step="0.01"
              value={aspectCorrection}
              onChange={(e) => setAspectCorrection(Number(e.target.value))}
              className="w-full accent-[var(--accent-rust)]"
            />

            <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
              <span className="text-[var(--ink-700)]/70">Aspect Presets:</span>
              {[
                { label: "0.38 (Condensed)", val: 0.38 },
                { label: "0.48 (Standard)", val: 0.48 },
                { label: "0.55 (Wide Console)", val: 0.55 },
                { label: "0.62 (Broad IBM)", val: 0.62 },
              ].map((ap) => (
                <button
                  key={ap.val}
                  type="button"
                  onClick={() => setAspectCorrection(ap.val)}
                  className={`rounded px-1.5 py-0.5 font-medium transition ${
                    Math.abs(aspectCorrection - ap.val) < 0.015
                      ? "bg-[var(--accent-rust)] text-white"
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
            <span className="rounded-full bg-[var(--accent-rust)]/10 px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-rust)]">
              {colorMode.toUpperCase()}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {[
              { id: "color", label: "TrueColor RGB", sub: "24-bit original", icon: "🌈" },
              { id: "monochrome", label: "Monochrome", sub: "Classic ASCII", icon: "⚪" },
              { id: "retro-matrix", label: "Phosphor Green", sub: "1982 CRT", icon: "🟢" },
              { id: "retro-amber", label: "Amber CRT", sub: "Warm vintage", icon: "🟠" },
              { id: "cyberpunk", label: "Cyberpunk", sub: "Cyan & Magenta", icon: "⚡" },
            ].map((m) => (
              <button
                key={m.id}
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
                <span className="mt-0.5 text-[10px] text-[var(--ink-700)]/70">{m.sub}</span>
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
            <span className="font-mono text-[10px] text-[var(--ink-700)]/70">
              {customToneChars ? `${customToneChars.length} custom chars` : `${TONE_MAPS[tone]?.chars.length} glyphs`}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {(Object.keys(TONE_MAPS) as Tone[]).map((t) => {
              const item = TONE_MAPS[t]
              const isSelected = tone === t && !customToneChars
              return (
                <button
                  key={t}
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
                      <span className="text-[9px] font-semibold text-[var(--accent-rust)] bg-[var(--accent-rust)]/10 px-1 py-0.5 rounded">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <div className="font-mono text-[10px] text-[var(--ink-700)]/70 truncate mt-0.5">{item.chars}</div>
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
                  className="text-[10px] font-semibold text-[var(--accent-rust)] hover:underline inline-flex items-center gap-1"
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
              <span className="text-[var(--ink-700)]/70">Insert preset:</span>
              {[
                { name: "Punctuation", chars: " .,:;!?" },
                { name: "Letters", chars: " .oO0@" },
                { name: "Shades", chars: " ░▒▓█" },
                { name: "Cross", chars: " ·+xX#" },
              ].map((p) => (
                <button
                  key={p.name}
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
            <span className="rounded-full bg-[var(--accent-rust)]/10 px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-rust)]">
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
                      <span className="text-[9px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                        Best
                      </span>
                    )}
                  </div>
                  <span className="mt-0.5 text-[10px] font-medium text-[var(--ink-700)]">{opt.sub}</span>
                  <span className="mt-1 text-[9px] text-[var(--ink-700)]/70 line-clamp-2 leading-tight">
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

          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(EDGE_MODES) as EdgeMode[]).map((em) => {
              const opt = EDGE_MODES[em]
              const isSelected = edgeMode === em
              return (
                <button
                  key={em}
                  type="button"
                  onClick={() => setEdgeMode(em)}
                  className={`flex flex-col items-start rounded-xl border p-2 text-left transition ${
                    isSelected
                      ? "border-[var(--accent-rust)] bg-white shadow-xs ring-1 ring-[var(--accent-rust)]"
                      : "border-[var(--ink-900)]/10 bg-white/70 hover:bg-white"
                  }`}
                >
                  <span className="text-xs font-bold text-[var(--ink-900)]">{opt.label}</span>
                  <span className="mt-0.5 text-[9px] text-[var(--ink-700)]/70 leading-tight">{opt.sub}</span>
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
              className="text-[11px] font-semibold text-[var(--accent-rust)] hover:underline"
            >
              Reset Tuning
            </button>
          </div>

          {/* Contrast */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--ink-700)]">Contrast:</span>
              <span className="font-mono font-bold text-[var(--accent-rust)]">
                {clampFloat(contrast, 0.4, 2.6, 1).toFixed(1)}x
              </span>
            </div>
            <input
              type="range"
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
              <span className="font-mono font-bold text-[var(--accent-rust)]">
                {brightness > 0 ? `+${brightness}` : brightness}
              </span>
            </div>
            <input
              type="range"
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
              <span className="font-mono font-bold text-[var(--accent-rust)]">
                {gamma.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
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
              <span className="font-mono font-bold text-[var(--accent-rust)]">
                {sharpen}%
              </span>
            </div>
            <input
              type="range"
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
                    type="button"
                    onClick={() => setFontFamily(mf)}
                    className={`rounded-xl border p-2 text-left transition ${
                      isSelected
                        ? "border-[var(--accent-rust)] bg-white shadow-xs ring-1 ring-[var(--accent-rust)]"
                        : "border-[var(--ink-900)]/10 bg-white/70 hover:bg-white"
                    }`}
                  >
                    <span className="text-xs font-bold text-[var(--ink-900)]">{item.label}</span>
                    <span className="block mt-0.5 text-[9px] text-[var(--ink-700)]/70 truncate">{item.desc}</span>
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

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={convertImage}
            disabled={!image || isConverting}
            className="rounded-full bg-[var(--ink-900)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--ink-800)] disabled:cursor-not-allowed disabled:opacity-45 shadow-sm"
          >
            {isConverting ? "Generating ASCII..." : "Generate ASCII"}
          </button>
          <button
            type="button"
            onClick={clearImage}
            disabled={!image || isConverting}
            className="rounded-full border border-[var(--ink-900)]/10 bg-white px-5 py-3 text-sm font-semibold text-[var(--ink-800)] transition hover:border-[var(--ink-900)]/25 disabled:cursor-not-allowed disabled:opacity-45"
          >
            Clear
          </button>
        </div>

        <div role="status" aria-live="polite">
          <InfoBox className="mt-6">
            {message}
          </InfoBox>
        </div>
      </ToolPanel>

      <div className="space-y-6">
        {/* Source Image Panel */}
        <ToolPanel>
          <PanelHeader
            eyebrow="Preview"
            title="Source Image"
            badge={
              image
                ? `${image.width}×${image.height} px • ${formatBytes(image.size || 0)}`
                : "No file"
            }
          />

          <div className="mt-5 flex min-h-[220px] items-center justify-center overflow-hidden rounded-[1.5rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)] p-4">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image.url} alt={image.name} className="max-h-[380px] w-full object-contain" />
            ) : (
              <p className="text-center text-sm text-[var(--ink-700)]">
                Your selected image will appear here.
              </p>
            )}
          </div>
        </ToolPanel>

        {/* ASCII Art Interactive Terminal & Output */}
        <ToolPanel>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--ink-900)]/8 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-rust)]">
                Output Studio
              </span>
              <h2 className="text-base sm:text-lg font-bold text-[var(--ink-900)]">
                ASCII Terminal & Export
              </h2>
            </div>

            {/* View Tab Switcher */}
            <div className="flex items-center rounded-xl border border-[var(--ink-900)]/10 bg-[var(--page-cream)]/60 p-1 shadow-2xs gap-1">
              <button
                type="button"
                onClick={() => setViewTab("terminal")}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  viewTab === "terminal"
                    ? "bg-white text-[var(--ink-900)] shadow-xs"
                    : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
                }`}
              >
                🖥️ Terminal View
              </button>
              <button
                type="button"
                onClick={() => setViewTab("raw")}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  viewTab === "raw"
                    ? "bg-white text-[var(--ink-900)] shadow-xs"
                    : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
                }`}
              >
                📝 Raw Text
              </button>
              <button
                type="button"
                onClick={() => setViewTab("export")}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  viewTab === "export"
                    ? "bg-white text-[var(--ink-900)] shadow-xs"
                    : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
                }`}
              >
                📦 Export Suite
              </button>
            </div>
          </div>

          {asciiResult ? (
            <div className="mt-4 space-y-4">
              {/* Terminal View Sub-tab */}
              {viewTab === "terminal" && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[11px] text-[var(--ink-700)]/80">
                        {asciiResult.width}×{asciiResult.height} • {asciiResult.charCount.toLocaleString()} chars
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-medium text-[var(--ink-700)]">Font Size:</span>
                      <input
                        type="range"
                        min="6"
                        max="18"
                        step="1"
                        value={fontSize}
                        onChange={(e) => setFontSize(Number(e.target.value))}
                        className="w-24 accent-[var(--accent-rust)]"
                      />
                      <span className="font-mono text-[11px] font-semibold text-[var(--accent-rust)]">{fontSize}px</span>
                    </div>
                  </div>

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
                    isFullscreen={isFullscreen}
                    onToggleFullscreen={() => setIsFullscreen((prev) => !prev)}
                    dither={dither}
                    edgeMode={edgeMode}
                    workerBenchmark={workerBenchmark}
                  />
                </div>
              )}

              {/* Raw Text Sub-tab */}
              {viewTab === "raw" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-[var(--ink-700)]">
                    <span>Monochrome Plain Monospace Text</span>
                    <span className="font-mono">{asciiResult.lineCount} lines</span>
                  </div>
                  <textarea
                    value={asciiResult.text}
                    readOnly
                    rows={18}
                    className="w-full resize-y whitespace-pre overflow-auto rounded-2xl border border-[var(--ink-900)]/12 bg-[var(--page-cream)] p-4 font-mono text-[8px] leading-[8px] sm:text-[10px] sm:leading-[10px] outline-none"
                    aria-label="Raw ASCII text"
                  />
                </div>
              )}

              {/* 1-Click Multi-Format Export Suite */}
              <div className="space-y-3 border-t border-[var(--ink-900)]/8 pt-4">
                <span className="block text-xs font-bold uppercase tracking-wider text-[var(--ink-800)]">
                  1-Click Multi-Format Export Suite
                </span>

                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {/* Plain Text Download */}
                  <div className="rounded-xl border border-[var(--ink-900)]/8 bg-white p-3 flex flex-col justify-between shadow-2xs">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[var(--ink-900)]">Plain Text</span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono text-slate-700">.txt</span>
                      </div>
                      <p className="mt-1 text-[11px] text-[var(--ink-700)]/70">
                        Unformatted monospace text file for editors or terminal cat.
                      </p>
                    </div>
                    <div className="mt-3 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={downloadPlainText}
                        className="flex-1 rounded-lg bg-[var(--ink-900)] py-1.5 text-center text-xs font-semibold text-white transition hover:bg-[var(--ink-800)]"
                      >
                        Download TXT
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(asciiResult.text, "txt", "Plain Text")}
                        className="rounded-lg border border-[var(--ink-900)]/10 px-2.5 py-1.5 text-xs font-semibold text-[var(--ink-800)] transition hover:bg-[var(--page-cream)]"
                        title="Copy text"
                      >
                        {copiedKey === "txt" ? "✓" : "Copy"}
                      </button>
                    </div>
                  </div>

                  {/* Standalone Color HTML */}
                  <div className="rounded-xl border border-[var(--ink-900)]/8 bg-white p-3 flex flex-col justify-between shadow-2xs">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[var(--ink-900)]">Color Webpage</span>
                        <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-mono text-blue-700 font-semibold">.html</span>
                      </div>
                      <p className="mt-1 text-[11px] text-[var(--ink-700)]/70">
                        Self-contained HTML file with embedded styling & colored spans.
                      </p>
                    </div>
                    <div className="mt-3 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={downloadHtmlDoc}
                        className="flex-1 rounded-lg bg-blue-600 py-1.5 text-center text-xs font-semibold text-white transition hover:bg-blue-700"
                      >
                        Download HTML
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(toHtmlSnippet(asciiResult.lines, colorMode), "html", "Color HTML")}
                        className="rounded-lg border border-[var(--ink-900)]/10 px-2.5 py-1.5 text-xs font-semibold text-[var(--ink-800)] transition hover:bg-[var(--page-cream)]"
                        title="Copy HTML snippet"
                      >
                        {copiedKey === "html" ? "✓" : "Copy"}
                      </button>
                    </div>
                  </div>

                  {/* Rendered Image PNG */}
                  <div className="rounded-xl border border-[var(--ink-900)]/8 bg-white p-3 flex flex-col justify-between shadow-2xs">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[var(--ink-900)]">Rendered Image</span>
                        <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-mono text-emerald-700 font-semibold">.png</span>
                      </div>
                      <p className="mt-1 text-[11px] text-[var(--ink-700)]/70">
                        High-resolution canvas rasterization for Discord, X, and Reddit.
                      </p>
                    </div>
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={downloadPngImage}
                        disabled={isExportingPng}
                        className="w-full rounded-lg bg-emerald-600 py-1.5 text-center text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {isExportingPng ? "Rendering..." : "Download PNG"}
                      </button>
                    </div>
                  </div>

                  {/* Scalable Vector SVG */}
                  <div className="rounded-xl border border-[var(--ink-900)]/8 bg-white p-3 flex flex-col justify-between shadow-2xs">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[var(--ink-900)]">Vector Graphic</span>
                        <span className="rounded bg-purple-50 px-1.5 py-0.5 text-[10px] font-mono text-purple-700 font-semibold">.svg</span>
                      </div>
                      <p className="mt-1 text-[11px] text-[var(--ink-700)]/70">
                        Scalable text vectors with embedded font metrics for Figma/Illustrator.
                      </p>
                    </div>
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={downloadSvgFile}
                        className="w-full rounded-lg bg-purple-600 py-1.5 text-center text-xs font-semibold text-white transition hover:bg-purple-700"
                      >
                        Download SVG
                      </button>
                    </div>
                  </div>

                  {/* Terminal ANSI */}
                  <div className="rounded-xl border border-[var(--ink-900)]/8 bg-white p-3 flex flex-col justify-between shadow-2xs">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[var(--ink-900)]">Terminal ANSI</span>
                        <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-mono text-amber-800 font-semibold">.ansi</span>
                      </div>
                      <p className="mt-1 text-[11px] text-[var(--ink-700)]/70">
                        24-bit TrueColor escape sequences for bash, zsh, and shell MOTD.
                      </p>
                    </div>
                    <div className="mt-3 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={downloadAnsiFile}
                        className="flex-1 rounded-lg bg-amber-600 py-1.5 text-center text-xs font-semibold text-white transition hover:bg-amber-700"
                      >
                        Download ANSI
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(toAnsiString(asciiResult.lines), "ansi", "ANSI Code")}
                        className="rounded-lg border border-[var(--ink-900)]/10 px-2.5 py-1.5 text-xs font-semibold text-[var(--ink-800)] transition hover:bg-[var(--page-cream)]"
                        title="Copy ANSI"
                      >
                        {copiedKey === "ansi" ? "✓" : "Copy"}
                      </button>
                    </div>
                  </div>

                  {/* Markdown Code Block */}
                  <div className="rounded-xl border border-[var(--ink-900)]/8 bg-white p-3 flex flex-col justify-between shadow-2xs">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[var(--ink-900)]">Markdown Snippet</span>
                        <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-mono text-gray-700 font-semibold">.md</span>
                      </div>
                      <p className="mt-1 text-[11px] text-[var(--ink-700)]/70">
                        Fenced monospace code block formatted for GitHub READMEs.
                      </p>
                    </div>
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => handleCopy("```\n" + asciiResult.text + "\n```", "md", "Markdown Block")}
                        className="w-full rounded-lg bg-slate-800 py-1.5 text-center text-xs font-semibold text-white transition hover:bg-slate-700"
                      >
                        {copiedKey === "md" ? "✓ Copied to Clipboard!" : "Copy Markdown"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-[var(--ink-900)]/12 bg-[var(--page-cream)]/50 p-10 text-center text-sm text-[var(--ink-700)]">
              {image ? 'Click "Generate ASCII" to process the image.' : "Upload an image to preview and export ASCII art."}
            </div>
          )}
        </ToolPanel>
      </div>
    </>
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
  isFullscreen: boolean
  onToggleFullscreen: () => void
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
  isFullscreen,
  onToggleFullscreen,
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
    <div
      className={
        isFullscreen
          ? "fixed inset-0 z-50 flex flex-col bg-slate-950/95 p-3 sm:p-5 backdrop-blur-md text-white animate-in fade-in duration-200"
          : "overflow-hidden rounded-2xl border shadow-md transition-colors"
      }
      style={
        isFullscreen
          ? undefined
          : {
              backgroundColor: themeConfig.bg,
              borderColor: themeConfig.border,
            }
      }
    >
      {/* macOS Terminal Bar */}
      <div
        className="flex flex-wrap items-center justify-between border-b px-3.5 py-2 text-xs gap-2"
        style={{
          borderColor: isFullscreen ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.1)",
          backgroundColor: isFullscreen ? "rgba(15,23,42,0.8)" : "transparent",
        }}
      >
        <div className="flex items-center gap-2">
          {/* Traffic light dots */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={isFullscreen ? onToggleFullscreen : undefined}
              className="h-2.5 w-2.5 rounded-full bg-red-500/80 hover:bg-red-400 inline-block transition"
              title={isFullscreen ? "Exit Fullscreen (Esc)" : "Terminal status: Active"}
            />
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/80 inline-block" />
            <button
              type="button"
              onClick={onToggleFullscreen}
              className="h-2.5 w-2.5 rounded-full bg-green-500/80 hover:bg-green-400 inline-block transition"
              title={isFullscreen ? "Exit Fullscreen" : "Toggle Fullscreen Studio"}
            />
          </div>

          <span className="ml-1 font-mono text-[11px] text-slate-300 font-medium">
            terminal ~ {result.width}×{result.height} cols
          </span>

          {workerBenchmark && (
            <span className="hidden sm:inline-flex items-center gap-1 rounded bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-emerald-300">
              ⚡ {workerBenchmark.isWorker ? "Worker" : "Main"}: {workerBenchmark.durationMs}ms
            </span>
          )}

          <span className="hidden md:inline font-mono text-[10px] text-slate-400">
            ({colorMode} • {DITHER_OPTIONS[dither].label}
            {edgeMode !== "none" ? ` • ${EDGE_MODES[edgeMode].label}` : ""})
          </span>
        </div>

        {/* Toolbar Controls */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Monospace Font selector (compact) */}
          <div className="flex items-center rounded-lg border border-white/15 bg-white/5 p-0.5 text-[10px]">
            {(Object.keys(MONOSPACE_FONTS) as MonospaceFont[]).map((mf) => (
              <button
                key={mf}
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
            className={`rounded-lg border px-2 py-0.5 text-[10px] font-semibold transition ${
              crtGlow
                ? "border-amber-500/50 bg-amber-500/20 text-amber-300"
                : "border-white/15 bg-white/5 text-slate-400 hover:text-white"
            }`}
            title="Toggle CRT Phosphor Bloom Glow"
          >
            ✨ Glow
          </button>

          {/* Fullscreen Modal Toggle */}
          <button
            type="button"
            onClick={onToggleFullscreen}
            className={`rounded-lg border px-2 py-0.5 text-[10px] font-semibold transition ${
              isFullscreen
                ? "border-red-500/50 bg-red-500/20 text-red-300 hover:bg-red-500/30"
                : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
            title={isFullscreen ? "Exit Fullscreen (Escape)" : "Open Immersive Fullscreen Preview"}
          >
            {isFullscreen ? "✕ Exit" : "⤢ Fullscreen"}
          </button>
        </div>
      </div>

      {/* Terminal Viewport */}
      <div
        className={`relative overflow-auto p-2 scrollbar-thin ${
          isFullscreen ? "flex-1 min-h-0 flex items-center justify-center bg-black/60" : "max-h-[520px]"
        }`}
      >
        <div
          className="relative inline-block select-none"
          style={{ width: totalWidth, height: totalHeight }}
        >
          <canvas
            ref={canvasRef}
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
      <div
        className="border-t px-3.5 py-2 text-xs flex flex-wrap items-center justify-between gap-2.5"
        style={{
          borderColor: isFullscreen ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.1)",
          backgroundColor: isFullscreen ? "rgba(15,23,42,0.9)" : "rgba(0,0,0,0.35)",
        }}
      >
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
          {isFullscreen && <span className="text-slate-500 hidden sm:inline">(Press Esc to exit)</span>}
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
