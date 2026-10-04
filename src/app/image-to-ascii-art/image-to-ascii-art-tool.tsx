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
  TONE_MAPS,
  TERMINAL_THEMES,
  DITHER_OPTIONS,
  EDGE_MODES,
  convertImageToAscii,
  toAnsiString,
  toHtmlDocument,
  toHtmlSnippet,
  asciiToPngBlob,
  asciiToSvg,
} from "./ascii-export"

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
  const [asciiResult, setAsciiResult] = useState<AsciiResult | null>(null)
  const [width, setWidth] = useState("100")
  const [tone, setTone] = useState<Tone>("standard")
  const [customToneChars, setCustomToneChars] = useState("")
  const [colorMode, setColorMode] = useState<ColorMode>("color")
  const [terminalTheme, setTerminalTheme] = useState<TerminalTheme>("obsidian")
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
  const [message, setMessage] = useState("Choose an image to generate TrueColor and monochrome ASCII art.")

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    if (!file || !file.type.startsWith("image/")) {
      setMessage("Choose a valid image file.")
      return
    }

    if (image) {
      URL.revokeObjectURL(image.url)
    }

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
    setMessage("Tuning parameters reset to default studio values.")
  }

  async function convertImage() {
    if (!image) {
      setMessage("Choose an image before converting.")
      return
    }

    setIsConverting(true)
    setMessage("Sampling image and applying dithering & contour engine...")

    try {
      const activeToneMap = customToneChars.trim()
        ? customToneChars
        : TONE_MAPS[tone]?.chars || TONE_MAPS.standard.chars

      const result = await convertImageToAscii(image.url, {
        width: clampNumber(width, 24, 240, 100),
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
        aspectRatioCorrection: aspectCorrection,
      })

      setAsciiResult(result)
      const ditherLabel = DITHER_OPTIONS[dither].label
      const toneLabel = TONE_MAPS[tone]?.label || "Custom"
      const edgeLabel = edgeMode !== "none" ? ` • ${EDGE_MODES[edgeMode].label}` : ""
      setMessage(`Generated ${result.width}×${result.height} ASCII art (${result.charCount.toLocaleString()} chars) with ${toneLabel} • ${ditherLabel}${edgeLabel}.`)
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
    const html = toHtmlDocument(
      asciiResult.lines,
      image?.name || "ASCII Art",
      themeBg,
      colorMode,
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
      const blob = await asciiToPngBlob(asciiResult, colorMode, themeBg, Math.max(12, fontSize * 1.4))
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
    const svg = asciiToSvg(asciiResult, colorMode, themeBg, Math.max(10, fontSize))
    downloadTextFile(svg, `${sanitizeFileName(image?.name || "ascii")}.svg`, "image/svg+xml;charset=utf-8")
  }

  function clearImage() {
    if (image) {
      URL.revokeObjectURL(image.url)
    }
    setImage(null)
    setAsciiResult(null)
    setMessage("Image cleared.")
  }

  return (
    <>
      <ToolPanel>
        <ToolIntro eyebrow="Creative Tool" title="Image to ASCII Art & Exporter">
          Convert any photo, logo, or artwork into TrueColor RGB or classic monochrome ASCII text art with real-time terminal simulation and 1-click exports for HTML, ANSI, PNG, and SVG.
        </ToolIntro>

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
          <div className="border-t border-[var(--ink-900)]/8 pt-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--ink-700)]">Font Aspect Stretch:</span>
              <span className="font-mono font-semibold text-[var(--accent-rust)]">{aspectCorrection.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min="0.38"
              max="0.65"
              step="0.01"
              value={aspectCorrection}
              onChange={(e) => setAspectCorrection(Number(e.target.value))}
              className="w-full accent-[var(--accent-rust)]"
            />
            <p className="text-[10px] text-[var(--ink-700)]/70">
              Adjusts vertical character height so circular logos and portraits do not look squashed or stretched.
            </p>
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

        {/* Terminal Background Theme */}
        <div className="mt-6 rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)]/70 p-4 space-y-3">
          <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-800)]">
            Terminal Canvas Background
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
                    dither={dither}
                    edgeMode={edgeMode}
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

function TerminalCanvasViewer({
  result,
  colorMode,
  theme,
  fontSize,
  dither,
  edgeMode,
}: {
  result: AsciiResult
  colorMode: ColorMode
  theme: TerminalTheme
  fontSize: number
  dither: DitherAlgorithm
  edgeMode: EdgeMode
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const themeConfig = TERMINAL_THEMES[theme]

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !result) return

    const charWidth = fontSize * 0.6
    const charHeight = fontSize * 1.05
    const pad = 16

    const totalWidth = Math.ceil(result.width * charWidth + pad * 2)
    const totalHeight = Math.ceil(result.height * charHeight + pad * 2)

    canvas.width = totalWidth
    canvas.height = totalHeight

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.fillStyle = themeConfig.bg
    ctx.fillRect(0, 0, totalWidth, totalHeight)

    ctx.font = `${fontSize}px 'Courier New', Courier, Consolas, monospace`
    ctx.textBaseline = "top"

    result.lines.forEach((line, rowIdx) => {
      const y = pad + rowIdx * charHeight
      line.forEach((cell, colIdx) => {
        if (cell.char === " " || cell.char === "⠀" || cell.a === 0) return
        const x = pad + colIdx * charWidth

        if (colorMode === "color") {
          ctx.fillStyle = `rgba(${cell.r}, ${cell.g}, ${cell.b}, ${cell.a})`
        } else if (colorMode === "retro-matrix") {
          ctx.fillStyle = "#22c55e"
        } else if (colorMode === "retro-amber") {
          ctx.fillStyle = "#f59e0b"
        } else if (colorMode === "cyberpunk") {
          const ratio = (colIdx + rowIdx) / (result.width + result.height)
          ctx.fillStyle = ratio < 0.5 ? "#06b6d4" : "#ec4899"
        } else {
          ctx.fillStyle = themeConfig.text
        }

        ctx.fillText(cell.char, x, y)
      })
    })
  }, [result, colorMode, theme, fontSize, themeConfig])

  return (
    <div
      className="overflow-hidden rounded-2xl border shadow-md transition-colors"
      style={{
        backgroundColor: themeConfig.bg,
        borderColor: themeConfig.border,
      }}
    >
      {/* macOS Terminal Bar */}
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500/80 inline-block" />
          <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/80 inline-block" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-500/80 inline-block" />
          <span className="ml-2 font-mono text-[10px] text-slate-400">
            terminal ~ {result.width}×{result.height} ({colorMode} • {DITHER_OPTIONS[dither].label}{edgeMode !== "none" ? ` • ${EDGE_MODES[edgeMode].label}` : ""})
          </span>
        </div>
        <span
          className="rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold"
          style={{
            backgroundColor: `${themeConfig.text}15`,
            color: themeConfig.text,
          }}
        >
          {themeConfig.badge}
        </span>
      </div>

      {/* Terminal Viewport */}
      <div className="max-h-[500px] overflow-auto p-1 scrollbar-thin">
        <canvas ref={canvasRef} className="block select-text" />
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
