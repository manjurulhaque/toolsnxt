"use client"

import { ChangeEvent, useMemo, useState } from "react"
import { ToolIntro, InfoBox, PanelHeader, ToolPanel } from "@/components/tool-page"
import { FilePicker } from "@/components/form-controls"
import JSZip from "jszip"
import { RealWorldMockups } from "./mockup-previews"
import {
  PixelInspectorCard,
  ScalingAlgorithm,
  SharpenLevel,
  drawImageMultiPass,
  applyMicroSharpening,
} from "./pixel-inspector"

type SourceImage = {
  file: File
  url: string
  width: number
  height: number
  aspectRatio: number
}

export type CropMode = "contain" | "cover" | "focus"
export type MaskShape = "square" | "squircle" | "rounded" | "circle"
export type BgMode = "transparent" | "solid" | "gradient"

const SOLID_COLOR_PRESETS = [
  { label: "White", value: "#ffffff" },
  { label: "Obsidian", value: "#18181b" },
  { label: "Slate", value: "#334155" },
  { label: "Warm Cream", value: "#fdfbf7" },
  { label: "Brand Rust", value: "#c2410c" },
  { label: "Indigo", value: "#4f46e5" },
  { label: "Sky Blue", value: "#0284c7" },
  { label: "Emerald", value: "#059669" },
  { label: "Amber", value: "#d97706" },
  { label: "Rose", value: "#e11d48" },
]

const GRADIENT_PRESETS = [
  { label: "Indigo Wave", from: "#4f46e5", to: "#06b6d4", angle: 135 },
  { label: "Sunset Glow", from: "#f43f5e", to: "#f59e0b", angle: 135 },
  { label: "Emerald Mint", from: "#059669", to: "#34d399", angle: 135 },
  { label: "Obsidian Dark", from: "#18181b", to: "#3f3f46", angle: 135 },
  { label: "Royal Purple", from: "#7c3aed", to: "#db2777", angle: 135 },
  { label: "Ocean Deep", from: "#0f172a", to: "#2563eb", angle: 135 },
]

const BORDER_COLOR_PRESETS = [
  { label: "Subtle Dark", value: "rgba(0, 0, 0, 0.15)" },
  { label: "Subtle Light", value: "rgba(255, 255, 255, 0.3)" },
  { label: "Slate", value: "#94a3b8" },
  { label: "Brand Rust", value: "#c2410c" },
]

type IconConfig = {
  size: number
  fileName: string
  title: string
  description: string
  badge: string
}

const ICON_CONFIGS: IconConfig[] = [
  { size: 16, fileName: "favicon-16x16.png", title: "16×16 PNG", description: "Classic browser tab icon", badge: "Tab Icon" },
  { size: 32, fileName: "favicon-32x32.png", title: "32×32 PNG", description: "Standard High-DPI / Retina tab", badge: "High-DPI Tab" },
  { size: 48, fileName: "favicon-48x48.png", title: "48×48 PNG", description: "Windows desktop shortcut icon", badge: "Desktop" },
  { size: 180, fileName: "apple-touch-icon.png", title: "180×180 Apple Touch", description: "iOS & iPadOS Safari home screen", badge: "iOS / Safari" },
  { size: 192, fileName: "android-chrome-192x192.png", title: "192×192 Android", description: "Android Chrome PWA launcher icon", badge: "PWA Launcher" },
  { size: 512, fileName: "android-chrome-512x512.png", title: "512×512 PWA Splash", description: "Progressive Web App splash & store", badge: "PWA Splash" },
]

const icoSizes = [16, 32, 48]

type GeneratedIcon = {
  size: number
  fileName: string
  title: string
  description: string
  badge: string
  url: string
  bytes: number
  blob: Blob
}

type CodeTab = "html" | "nextjs" | "manifest"

