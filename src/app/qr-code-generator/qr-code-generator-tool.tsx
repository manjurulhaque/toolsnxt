"use client"

import { NumberField } from "@/components/form-controls"
import { useMemo, useState } from "react"
import { encode as encodeQr } from "uqr"
import { PanelHeader, ToolIntro, InfoBox, ToolPanel } from "@/components/tool-page"
import { copyToClipboard, downloadTextFile } from "@/lib/browser-actions"
import { SITE_NAME, SITE_URL } from "@/lib/site"

type QrPreset = "url" | "text" | "email" | "phone" | "wifi"

const presets: Array<{ key: QrPreset; label: string; value: string }> = [
  { key: "url", label: "URL", value: SITE_URL },
  { key: "text", label: "Text", value: `Hello from ${SITE_NAME}` },
  { key: "email", label: "Email", value: "mailto:hello@example.com?subject=Hello" },
  { key: "phone", label: "Phone", value: "tel:+15551234567" },
  { key: "wifi", label: "Wi-Fi", value: "WIFI:T:WPA;S:NetworkName;P:password123;;" },
]

const encoder = new TextEncoder()

export function QrCodeGeneratorTool() {
  const [content, setContent] = useState(SITE_URL)
  const [foreground, setForeground] = useState("#212529")
  const [background, setBackground] = useState("#ffffff")
  const [quietZone, setQuietZone] = useState("4")
  const [moduleSize, setModuleSize] = useState("10")
  const [message, setMessage] = useState("Enter content to generate a scannable QR code.")

  const qrResult = useMemo(() => {
    try {
      const qr = createQrCode(content)
      return { qr, error: "" }
    } catch (error) {
      return {
        qr: null,
        error: error instanceof Error ? error.message : "Could not create QR code.",
      }
    }
  }, [content])

  const safeQuietZone = clampInteger(quietZone, 0, 10, 4)
  const safeModuleSize = clampInteger(moduleSize, 4, 24, 10)
  const svgMarkup = qrResult.qr
    ? renderQrSvg(qrResult.qr, foreground, background, safeQuietZone, safeModuleSize)
    : ""

  async function copySvg() {
    if (!svgMarkup) {
      setMessage(qrResult.error || "Add content before copying.")
      return
    }

    try {
      await copyToClipboard(svgMarkup)
      setMessage("SVG markup copied.")
    } catch {
      setMessage("Copy failed. Select the SVG markup and copy it manually.")
    }
  }

  function downloadSvg() {
    if (!svgMarkup) {
      setMessage(qrResult.error || "Add content before downloading.")
      return
    }

    downloadTextFile(svgMarkup, "qr-code.svg", "image/svg+xml;charset=utf-8")
    setMessage("QR SVG downloaded.")
  }

  function loadPreset(value: string) {
    setContent(value)
    setMessage("Preset loaded.")
  }

  return (
    <main className="bg-[var(--page-cream)] text-[var(--ink-900)]">
      <section className="mx-auto grid max-w-6xl gap-6 px-5 py-8 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:py-12">
        <ToolPanel>
          <ToolIntro eyebrow="Utility tool" title="QR Code Generator">
            Create a free, scannable QR code for links, text, email, phone numbers, or Wi-Fi credentials.
            QR codes make it easy to share information in business, education, retail, marketing, events, and everyday use without manual typing. This online QR code generator creates a static SVG locally in your browser, so you can preview, copy, or download it before sharing.
          </ToolIntro>

          <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {presets.map((preset) => (
              <button
                key={preset.key}
                type="button"
                onClick={() => loadPreset(preset.value)}
                className="rounded-full border border-[var(--ink-900)]/10 bg-[var(--page-cream)] px-3 py-2 text-xs font-semibold text-[var(--ink-800)] transition hover:bg-white"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <label htmlFor="qr-content" className="mt-6 block text-sm font-medium">
            Content
          </label>
          <textarea
            id="qr-content"
            value={content}
            onChange={(event) => {
              setContent(event.target.value)
              setMessage("Content updated.")
            }}
            rows={7}
            className="mt-2 w-full resize-y rounded-[1.2rem] border border-[var(--ink-900)]/10 bg-[var(--page-cream)] px-4 py-3 text-sm leading-7 outline-none transition focus:border-[var(--accent-rust)]"
            placeholder={SITE_URL}
          />

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <ColorField id="foreground" label="Foreground" value={foreground} onChange={setForeground} />
            <ColorField id="background" label="Background" value={background} onChange={setBackground} />
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <NumberField id="quiet-zone" label="Quiet zone" value={quietZone} onChange={setQuietZone} />
            <NumberField id="module-size" label="Module size" value={moduleSize} onChange={setModuleSize} />
          </div>

          <div role="status" aria-live="polite">
            <InfoBox className="mt-6">
              {qrResult.error || message}
            </InfoBox>
          </div>
        </ToolPanel>

        <div className="space-y-6">
          <ToolPanel>
            <PanelHeader eyebrow="Output" title="QR Preview" badge={qrResult.qr ? `v${qrResult.qr.version} / ${qrResult.qr.size}x${qrResult.qr.size}` : "No code"} />

            <div className="mt-6 flex min-h-[320px] items-center justify-center rounded-[1.5rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)] p-6">
              {svgMarkup ? (
                <div
                  className="max-w-full overflow-auto rounded-[1rem] bg-white p-4"
                  dangerouslySetInnerHTML={{ __html: svgMarkup }}
                />
              ) : (
                <p className="text-center text-sm text-[var(--ink-700)]">
                  Add shorter content to generate a QR code.
                </p>
              )}
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={copySvg}
                className="rounded-full border border-[var(--ink-900)]/10 bg-white px-5 py-3 text-sm font-semibold text-[var(--ink-800)] transition hover:border-[var(--ink-900)]/25"
              >
                Copy SVG
              </button>
              <button
                type="button"
                onClick={downloadSvg}
                className="rounded-full bg-[var(--ink-900)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--ink-800)]"
              >
                Download SVG
              </button>
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Markup" title="SVG Source" />

            <textarea
              value={svgMarkup}
              readOnly
              rows={9}
              className="mt-6 w-full resize-y rounded-[1.2rem] border border-[var(--ink-900)]/10 bg-[var(--page-cream)] px-4 py-3 font-mono text-xs leading-6 outline-none"
              aria-label="QR code SVG markup"
              placeholder="SVG markup will appear here..."
            />
          </ToolPanel>
        </div>
      </section>

      
    </main>
  )
}

function ColorField({
  id,
  label,
  value,
  onChange,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <label htmlFor={id} className="block">
      <span className="text-sm font-medium">{label}</span>
      <div className="mt-2 flex overflow-hidden rounded-[1.2rem] border border-[var(--ink-900)]/10 bg-[var(--page-cream)] transition focus-within:border-[var(--accent-rust)]">
        <input
          id={id}
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-12 w-14 border-0 bg-transparent p-2"
        />
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="min-w-0 flex-1 bg-transparent px-3 py-3 font-mono text-sm outline-none"
        />
      </div>
    </label>
  )
}

export function createQrCode(content: string) {
  const bytes = encoder.encode(content)
  if (bytes.length === 0) {
    throw new Error("Add content before generating.")
  }

  if (bytes.length > 232) {
    throw new Error("Content is too long for this generator. Try 232 UTF-8 bytes or fewer.")
  }

  const { data, version, size } = encodeQr(Array.from(bytes), { ecc: "L", border: 0 })
  return { modules: data, version, size }
}

export function renderQrSvg(qr: { modules: boolean[][]; size: number }, foreground: string, background: string, quietZone: number, moduleSize: number) {
  const totalModules = qr.size + quietZone * 2
  const pixelSize = totalModules * moduleSize
  const rects = qr.modules
    .flatMap((row, y) =>
      row.map((dark, x) =>
        dark
          ? `<rect x="${(x + quietZone) * moduleSize}" y="${(y + quietZone) * moduleSize}" width="${moduleSize}" height="${moduleSize}" />`
          : "",
      ),
    )
    .filter(Boolean)
    .join("")

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pixelSize}" height="${pixelSize}" viewBox="0 0 ${pixelSize} ${pixelSize}" role="img" aria-label="QR code"><rect width="100%" height="100%" fill="${escapeAttribute(background)}" /><g fill="${escapeAttribute(foreground)}">${rects}</g></svg>`
}

function escapeAttribute(value: string) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")
}

function clampInteger(value: string, min: number, max: number, fallback: number) {
  const numericValue = Number(value)

  if (!Number.isFinite(numericValue)) {
    return fallback
  }

  return Math.min(Math.max(Math.floor(numericValue), min), max)
}