export function ImageToFaviconTool() {
  const [sourceImage, setSourceImage] = useState<SourceImage | null>(null)
  const [generatedIcons, setGeneratedIcons] = useState<GeneratedIcon[]>([])
  const [faviconUrl, setFaviconUrl] = useState("")
  const [faviconBytes, setFaviconBytes] = useState(0)
  const [faviconBlob, setFaviconBlob] = useState<Blob | null>(null)
  const [padding, setPadding] = useState(8)
  const [maskShape, setMaskShape] = useState<MaskShape>("square")
  const [borderRadius, setBorderRadius] = useState<number>(20)
  const [bgMode, setBgMode] = useState<BgMode>("transparent")
  const [solidColor, setSolidColor] = useState<string>("#ffffff")
  const [gradientColor1, setGradientColor1] = useState<string>("#4f46e5")
  const [gradientColor2, setGradientColor2] = useState<string>("#06b6d4")
  const [gradientAngle, setGradientAngle] = useState<number>(135)
  const [contrastBorder, setContrastBorder] = useState<boolean>(false)
  const [borderColor, setBorderColor] = useState<string>("rgba(0, 0, 0, 0.15)")
  const [dropShadow, setDropShadow] = useState<boolean>(false)
  const [scalingAlgorithm, setScalingAlgorithm] = useState<ScalingAlgorithm>("multipass")
  const [sharpenLevel, setSharpenLevel] = useState<SharpenLevel>("subtle")
  const [cropMode, setCropMode] = useState<CropMode>("contain")
  const [zoom, setZoom] = useState<number>(1)
  const [panX, setPanX] = useState<number>(50)
  const [panY, setPanY] = useState<number>(50)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isZipping, setIsZipping] = useState(false)
  const [zipFileName, setZipFileName] = useState("favicon-package")
  const [siteName, setSiteName] = useState("My Website")
  const [shortName, setShortName] = useState("Website")
  const [codeTab, setCodeTab] = useState<CodeTab>("html")
  const [copiedTab, setCopiedTab] = useState<string | null>(null)
  const [message, setMessage] = useState("Choose an image or logo, then preview framing and generate favicon files.")

  const framingPreviewStyle = useMemo((): React.CSSProperties => {
    if (cropMode === "cover") {
      return { objectFit: "cover", objectPosition: "center" }
    }
    if (cropMode === "focus") {
      return {
        objectFit: "cover",
        objectPosition: `${panX}% ${panY}%`,
        transform: zoom > 1 ? `scale(${zoom})` : undefined,
        transformOrigin: `${panX}% ${panY}%`,
      }
    }
    return { objectFit: "contain", objectPosition: "center" }
  }, [cropMode, zoom, panX, panY])

  const containerPreviewStyle = useMemo((): React.CSSProperties => {
    let br = "0px"
    if (maskShape === "circle") br = "50%"
    else if (maskShape === "squircle") br = "22.5%"
    else if (maskShape === "rounded") br = `${borderRadius}%`

    let bg = "transparent"
    let bgImg = undefined
    if (bgMode === "solid") {
      bg = solidColor
    } else if (bgMode === "gradient") {
      bgImg = `linear-gradient(${gradientAngle}deg, ${gradientColor1}, ${gradientColor2})`
    }

    const borderVal = contrastBorder ? `1px solid ${borderColor}` : undefined
    const shadowVal = dropShadow ? "0 4px 12px rgba(0, 0, 0, 0.18)" : undefined

    return {
      borderRadius: br,
      backgroundColor: bg,
      backgroundImage: bgImg,
      border: borderVal,
      boxShadow: shadowVal,
      overflow: "hidden",
    }
  }, [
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
  ])

  const effectiveThemeColor = useMemo(() => {
    if (bgMode === "solid") return solidColor
    if (bgMode === "gradient") return gradientColor1
    return "#ffffff"
  }, [bgMode, solidColor, gradientColor1])

  const manifestJsonString = useMemo(() => {
    return generateManifestJson(siteName, shortName, effectiveThemeColor)
  }, [siteName, shortName, effectiveThemeColor])

  const manifestBytes = useMemo(() => {
    return new TextEncoder().encode(manifestJsonString).length
  }, [manifestJsonString])

  const totalOutputSize = useMemo(
    () => generatedIcons.reduce((sum, icon) => sum + icon.bytes, faviconBytes + (generatedIcons.length > 0 ? manifestBytes : 0)),
    [faviconBytes, generatedIcons, manifestBytes],
  )

  const htmlSnippet = useMemo(() => {
    return generateHtmlSnippet(effectiveThemeColor)
  }, [effectiveThemeColor])

  const nextJsSnippet = useMemo(() => {
    const safeTitle = siteName.trim() || "My Website"
    return `import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "${safeTitle}",
  description: "Website description & branding",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/site.webmanifest",
};`
  }, [siteName])

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0]

    if (!selectedFile || !selectedFile.type.startsWith("image/")) {
      setMessage("Choose an image file first.")
      return
    }

    clearOutput()
    if (sourceImage) {
      URL.revokeObjectURL(sourceImage.url)
    }

    const fileNameBase = selectedFile.name.replace(/\.[^.]+$/, "")
    const cleanSiteName = fileNameBase
      .split(/[-_]+/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
    if (cleanSiteName && (siteName === "My Website" || !siteName)) {
      setSiteName(cleanSiteName)
      setShortName(cleanSiteName.split(" ")[0] || "Website")
    }

    const objectUrl = URL.createObjectURL(selectedFile)
    const img = new Image()
    img.onload = () => {
      const w = img.naturalWidth
      const h = img.naturalHeight
      const aspect = w / h
      setSourceImage({
        file: selectedFile,
        url: objectUrl,
        width: w,
        height: h,
        aspectRatio: aspect,
      })

      if (aspect > 1.35) {
        setCropMode("focus")
        setPanX(12) // Focus left symbol by default for wide logos
        setZoom(1.1)
        setMessage(`Wide logo detected (${w}×${h}, ${aspect.toFixed(2)}:1). Auto-focused on the left logomark to prevent blur.`)
      } else if (aspect < 0.75) {
        setCropMode("cover")
        setMessage(`Tall image detected (${w}×${h}). Square center crop selected.`)
      } else {
        setCropMode("contain")
        setMessage(`${selectedFile.name} (${w}×${h}) selected.`)
      }
    }
    img.onerror = () => {
      setSourceImage({
        file: selectedFile,
        url: objectUrl,
        width: 0,
        height: 0,
        aspectRatio: 1,
      })
      setMessage(`${selectedFile.name} selected.`)
    }
    img.src = objectUrl
    event.target.value = ""
  }

  function clearAll() {
    if (sourceImage) {
      URL.revokeObjectURL(sourceImage.url)
    }

    clearOutput()
    setSourceImage(null)
    setCropMode("contain")
    setZoom(1)
    setPanX(50)
    setPanY(50)
    setPadding(8)
    setMaskShape("square")
    setBorderRadius(20)
    setBgMode("transparent")
    setSolidColor("#ffffff")
    setGradientColor1("#4f46e5")
    setGradientColor2("#06b6d4")
    setGradientAngle(135)
    setContrastBorder(false)
    setBorderColor("rgba(0, 0, 0, 0.15)")
    setDropShadow(false)
    setScalingAlgorithm("multipass")
    setSharpenLevel("subtle")
    setMessage("Selection cleared.")
  }

  function clearOutput() {
    generatedIcons.forEach((icon) => URL.revokeObjectURL(icon.url))
    if (faviconUrl) {
      URL.revokeObjectURL(faviconUrl)
    }

    setGeneratedIcons([])
    setFaviconBlob(null)
    setFaviconUrl("")
    setFaviconBytes(0)
  }

  async function generateFavicons() {
    if (!sourceImage) {
      setMessage("Add an image before generating favicons.")
      return
    }

    setIsGenerating(true)
    setMessage("Generating standard favicon files and PWA manifest...")
    clearOutput()

    try {
      const bitmap = await createImageBitmap(sourceImage.file)
      const nextIcons: GeneratedIcon[] = await Promise.all(
        ICON_CONFIGS.map(async (config) => {
          const blob = await renderPng(
            bitmap,
            config.size,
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
            cropMode,
            zoom,
            panX,
            panY,
            scalingAlgorithm,
            sharpenLevel,
          )

          return {
            size: config.size,
            fileName: config.fileName,
            title: config.title,
            description: config.description,
            badge: config.badge,
            url: URL.createObjectURL(blob),
            bytes: blob.size,
            blob,
          }
        }),
      )

      const icoPngs = await Promise.all(
        icoSizes.map((size) =>
          renderPng(
            bitmap,
            size,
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
            cropMode,
            zoom,
            panX,
            panY,
            scalingAlgorithm,
            sharpenLevel,
          ),
        ),
      )
      const icoBlob = await createIco(icoPngs)

      bitmap.close()
      setGeneratedIcons(nextIcons)
      setFaviconBlob(icoBlob)
      setFaviconUrl(URL.createObjectURL(icoBlob))
      setFaviconBytes(icoBlob.size)
      setMessage("Favicon suite and webmanifest are ready for 1-click export.")
    } catch (error) {
      console.error("Favicon generation failed", error)
      setMessage("Something went wrong while generating favicons. Try a different image.")
    } finally {
      setIsGenerating(false)
    }
  }

  function downloadUrl(url: string, fileName: string) {
    const link = document.createElement("a")
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  function downloadAllIndividual() {
    if (faviconUrl) {
      downloadUrl(faviconUrl, "favicon.ico")
    }

    generatedIcons.forEach((icon, index) => {
      setTimeout(() => {
        downloadUrl(icon.url, icon.fileName)
      }, index * 180)
    })
  }

  async function downloadPackageZip() {
    if (!faviconBlob && generatedIcons.length === 0) return
    setIsZipping(true)
    setMessage("Packaging complete favicon suite into ZIP...")

    try {
      const zip = new JSZip()

      if (faviconBlob) {
        zip.file("favicon.ico", faviconBlob)
      }

      generatedIcons.forEach((icon) => {
        zip.file(icon.fileName, icon.blob)
      })

      const themeCol = effectiveThemeColor
      const manifestContent = generateManifestJson(siteName, shortName, themeCol)
      zip.file("site.webmanifest", manifestContent)

      const htmlContent = `<!-- Place these tags in the <head> section of your HTML pages -->\n` + generateHtmlSnippet(themeCol)
      zip.file("html-head-tags.html", htmlContent)

      const readmeContent = `Favicon Package Installation Guide
==================================

1. Copy all icon files and site.webmanifest into your website's root or public/ folder:
   - /favicon.ico
   - /favicon-16x16.png
   - /favicon-32x32.png
   - /favicon-48x48.png
   - /apple-touch-icon.png
   - /android-chrome-192x192.png
   - /android-chrome-512x512.png
   - /site.webmanifest

2. Insert the markup from html-head-tags.html into the <head> of your HTML pages (or Next.js metadata in layout.tsx).

3. Perform a hard refresh (Ctrl + F5 on Windows/Linux or Cmd + Shift + R on macOS) to clear cached icons.
`
      zip.file("README.txt", readmeContent)

      const zipBlob = await zip.generateAsync({
        type: "blob",
        compression: "DEFLATE",
        compressionOptions: { level: 6 },
      })

      const baseName = zipFileName.trim() || "favicon-package"
      const cleanName = baseName.replace(/\.zip$/i, "")
      const downloadLink = URL.createObjectURL(zipBlob)
      const link = document.createElement("a")
      link.href = downloadLink
      link.download = `${cleanName}.zip`
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(downloadLink), 45000)

      setMessage(`Downloaded "${cleanName}.zip" with all 7 favicon files, webmanifest, and setup guide!`)
    } catch (err) {
      console.error("Failed to generate ZIP", err)
      setMessage("Could not generate ZIP package. You can download icons individually.")
    } finally {
      setIsZipping(false)
    }
  }

  function downloadManifestFile() {
    const themeCol = effectiveThemeColor
    const content = generateManifestJson(siteName, shortName, themeCol)
    const blob = new Blob([content], { type: "application/manifest+json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "site.webmanifest"
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 20000)
    setMessage('Downloaded "site.webmanifest"')
  }

  function handleCopySnippet(text: string, tabId: string) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text)
      setCopiedTab(tabId)
      setTimeout(() => setCopiedTab(null), 2500)
    }
  }

  return (
    <>
      <ToolPanel>
        <ToolIntro eyebrow="Local tool" title="Image to Favicon Generator">
          Convert any logo or image into standard <code className="rounded bg-black/5 px-1 py-0.5 font-mono text-xs">favicon.ico</code>, Apple Touch icons, Android PWA assets, and ready-to-paste integration code right in your browser.
        </ToolIntro>

        <FilePicker
          className="mt-6"
          label="Choose image"
          description="Select or drag & drop PNG, JPG, WebP, SVG, or other images"
          accept="image/*"
          onChange={handleFile}
          selectedFileName={sourceImage?.file.name}
          selectedFileSize={sourceImage?.file.size}
          onClear={clearAll}
        />

        <div className="mt-6 space-y-3">
          <label htmlFor="padding" className="block text-sm font-medium">
            Icon padding: {padding}%
          </label>
          <input
            id="padding"
            type="range"
            min="0"
            max="30"
            step="1"
            value={padding}
            onChange={(event) => {
              setPadding(Number(event.target.value))
              clearOutput()
            }}
            className="w-full accent-[var(--accent-rust)]"
          />
        </div>

        {/* Smart Cropping & Non-Square Adaptation */}
        <div className="mt-6 rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)]/70 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-800)]">
              Cropping & Framing
            </span>
            {sourceImage && sourceImage.aspectRatio !== 1 ? (
              <span className="rounded-full bg-amber-500/15 text-amber-800 px-2 py-0.5 text-[10px] font-bold">
                {sourceImage.aspectRatio > 1.05 ? "Wide Logo" : "Tall Graphic"} ({sourceImage.width}×{sourceImage.height})
              </span>
            ) : (
              <span className="rounded-full bg-[var(--ink-900)]/8 px-2 py-0.5 text-[10px] font-semibold text-[var(--ink-700)]">
                Square Output
              </span>
            )}
          </div>

          {/* Mode Selector */}
          <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-[var(--ink-900)]/10 bg-white p-1 shadow-2xs">
            <button
              type="button"
              onClick={() => {
                setCropMode("contain")
                clearOutput()
              }}
              className={`rounded-lg py-1.5 text-center text-xs font-semibold transition ${
                cropMode === "contain"
                  ? "bg-[var(--ink-900)] text-white shadow-xs"
                  : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
              }`}
            >
              Fit Entire
            </button>
            <button
              type="button"
              onClick={() => {
                setCropMode("cover")
                clearOutput()
              }}
              className={`rounded-lg py-1.5 text-center text-xs font-semibold transition ${
                cropMode === "cover"
                  ? "bg-[var(--ink-900)] text-white shadow-xs"
                  : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
              }`}
            >
              Square Crop
            </button>
            <button
              type="button"
              onClick={() => {
                setCropMode("focus")
                clearOutput()
              }}
              className={`rounded-lg py-1.5 text-center text-xs font-semibold transition ${
                cropMode === "focus"
                  ? "bg-[var(--ink-900)] text-white shadow-xs"
                  : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
              }`}
            >
              Extract Symbol
            </button>
          </div>

          {/* Mode Explanation */}
          <p className="text-[11px] text-[var(--ink-700)]/80 leading-relaxed">
            {cropMode === "contain" && "Preserves entire source image with proportional letterboxing. Ideal for square logos."}
            {cropMode === "cover" && "Fills square bounds by cropping excess edges around center. Great for avatars and icons."}
            {cropMode === "focus" && "Zoom and pan to extract just the logomark or icon symbol from a wide website banner."}
          </p>

          {/* Focus & Zoom Fine-tuning Controls */}
          {cropMode === "focus" ? (
            <div className="pt-2 border-t border-[var(--ink-900)]/6 space-y-3">
              {/* Quick Symbol Presets */}
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-[10px] font-semibold text-[var(--ink-700)]">Quick Focus:</span>
                <button
                  type="button"
                  onClick={() => {
                    setPanX(5)
                    setPanY(50)
                    setZoom(1.1)
                    clearOutput()
                  }}
                  className="rounded-md border border-[var(--ink-900)]/10 bg-white px-2 py-0.5 text-[10px] font-medium text-[var(--ink-800)] hover:bg-slate-50"
                >
                  👈 Left Symbol
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPanX(50)
                    setPanY(50)
                    setZoom(1.0)
                    clearOutput()
                  }}
                  className="rounded-md border border-[var(--ink-900)]/10 bg-white px-2 py-0.5 text-[10px] font-medium text-[var(--ink-800)] hover:bg-slate-50"
                >
                  🎯 Center
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPanX(95)
                    setPanY(50)
                    setZoom(1.1)
                    clearOutput()
                  }}
                  className="rounded-md border border-[var(--ink-900)]/10 bg-white px-2 py-0.5 text-[10px] font-medium text-[var(--ink-800)] hover:bg-slate-50"
                >
                  👉 Right
                </button>
              </div>

              {/* Zoom Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <label htmlFor="crop-zoom" className="font-medium text-[var(--ink-700)]">
                    Zoom Level
                  </label>
                  <span className="font-mono text-[11px] text-[var(--ink-800)]">{zoom.toFixed(1)}x</span>
                </div>
                <input
                  id="crop-zoom"
                  type="range"
                  min="1"
                  max="3"
                  step="0.1"
                  value={zoom}
                  onChange={(e) => {
                    setZoom(Number(e.target.value))
                    clearOutput()
                  }}
                  className="w-full accent-[var(--accent-rust)]"
                />
              </div>

              {/* Horizontal Pan Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <label htmlFor="crop-pan-x" className="font-medium text-[var(--ink-700)]">
                    Horizontal Pan
                  </label>
                  <span className="font-mono text-[11px] text-[var(--ink-800)]">
                    {panX <= 25 ? "Left" : panX >= 75 ? "Right" : "Center"} ({panX}%)
                  </span>
                </div>
                <input
                  id="crop-pan-x"
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={panX}
                  onChange={(e) => {
                    setPanX(Number(e.target.value))
                    clearOutput()
                  }}
                  className="w-full accent-[var(--accent-rust)]"
                />
              </div>

              {/* Vertical Pan Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <label htmlFor="crop-pan-y" className="font-medium text-[var(--ink-700)]">
                    Vertical Pan
                  </label>
                  <span className="font-mono text-[11px] text-[var(--ink-800)]">
                    {panY <= 25 ? "Top" : panY >= 75 ? "Bottom" : "Center"} ({panY}%)
                  </span>
                </div>
                <input
                  id="crop-pan-y"
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={panY}
                  onChange={(e) => {
                    setPanY(Number(e.target.value))
                    clearOutput()
                  }}
                  className="w-full accent-[var(--accent-rust)]"
                />
              </div>
            </div>
          ) : null}
        </div>

        {/* Shape Masking & Background Styling */}
        <div className="mt-6 rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)]/70 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-800)]">
              Shape Mask & Background
            </span>
            <span className="rounded-full bg-[var(--accent-rust)]/10 px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-rust)]">
              {maskShape.toUpperCase()} • {bgMode.toUpperCase()}
            </span>
          </div>

          {/* Shape Selector */}
          <div>
            <label className="block text-xs font-medium text-[var(--ink-700)] mb-1.5">
              Icon Shape Mask
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { id: "square", label: "Square" },
                { id: "squircle", label: "Squircle" },
                { id: "rounded", label: "Rounded" },
                { id: "circle", label: "Circle" },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setMaskShape(s.id as MaskShape)
                    clearOutput()
                  }}
                  className={`flex flex-col items-center justify-center rounded-xl border p-2 text-center transition ${
                    maskShape === s.id
                      ? "border-[var(--accent-rust)] bg-white text-[var(--ink-900)] shadow-xs ring-1 ring-[var(--accent-rust)]"
                      : "border-[var(--ink-900)]/10 bg-white/70 text-[var(--ink-700)] hover:border-[var(--ink-900)]/25 hover:bg-white"
                  }`}
                >
                  <span
                    className={`h-4 w-4 border-2 border-current transition-all ${
                      s.id === "circle"
                        ? "rounded-full"
                        : s.id === "squircle"
                        ? "rounded-[5px]"
                        : s.id === "rounded"
                        ? "rounded-[3px]"
                        : "rounded-none"
                    }`}
                  />
                  <span className="mt-1 text-xs font-semibold leading-tight">{s.label}</span>
                </button>
              ))}
            </div>

            {maskShape === "rounded" && (
              <div className="mt-3 rounded-xl border border-[var(--ink-900)]/8 bg-white p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--ink-700)]">Corner Radius</span>
                  <span className="font-mono font-semibold text-[var(--accent-rust)]">{borderRadius}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="50"
                  step="1"
                  value={borderRadius}
                  onChange={(e) => {
                    setBorderRadius(Number(e.target.value))
                    clearOutput()
                  }}
                  className="w-full accent-[var(--accent-rust)]"
                />
              </div>
            )}
          </div>

          {/* Background Mode Selector */}
          <div>
            <label className="block text-xs font-medium text-[var(--ink-700)] mb-1.5">
              Background Fill Mode
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: "transparent", label: "Transparent", sub: "Preserve Alpha" },
                { id: "solid", label: "Solid Color", sub: "Brand Palette" },
                { id: "gradient", label: "Gradient", sub: "Modern 2-Color" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setBgMode(m.id as BgMode)
                    clearOutput()
                  }}
                  className={`flex flex-col items-center justify-center rounded-xl border p-2 text-center transition ${
                    bgMode === m.id
                      ? "border-[var(--accent-rust)] bg-white text-[var(--ink-900)] shadow-xs ring-1 ring-[var(--accent-rust)]"
                      : "border-[var(--ink-900)]/10 bg-white/70 text-[var(--ink-700)] hover:border-[var(--ink-900)]/25 hover:bg-white"
                  }`}
                >
                  <span className="text-xs font-semibold">{m.label}</span>
                  <span className="text-[10px] text-[var(--ink-700)]/70">{m.sub}</span>
                </button>
              ))}
            </div>

            {bgMode === "solid" && (
              <div className="mt-3 rounded-xl border border-[var(--ink-900)]/8 bg-white p-3 space-y-3">
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={solidColor}
                    onChange={(e) => {
                      setSolidColor(e.target.value)
                      clearOutput()
                    }}
                    className="h-9 w-12 cursor-pointer rounded-lg border border-[var(--ink-900)]/10 p-0.5"
                  />
                  <div className="flex-1">
                    <input
                      type="text"
                      value={solidColor}
                      onChange={(e) => {
                        setSolidColor(e.target.value)
                        clearOutput()
                      }}
                      className="w-full rounded-lg border border-[var(--ink-900)]/12 px-2.5 py-1 font-mono text-xs text-[var(--ink-900)] outline-none focus:border-[var(--accent-rust)]"
                      placeholder="#ffffff"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-[11px] font-medium text-[var(--ink-700)]/80 mb-1.5">
                    Quick Brand Swatches:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {SOLID_COLOR_PRESETS.map((p) => (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => {
                          setSolidColor(p.value)
                          clearOutput()
                        }}
                        title={p.label}
                        className={`h-6 w-6 rounded-full border border-black/15 transition-transform hover:scale-110 active:scale-95 ${
                          solidColor.toLowerCase() === p.value.toLowerCase()
                            ? "ring-2 ring-[var(--accent-rust)] ring-offset-1"
                            : ""
                        }`}
                        style={{ backgroundColor: p.value }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {bgMode === "gradient" && (
              <div className="mt-3 rounded-xl border border-[var(--ink-900)]/8 bg-white p-3 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-[var(--ink-700)] mb-1">
                      Color 1 (Start)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={gradientColor1}
                        onChange={(e) => {
                          setGradientColor1(e.target.value)
                          clearOutput()
                        }}
                        className="h-8 w-10 cursor-pointer rounded-md border border-[var(--ink-900)]/10 p-0.5"
                      />
                      <input
                        type="text"
                        value={gradientColor1}
                        onChange={(e) => {
                          setGradientColor1(e.target.value)
                          clearOutput()
                        }}
                        className="w-full rounded-md border border-[var(--ink-900)]/12 px-2 py-1 font-mono text-[11px] outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[var(--ink-700)] mb-1">
                      Color 2 (End)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={gradientColor2}
                        onChange={(e) => {
                          setGradientColor2(e.target.value)
                          clearOutput()
                        }}
                        className="h-8 w-10 cursor-pointer rounded-md border border-[var(--ink-900)]/10 p-0.5"
                      />
                      <input
                        type="text"
                        value={gradientColor2}
                        onChange={(e) => {
                          setGradientColor2(e.target.value)
                          clearOutput()
                        }}
                        className="w-full rounded-md border border-[var(--ink-900)]/12 px-2 py-1 font-mono text-[11px] outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-[var(--ink-700)]">Gradient Angle</span>
                    <span className="font-mono font-semibold text-[var(--accent-rust)]">{gradientAngle}°</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="360"
                    step="5"
                    value={gradientAngle}
                    onChange={(e) => {
                      setGradientAngle(Number(e.target.value))
                      clearOutput()
                    }}
                    className="w-full accent-[var(--accent-rust)]"
                  />
                  <div className="mt-1 flex justify-between gap-1 text-[10px] font-mono text-[var(--ink-700)]/70">
                    <button type="button" onClick={() => { setGradientAngle(45); clearOutput() }} className="hover:text-[var(--accent-rust)]">45°</button>
                    <button type="button" onClick={() => { setGradientAngle(90); clearOutput() }} className="hover:text-[var(--accent-rust)]">90°</button>
                    <button type="button" onClick={() => { setGradientAngle(135); clearOutput() }} className="hover:text-[var(--accent-rust)]">135°</button>
                    <button type="button" onClick={() => { setGradientAngle(180); clearOutput() }} className="hover:text-[var(--accent-rust)]">180°</button>
                  </div>
                </div>

                <div>
                  <span className="block text-[11px] font-medium text-[var(--ink-700)]/80 mb-1.5">
                    Curated Gradient Presets:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {GRADIENT_PRESETS.map((gp) => (
                      <button
                        key={gp.label}
                        type="button"
                        onClick={() => {
                          setGradientColor1(gp.from)
                          setGradientColor2(gp.to)
                          setGradientAngle(gp.angle)
                          clearOutput()
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--ink-900)]/10 bg-white px-2 py-1 text-[11px] font-medium transition hover:border-[var(--ink-900)]/30 hover:shadow-2xs"
                      >
                        <span
                          className="h-3 w-3 rounded-full border border-black/10 shrink-0"
                          style={{
                            backgroundImage: `linear-gradient(${gp.angle}deg, ${gp.from}, ${gp.to})`,
                          }}
                        />
                        <span>{gp.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Contrast Border & Shadow */}
          <div className="border-t border-[var(--ink-900)]/8 pt-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2.5 text-xs font-semibold text-[var(--ink-800)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={contrastBorder}
                  onChange={(e) => {
                    setContrastBorder(e.target.checked)
                    clearOutput()
                  }}
                  className="h-3.5 w-3.5 accent-[var(--accent-rust)] rounded"
                />
                <span>Smart Contrast Border (1px)</span>
              </label>
              <span className="text-[10px] text-[var(--ink-700)]/70">Ensures tab visibility</span>
            </div>

            {contrastBorder && (
              <div className="ml-6 flex items-center gap-2">
                <span className="text-[11px] text-[var(--ink-700)]">Border Color:</span>
                <div className="flex items-center gap-1.5">
                  {BORDER_COLOR_PRESETS.map((bp) => (
                    <button
                      key={bp.label}
                      type="button"
                      onClick={() => {
                        setBorderColor(bp.value)
                        clearOutput()
                      }}
                      title={bp.label}
                      className={`h-5 w-5 rounded-full border border-black/20 ${
                        borderColor === bp.value ? "ring-2 ring-[var(--accent-rust)] ring-offset-1" : ""
                      }`}
                      style={{ backgroundColor: bp.value }}
                    />
                  ))}
                  <input
                    type="color"
                    value={borderColor.startsWith("#") ? borderColor : "#cbd5e1"}
                    onChange={(e) => {
                      setBorderColor(e.target.value)
                      clearOutput()
                    }}
                    className="h-5 w-6 cursor-pointer rounded border border-black/20 p-0"
                    title="Custom color"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2.5 text-xs font-semibold text-[var(--ink-800)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={dropShadow}
                  onChange={(e) => {
                    setDropShadow(e.target.checked)
                    clearOutput()
                  }}
                  className="h-3.5 w-3.5 accent-[var(--accent-rust)] rounded"
                />
                <span>Subtle Depth Shadow</span>
              </label>
              <span className="text-[10px] text-[var(--ink-700)]/70">iOS & PWA presence</span>
            </div>
          </div>
        </div>

        {/* Downscaling & 16px Legibility */}
        <div className="mt-6 rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)]/70 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-800)]">
              Downscaling & Legibility
            </span>
            <span className="rounded-full bg-[var(--accent-rust)]/10 px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-rust)]">
              {scalingAlgorithm === "multipass" ? "MIP-STEPPED" : scalingAlgorithm.toUpperCase()}
            </span>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-medium text-[var(--ink-700)]">
                Resampling Algorithm
              </label>
              <span className="text-[10px] font-semibold text-[var(--accent-rust)]">
                {scalingAlgorithm === "multipass" ? "Anti-Aliased Sharp" : scalingAlgorithm === "bicubic" ? "Smooth" : "Crisp 8-Bit"}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: "multipass", label: "Multi-Pass", sub: "Lanczos-Stepped" },
                { id: "bicubic", label: "Bicubic", sub: "Direct Smooth" },
                { id: "nearest", label: "Nearest", sub: "Pixel Art / 8-bit" },
              ].map((algo) => (
                <button
                  key={algo.id}
                  type="button"
                  onClick={() => {
                    setScalingAlgorithm(algo.id as ScalingAlgorithm)
                    clearOutput()
                  }}
                  className={`flex flex-col items-center justify-center rounded-xl border p-2 text-center transition ${
                    scalingAlgorithm === algo.id
                      ? "border-[var(--accent-rust)] bg-white text-[var(--ink-900)] shadow-xs ring-1 ring-[var(--accent-rust)]"
                      : "border-[var(--ink-900)]/10 bg-white/70 text-[var(--ink-700)] hover:border-[var(--ink-900)]/25 hover:bg-white"
                  }`}
                >
                  <span className="text-xs font-semibold">{algo.label}</span>
                  <span className="text-[10px] text-[var(--ink-700)]/70">{algo.sub}</span>
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] text-[var(--ink-700)]/70">
              {scalingAlgorithm === "multipass"
                ? "Progressively halves image resolution step-by-step. Eliminates moiré and prevents logo blur at 16×16."
                : scalingAlgorithm === "bicubic"
                ? "Standard browser bicubic smoothing. Suitable for photos and continuous gradients."
                : "Zero smoothing or blur. Keeps sharp, crisp pixel boundaries for retro sprites and pixel art."}
            </p>
          </div>

          <div className="border-t border-[var(--ink-900)]/8 pt-3 space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-[var(--ink-700)]">
                Micro-Sharpening (16px & 32px)
              </label>
              <span className="text-[10px] text-[var(--ink-700)]/70">Adaptive 3×3 unsharp</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { id: "off", label: "Off" },
                { id: "subtle", label: "Subtle" },
                { id: "crisp", label: "Crisp" },
                { id: "high", label: "High" },
              ].map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => {
                    setSharpenLevel(lvl.id as SharpenLevel)
                    clearOutput()
                  }}
                  className={`rounded-xl border py-1.5 text-center text-xs font-semibold transition ${
                    sharpenLevel === lvl.id
                      ? "border-[var(--accent-rust)] bg-white text-[var(--ink-900)] shadow-xs ring-1 ring-[var(--accent-rust)]"
                      : "border-[var(--ink-900)]/10 bg-white/70 text-[var(--ink-700)] hover:border-[var(--ink-900)]/25 hover:bg-white"
                  }`}
                >
                  {lvl.label}
                  {lvl.id === "subtle" ? " ★" : ""}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[var(--ink-700)]/70">
              Enhances edge contrast specifically for tab-sized icons so letters and fine marks remain readable.
            </p>
          </div>
        </div>

        {/* PWA Manifest Settings */}
        <div className="mt-6 rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)]/70 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-800)]">
              PWA Manifest Settings
            </span>
            <span className="rounded-full bg-[var(--accent-rust)]/10 px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-rust)]">
              site.webmanifest
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="pwa-name" className="block text-xs font-medium text-[var(--ink-700)]">
                Site / App Name
              </label>
              <input
                id="pwa-name"
                type="text"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                placeholder="e.g. My Website"
                className="mt-1 w-full rounded-xl border border-[var(--ink-900)]/12 bg-white px-3 py-2 text-xs outline-none focus:border-[var(--accent-rust)]"
              />
            </div>
            <div>
              <label htmlFor="pwa-short-name" className="block text-xs font-medium text-[var(--ink-700)]">
                Short Name (App Icon)
              </label>
              <input
                id="pwa-short-name"
                type="text"
                value={shortName}
                onChange={(e) => setShortName(e.target.value)}
                placeholder="e.g. Website"
                className="mt-1 w-full rounded-xl border border-[var(--ink-900)]/12 bg-white px-3 py-2 text-xs outline-none focus:border-[var(--accent-rust)]"
              />
            </div>
          </div>
          <p className="text-[11px] text-[var(--ink-700)]/70">
            Automatically included in the generated <code className="rounded bg-black/5 px-1 py-0.2 font-mono text-[10px]">site.webmanifest</code> and Next.js metadata.
          </p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={generateFavicons}
            disabled={!sourceImage || isGenerating}
            className="rounded-full bg-[var(--ink-900)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--ink-800)] disabled:cursor-not-allowed disabled:opacity-45 shadow-sm"
          >
            {isGenerating ? "Generating..." : "Generate Favicons"}
          </button>
          <button
            type="button"
            onClick={clearAll}
            disabled={!sourceImage || isGenerating}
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
        <ToolPanel>
          <PanelHeader
            eyebrow="Preview"
            title="Source Image"
            badge={
              sourceImage
                ? `${sourceImage.width}×${sourceImage.height} • ${formatBytes(sourceImage.file.size)}`
                : "No file"
            }
          />

          {sourceImage ? (
            <div className="mt-6 space-y-4">
              {sourceImage.aspectRatio !== 1 && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 rounded-xl border border-amber-500/20 bg-amber-50/60 px-3.5 py-2 text-xs text-amber-900">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">⚠️</span>
                    <span>
                      <strong>{sourceImage.aspectRatio > 1.05 ? "Wide Logo" : "Tall Graphic"} Detected:</strong> ({sourceImage.width}×{sourceImage.height}, {sourceImage.aspectRatio.toFixed(2)}:1).
                    </span>
                  </div>
                  <span className="font-semibold text-amber-800">
                    Mode: {cropMode === "contain" ? "Fit Entire (Letterbox)" : cropMode === "cover" ? "Square Crop" : "Extract Symbol"}
                  </span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-[1fr_0.8fr]">
                <div
                  className="grid aspect-square place-items-center rounded-[1.4rem] border border-[var(--ink-900)]/8 p-5 overflow-hidden"
                  style={{
                    backgroundImage: "repeating-conic-gradient(#e2e8f0 0% 25%, #ffffff 0% 50%)",
                    backgroundSize: "16px 16px",
                  }}
                >
                  <div
                    className="flex h-full w-full items-center justify-center transition-all duration-150"
                    style={{
                      ...containerPreviewStyle,
                      padding: `${padding}%`,
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={sourceImage.url}
                      alt={sourceImage.file.name}
                      className="max-h-full max-w-full transition-all duration-150"
                      style={framingPreviewStyle}
                    />
                  </div>
                </div>
                <div className="rounded-[1.4rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)] p-5 flex flex-col justify-between">
                  <div>
                    <p className="truncate text-sm font-semibold">{sourceImage.file.name}</p>
                    <p className="mt-1 text-xs text-[var(--ink-700)]">
                      {sourceImage.width} × {sourceImage.height} px • {formatBytes(sourceImage.file.size)}
                    </p>
                    <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-md bg-[var(--ink-900)]/6 px-2 py-0.5 text-[11px] font-mono text-[var(--ink-800)]">
                      <span>Aspect: {sourceImage.aspectRatio.toFixed(2)}:1</span>
                      <span>•</span>
                      <span>{cropMode === "contain" ? "Fit" : cropMode === "cover" ? "Cover" : "Symbol"}</span>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-[var(--ink-900)]/6 pt-4">
                    <span className="block text-xs font-semibold text-[var(--ink-800)]">Framing Scale Check:</span>
                    <div className="mt-2.5 flex items-center gap-3">
                      <IconPreview imageUrl={sourceImage.url} sizeClass="h-8 w-8" label="32px" imageStyle={framingPreviewStyle} containerStyle={containerPreviewStyle} />
                      <IconPreview imageUrl={sourceImage.url} sizeClass="h-12 w-12" label="48px" imageStyle={framingPreviewStyle} containerStyle={containerPreviewStyle} />
                      <IconPreview imageUrl={sourceImage.url} sizeClass="h-16 w-16" label="64px" imageStyle={framingPreviewStyle} containerStyle={containerPreviewStyle} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-[1.4rem] border border-dashed border-[var(--ink-900)]/12 bg-[var(--page-cream)] p-8 text-center text-sm text-[var(--ink-700)]">
              Your source image preview will appear here.
            </div>
          )}
        </ToolPanel>

        <PixelInspectorCard
          sourceImageUrl={sourceImage?.url}
          sourceWidth={sourceImage?.width}
          sourceHeight={sourceImage?.height}
          cropMode={cropMode}
          zoom={zoom}
          panX={panX}
          panY={panY}
          padding={padding}
          maskShape={maskShape}
          borderRadius={borderRadius}
          bgMode={bgMode}
          solidColor={solidColor}
          gradientColor1={gradientColor1}
          gradientColor2={gradientColor2}
          gradientAngle={gradientAngle}
          contrastBorder={contrastBorder}
          borderColor={borderColor}
          dropShadow={dropShadow}
          scalingAlgorithm={scalingAlgorithm}
          sharpenLevel={sharpenLevel}
          onUpdatePadding={(newPad) => {
            setPadding(newPad)
            clearOutput()
          }}
          onToggleBorder={() => {
            setContrastBorder((prev) => !prev)
            clearOutput()
          }}
          onSetSharpen={(lvl) => {
            setSharpenLevel(lvl)
            clearOutput()
          }}
        />

        <RealWorldMockups
          faviconUrl={generatedIcons.find((i) => i.size === 32)?.url || faviconUrl}
          appleTouchIconUrl={generatedIcons.find((i) => i.size === 180)?.url}
          siteName={siteName}
          shortName={shortName}
          sourceImageUrl={sourceImage?.url}
          hasGenerated={generatedIcons.length > 0}
          cropMode={cropMode}
          zoom={zoom}
          panX={panX}
          panY={panY}
          containerStyle={containerPreviewStyle}
        />

        <ToolPanel>
          <PanelHeader
            eyebrow="Output"
            title="Favicon Files"
            badge={
              faviconUrl
                ? `${generatedIcons.length + 2} files / ${formatBytes(totalOutputSize)}`
                : "Awaiting generation"
            }
          />

          {faviconUrl ? (
            <div className="mt-5 space-y-4">
              {/* 1-Click Master ZIP Export Card */}
              <div className="rounded-2xl border-2 border-[var(--accent-rust)]/20 bg-white p-4 shadow-sm space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-rust)] text-white shadow-xs">
                      <ZipIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[var(--ink-900)]">
                        Complete Favicon Package (ZIP)
                      </h3>
                      <p className="text-xs text-[var(--ink-700)]/80">
                        Includes all 7 icons, site.webmanifest, HTML tags & README guide.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center rounded-xl border border-[var(--ink-900)]/15 bg-[var(--page-cream)]/50 px-2.5 py-1.5 focus-within:border-[var(--accent-rust)]">
                      <input
                        type="text"
                        value={zipFileName}
                        onChange={(e) => setZipFileName(e.target.value)}
                        placeholder="favicon-package"
                        className="w-28 sm:w-32 bg-transparent text-xs font-semibold text-[var(--ink-900)] outline-none"
                      />
                      <span className="font-mono text-xs text-[var(--ink-700)]/60">.zip</span>
                    </div>
                    <button
                      type="button"
                      onClick={downloadPackageZip}
                      disabled={isZipping}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--ink-900)] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[var(--ink-800)] disabled:opacity-50"
                    >
                      <DownloadIcon className="h-3.5 w-3.5" />
                      {isZipping ? "Packaging ZIP..." : "Download All (ZIP)"}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-[var(--ink-900)]/6 pt-2.5 text-xs">
                  <span className="text-[var(--ink-700)]/70">Quick single downloads:</span>
                  <button
                    type="button"
                    onClick={() => downloadUrl(faviconUrl, "favicon.ico")}
                    className="rounded-lg border border-[var(--ink-900)]/10 bg-[var(--page-cream)]/70 px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-800)] hover:bg-white"
                  >
                    favicon.ico
                  </button>
                  <button
                    type="button"
                    onClick={downloadManifestFile}
                    className="rounded-lg border border-[var(--ink-900)]/10 bg-[var(--page-cream)]/70 px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-800)] hover:bg-white"
                  >
                    site.webmanifest
                  </button>
                  <button
                    type="button"
                    onClick={downloadAllIndividual}
                    className="rounded-lg border border-[var(--ink-900)]/10 bg-[var(--page-cream)]/70 px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-800)] hover:bg-white ml-auto"
                    title="Triggers individual downloads for each file"
                  >
                    Individual Files
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          {generatedIcons.length === 0 ? (
            <div className="mt-6 rounded-[1.4rem] border border-dashed border-[var(--ink-900)]/12 bg-[var(--page-cream)] p-8 text-center text-sm text-[var(--ink-700)]">
              Generated favicon and PNG icon files will appear here with instant download and packaging.
            </div>
          ) : (
            <div className="mt-6 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
              {/* favicon.ico card */}
              <article className="rounded-2xl border border-[var(--ink-900)]/10 bg-[var(--page-cream)]/50 p-3.5 shadow-xs flex flex-col justify-between">
                <div>
                  <div
                    className="grid aspect-square place-items-center rounded-xl border border-[var(--ink-900)]/6 p-2"
                    style={{
                      backgroundImage: "repeating-conic-gradient(#e2e8f0 0% 25%, #ffffff 0% 50%)",
                      backgroundSize: "12px 12px",
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={faviconUrl}
                      alt="favicon.ico preview"
                      width={48}
                      height={48}
                      className="image-render-auto max-h-12 max-w-12 object-contain"
                    />
                  </div>
                  <div className="mt-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[var(--ink-900)]">favicon.ico</span>
                      <span className="rounded-full bg-[var(--ink-900)]/8 px-1.5 py-0.2 text-[9px] font-bold text-[var(--ink-800)]">
                        Multi-Size ICO
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[var(--ink-700)]/80">16×16, 32×32, 48×48 in one container</p>
                    <p className="mt-1 font-mono text-[10px] text-[var(--ink-700)]/70">{formatBytes(faviconBytes)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => downloadUrl(faviconUrl, "favicon.ico")}
                  className="mt-3 w-full rounded-xl bg-white border border-[var(--ink-900)]/10 py-2 text-xs font-semibold text-[var(--ink-800)] transition hover:bg-[var(--ink-900)] hover:text-white shadow-2xs"
                >
                  Download .ico
                </button>
              </article>

              {/* PNG icon cards */}
              {generatedIcons.map((icon) => (
                <article
                  key={icon.size}
                  className="rounded-2xl border border-[var(--ink-900)]/10 bg-[var(--page-cream)]/50 p-3.5 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div
                      className="grid aspect-square place-items-center rounded-xl border border-[var(--ink-900)]/6 p-2"
                      style={{
                        backgroundImage: "repeating-conic-gradient(#e2e8f0 0% 25%, #ffffff 0% 50%)",
                        backgroundSize: "12px 12px",
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={icon.url}
                        alt={`${icon.size}px favicon preview`}
                        width={Math.min(icon.size, 64)}
                        height={Math.min(icon.size, 64)}
                        className="image-render-auto max-h-16 max-w-16 object-contain"
                      />
                    </div>
                    <div className="mt-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[var(--ink-900)]">{icon.fileName}</span>
                        <span className="rounded-full bg-[var(--ink-900)]/8 px-1.5 py-0.2 text-[9px] font-bold text-[var(--ink-800)]">
                          {icon.badge}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[var(--ink-700)]/80">{icon.description}</p>
                      <p className="mt-1 font-mono text-[10px] text-[var(--ink-700)]/70">{formatBytes(icon.bytes)}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadUrl(icon.url, icon.fileName)}
                    className="mt-3 w-full rounded-xl bg-white border border-[var(--ink-900)]/10 py-2 text-xs font-semibold text-[var(--ink-800)] transition hover:bg-[var(--ink-900)] hover:text-white shadow-2xs"
                  >
                    Download PNG
                  </button>
                </article>
              ))}

              {/* site.webmanifest card */}
              <article className="rounded-2xl border border-[var(--ink-900)]/10 bg-[var(--page-cream)]/50 p-3.5 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="grid aspect-square place-items-center rounded-xl border border-[var(--ink-900)]/6 bg-white p-2">
                    <div className="flex flex-col items-center justify-center text-center">
                      <CodeIcon className="h-8 w-8 text-[var(--accent-rust)]" />
                      <span className="mt-1 font-mono text-[10px] font-bold text-[var(--ink-700)]">JSON</span>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[var(--ink-900)]">site.webmanifest</span>
                      <span className="rounded-full bg-emerald-100 text-emerald-800 px-1.5 py-0.2 text-[9px] font-bold">
                        PWA Manifest
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[var(--ink-700)]/80">PWA icons configuration file</p>
                    <p className="mt-1 font-mono text-[10px] text-[var(--ink-700)]/70">{formatBytes(manifestBytes)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={downloadManifestFile}
                  className="mt-3 w-full rounded-xl bg-white border border-[var(--ink-900)]/10 py-2 text-xs font-semibold text-[var(--ink-800)] transition hover:bg-[var(--ink-900)] hover:text-white shadow-2xs"
                >
                  Download .webmanifest
                </button>
              </article>
            </div>
          )}
        </ToolPanel>

        {/* Developer Integration Code & Markup Suite */}
        {generatedIcons.length > 0 ? (
          <ToolPanel>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--ink-900)]/8 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-rust)]">
                  Developer Suite
                </span>
                <h2 className="text-base sm:text-lg font-bold text-[var(--ink-900)]">
                  Ready-to-Paste Integration Code
                </h2>
                <p className="text-xs text-[var(--ink-700)]/80 mt-0.5">
                  Copy and paste into your HTML <code className="font-mono text-[11px]">&lt;head&gt;</code> or Next.js layout.
                </p>
              </div>

              {/* Code Tab Switcher */}
              <div className="flex rounded-xl border border-[var(--ink-900)]/10 bg-[var(--page-cream)]/60 p-0.5 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setCodeTab("html")}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    codeTab === "html"
                      ? "bg-white text-[var(--ink-900)] shadow-xs"
                      : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
                  }`}
                >
                  HTML (&lt;head&gt;)
                </button>
                <button
                  type="button"
                  onClick={() => setCodeTab("nextjs")}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    codeTab === "nextjs"
                      ? "bg-white text-[var(--ink-900)] shadow-xs"
                      : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
                  }`}
                >
                  Next.js App Router
                </button>
                <button
                  type="button"
                  onClick={() => setCodeTab("manifest")}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    codeTab === "manifest"
                      ? "bg-white text-[var(--ink-900)] shadow-xs"
                      : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
                  }`}
                >
                  site.webmanifest
                </button>
              </div>
            </div>

            {/* Code Box */}
            <div className="mt-4 relative rounded-2xl bg-[#0f172a] text-slate-100 p-4 border border-slate-800 shadow-md">
              <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-500/80 inline-block" />
                  <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/80 inline-block" />
                  <span className="h-2.5 w-2.5 rounded-full bg-green-500/80 inline-block" />
                  <span className="ml-2 font-mono text-[11px] text-slate-400">
                    {codeTab === "html"
                      ? "index.html (in <head>)"
                      : codeTab === "nextjs"
                      ? "app/layout.tsx"
                      : "public/site.webmanifest"}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {codeTab === "manifest" ? (
                    <button
                      type="button"
                      onClick={downloadManifestFile}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200 transition hover:bg-slate-700"
                    >
                      <DownloadIcon className="h-3 w-3" />
                      Save File
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() =>
                      handleCopySnippet(
                        codeTab === "html"
                          ? htmlSnippet
                          : codeTab === "nextjs"
                          ? nextJsSnippet
                          : manifestJsonString,
                        codeTab,
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-rust)] px-3 py-1 text-xs font-semibold text-white shadow-xs transition hover:opacity-90 active:scale-95"
                  >
                    {copiedTab === codeTab ? (
                      <>
                        <CheckIcon className="h-3.5 w-3.5" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <CopyIcon className="h-3.5 w-3.5" />
                        Copy Code
                      </>
                    )}
                  </button>
                </div>
              </div>

              <pre className="font-mono text-xs text-slate-200 overflow-x-auto leading-relaxed select-all">
                {codeTab === "html" ? htmlSnippet : codeTab === "nextjs" ? nextJsSnippet : manifestJsonString}
              </pre>
            </div>

            <div className="mt-3.5 rounded-xl border border-[var(--ink-900)]/8 bg-[var(--page-cream)]/70 px-3.5 py-2.5 text-xs text-[var(--ink-700)]">
              💡 <strong>Deployment Tip:</strong> Place the downloaded files (<code className="rounded bg-black/5 px-1 py-0.2 font-mono text-[11px]">favicon.ico</code>, PNGs, and <code className="rounded bg-black/5 px-1 py-0.2 font-mono text-[11px]">site.webmanifest</code>) directly into the root public directory (<code className="rounded bg-black/5 px-1 py-0.2 font-mono text-[11px]">public/</code> in Next.js, Vite, or WordPress root).
            </div>
          </ToolPanel>
        ) : null}
      </div>
    </>
  )
}

function IconPreview({
  imageUrl,
  sizeClass,
  label,
  imageStyle,
  containerStyle,
}: {
  imageUrl: string
  sizeClass: string
  label: string
  imageStyle?: React.CSSProperties
  containerStyle?: React.CSSProperties
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span
        className={`grid place-items-center rounded-lg border border-[var(--ink-900)]/10 p-1 shadow-2xs overflow-hidden ${sizeClass}`}
        style={{
          backgroundImage: "repeating-conic-gradient(#e2e8f0 0% 25%, #ffffff 0% 50%)",
          backgroundSize: "8px 8px",
        }}
      >
        <div
          className="flex h-full w-full items-center justify-center overflow-hidden transition-all duration-150"
          style={containerStyle}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageUrl} alt="" className="h-full w-full object-contain" style={imageStyle} />
        </div>
      </span>
      <span className="font-mono text-[10px] text-[var(--ink-700)]/70">{label}</span>
    </div>
  )
}

function generateManifestJson(siteName: string, shortName: string, themeColor: string) {
  return JSON.stringify(
    {
      name: siteName.trim() || "My Website",
      short_name: shortName.trim() || "Website",
      icons: [
        {
          src: "/android-chrome-192x192.png",
          sizes: "192x192",
          type: "image/png",
        },
        {
          src: "/android-chrome-512x512.png",
          sizes: "512x512",
          type: "image/png",
        },
      ],
      theme_color: themeColor || "#ffffff",
      background_color: themeColor || "#ffffff",
      display: "standalone",
    },
    null,
    2,
  )
}

function generateHtmlSnippet(themeColor: string) {
  return `<!-- Favicon & App Icons -->
<link rel="icon" type="image/x-icon" href="/favicon.ico">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="${themeColor}">`
}

async function renderPng(
  bitmap: ImageBitmap,
  size: number,
  paddingPercent: number,
  maskShape: MaskShape = "square",
  borderRadiusPercent: number = 20,
  bgMode: BgMode = "transparent",
  solidColor: string = "#ffffff",
  gradientColor1: string = "#4f46e5",
  gradientColor2: string = "#06b6d4",
  gradientAngle: number = 135,
  contrastBorder: boolean = false,
  borderColor: string = "rgba(0, 0, 0, 0.15)",
  dropShadow: boolean = false,
  cropMode: CropMode = "contain",
  zoom: number = 1,
  panX: number = 50,
  panY: number = 50,
  scalingAlgorithm: ScalingAlgorithm = "multipass",
  sharpenLevel: SharpenLevel = "subtle",
) {
  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size

  const context = canvas.getContext("2d")
  if (!context) {
    throw new Error("Canvas is unavailable")
  }

  context.clearRect(0, 0, size, size)
  context.imageSmoothingEnabled = scalingAlgorithm !== "nearest"
  context.imageSmoothingQuality = scalingAlgorithm === "nearest" ? "low" : "high"

  const drawShapePath = (ctx: CanvasRenderingContext2D, inset: number = 0) => {
    const s = Math.max(1, size - inset * 2)
    const x = inset
    const y = inset
    ctx.beginPath()

    if (maskShape === "circle") {
      ctx.arc(size / 2, size / 2, s / 2, 0, Math.PI * 2)
    } else if (maskShape === "squircle") {
      const r = s * 0.225
      if (typeof ctx.roundRect === "function") {
        ctx.roundRect(x, y, s, s, r)
      } else {
        ctx.moveTo(x + r, y)
        ctx.lineTo(x + s - r, y)
        ctx.quadraticCurveTo(x + s, y, x + s, y + r)
        ctx.lineTo(x + s, y + s - r)
        ctx.quadraticCurveTo(x + s, y + s, x + s - r, y + s)
        ctx.lineTo(x + r, y + s)
        ctx.quadraticCurveTo(x, y + s, x, y + s - r)
        ctx.lineTo(x, y + r)
        ctx.quadraticCurveTo(x, y, x + r, y)
        ctx.closePath()
      }
    } else if (maskShape === "rounded") {
      const r = s * (borderRadiusPercent / 100)
      if (typeof ctx.roundRect === "function") {
        ctx.roundRect(x, y, s, s, r)
      } else {
        ctx.moveTo(x + r, y)
        ctx.lineTo(x + s - r, y)
        ctx.quadraticCurveTo(x + s, y, x + s, y + r)
        ctx.lineTo(x + s, y + s - r)
        ctx.quadraticCurveTo(x + s, y + s, x + s - r, y + s)
        ctx.lineTo(x + r, y + s)
        ctx.quadraticCurveTo(x, y + s, x, y + s - r)
        ctx.lineTo(x, y + r)
        ctx.quadraticCurveTo(x, y, x + r, y)
        ctx.closePath()
      }
    } else {
      ctx.rect(x, y, s, s)
    }
  }

  // Apply drop shadow on background fill if enabled
  if (dropShadow && bgMode !== "transparent") {
    context.shadowColor = "rgba(0, 0, 0, 0.25)"
    context.shadowBlur = Math.max(1, Math.round(size * 0.05))
    context.shadowOffsetY = Math.max(1, Math.round(size * 0.03))
  }

  // Draw background if not transparent
  if (bgMode === "solid") {
    drawShapePath(context, 0)
    context.fillStyle = solidColor
    context.fill()
  } else if (bgMode === "gradient") {
    drawShapePath(context, 0)
    const angleRad = (gradientAngle * Math.PI) / 180
    const half = size / 2
    const dx = Math.cos(angleRad) * half
    const dy = Math.sin(angleRad) * half
    const grad = context.createLinearGradient(half - dx, half - dy, half + dx, half + dy)
    grad.addColorStop(0, gradientColor1)
    grad.addColorStop(1, gradientColor2)
    context.fillStyle = grad
    context.fill()
  }

  // Reset shadow for clipping & inner image drawing
  if (dropShadow) {
    context.shadowColor = "transparent"
    context.shadowBlur = 0
    context.shadowOffsetY = 0
  }

  // Save context state & clip to shape path for image
  context.save()
  drawShapePath(context, 0)
  context.clip()

  const padding = Math.round(size * (paddingPercent / 100))
  const availableSize = Math.max(1, size - padding * 2)

  if (cropMode === "contain") {
    const scale = Math.min(availableSize / bitmap.width, availableSize / bitmap.height)
    const width = Math.max(1, Math.round(bitmap.width * scale))
    const height = Math.max(1, Math.round(bitmap.height * scale))
    const x = Math.round((size - width) / 2)
    const y = Math.round((size - height) / 2)
    drawImageMultiPass(context, bitmap, bitmap.width, bitmap.height, x, y, width, height, scalingAlgorithm)
  } else if (cropMode === "cover") {
    const sourceAspect = bitmap.width / bitmap.height
    let sx = 0
    let sy = 0
    let sw = bitmap.width
    let sh = bitmap.height

    if (sourceAspect > 1) {
      sw = bitmap.height
      sx = (bitmap.width - bitmap.height) / 2
    } else if (sourceAspect < 1) {
      sh = bitmap.width
      sy = (bitmap.height - bitmap.width) / 2
    }

    const x = Math.round((size - availableSize) / 2)
    const y = Math.round((size - availableSize) / 2)

    const cropCanvas = document.createElement("canvas")
    cropCanvas.width = sw
    cropCanvas.height = sh
    const cropCtx = cropCanvas.getContext("2d")
    if (cropCtx) {
      cropCtx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, sw, sh)
      drawImageMultiPass(context, cropCanvas, sw, sh, x, y, availableSize, availableSize, scalingAlgorithm)
    }
  } else {
    // "focus" / custom pan & zoom
    const minDim = Math.min(bitmap.width, bitmap.height)
    const effectiveZoom = Math.max(1, zoom)
    const cropSize = Math.max(1, Math.round(minDim / effectiveZoom))
    const maxX = Math.max(0, bitmap.width - cropSize)
    const maxY = Math.max(0, bitmap.height - cropSize)
    const sx = Math.max(0, Math.min(bitmap.width - cropSize, Math.round((panX / 100) * maxX)))
    const sy = Math.max(0, Math.min(bitmap.height - cropSize, Math.round((panY / 100) * maxY)))

    const x = Math.round((size - availableSize) / 2)
    const y = Math.round((size - availableSize) / 2)

    const focusCanvas = document.createElement("canvas")
    focusCanvas.width = cropSize
    focusCanvas.height = cropSize
    const focusCtx = focusCanvas.getContext("2d")
    if (focusCtx) {
      focusCtx.drawImage(bitmap, sx, sy, cropSize, cropSize, 0, 0, cropSize, cropSize)
      drawImageMultiPass(context, focusCanvas, cropSize, cropSize, x, y, availableSize, availableSize, scalingAlgorithm)
    }
  }

  // Restore context after clipped image drawing
  context.restore()

  // Apply micro-sharpening on tab-sized icons
  if (size <= 48 && sharpenLevel !== "off") {
    applyMicroSharpening(context, size, size, sharpenLevel)
  }

  // Stroke contrast border if enabled
  if (contrastBorder) {
    const strokeWidth = Math.max(1, Math.round(size / 32))
    const halfStroke = strokeWidth / 2
    drawShapePath(context, halfStroke)
    context.lineWidth = strokeWidth
    context.strokeStyle = borderColor
    context.stroke()
  }

  return canvasToBlob(canvas, "image/png")
}

async function createIco(pngBlobs: Blob[]) {
  const pngBytes = await Promise.all(pngBlobs.map((blob) => blob.arrayBuffer()))
  const directorySize = 6 + pngBytes.length * 16
  const totalSize = pngBytes.reduce((sum, bytes) => sum + bytes.byteLength, directorySize)
  const icoBytes = new Uint8Array(totalSize)
  const view = new DataView(icoBytes.buffer)

  view.setUint16(0, 0, true)
  view.setUint16(2, 1, true)
  view.setUint16(4, pngBytes.length, true)

  let imageOffset = directorySize

  pngBytes.forEach((bytes, index) => {
    const size = icoSizes[index]
    const entryOffset = 6 + index * 16

    view.setUint8(entryOffset, size >= 256 ? 0 : size)
    view.setUint8(entryOffset + 1, size >= 256 ? 0 : size)
    view.setUint8(entryOffset + 2, 0)
    view.setUint8(entryOffset + 3, 0)
    view.setUint16(entryOffset + 4, 1, true)
    view.setUint16(entryOffset + 6, 32, true)
    view.setUint32(entryOffset + 8, bytes.byteLength, true)
    view.setUint32(entryOffset + 12, imageOffset, true)
    icoBytes.set(new Uint8Array(bytes), imageOffset)
    imageOffset += bytes.byteLength
  })

  return new Blob([icoBytes], { type: "image/x-icon" })
}

function canvasToBlob(canvas: HTMLCanvasElement, type: "image/png") {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob)
        return
      }

      reject(new Error("Browser could not create an image file"))
    }, type)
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

function ZipIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M10 2v20" />
      <path d="M14 2v4" />
      <path d="M14 10v4" />
      <path d="M14 18v4" />
      <rect width="20" height="20" x="2" y="2" rx="2" />
    </svg>
  )
}

function DownloadIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" x2="12" y1="15" y2="3" />
    </svg>
  )
}

function CopyIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
  )
}

function CheckIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function CodeIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  )
}
