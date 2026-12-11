"use client"

import { useMemo, useState } from "react"
import { encode as encodeQr } from "uqr"
import { Grid, Stack } from "@/components/layout/layout-primitives"
import { SiteBreadcrumbs } from "@/components/site-breadcrumbs"
import { CopyButton, DownloadButton } from "@/components/tools/actions"
import { GeneratorWorkspace } from "@/components/tools/generator"
import { ToolNumberField } from "@/components/tools/number-field"
import { ToolActions, ToolHeader, ToolResult, ToolSettings } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { FormField, FormLabel, Input, Textarea } from "@/components/ui/field"
import { Badge } from "@/components/ui/surface"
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

  const download = useMemo(() => svgMarkup ? {
    blob: new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" }),
    name: "qr-code.svg",
  } : null, [svgMarkup])

  function loadPreset(value: string) {
    setContent(value)
    setMessage("Preset loaded.")
  }

  return (
    <GeneratorWorkspace
      header={
        <Stack gap={2}>
          <SiteBreadcrumbs section="Utility tool" title="QR Code Generator" />
          <ToolHeader
            title="QR Code Generator"
            description="Create a free, scannable QR code for links, text, email, phone numbers, or Wi-Fi credentials. QR codes make it easy to share information in business, education, retail, marketing, events, and everyday use without manual typing. This online QR code generator creates a static SVG locally in your browser, so you can preview, copy, or download it before sharing."
            actions={<Badge tone="success">100% In-Browser</Badge>}
          />
        </Stack>
      }
      settings={
        <ToolSettings title="QR settings">
          <ToolActions role="group" aria-label="Content presets" gap={2}>
            {presets.map((preset) => (
              <Button key={preset.key} variant="secondary" onClick={() => loadPreset(preset.value)}>
                {preset.label}
              </Button>
            ))}
          </ToolActions>
          <FormField id="qr-content" label="Content" renderControl={(attributes) => (
            <Textarea
              {...attributes}
              value={content}
              onChange={(event) => {
                setContent(event.currentTarget.value)
                setMessage("Content updated.")
              }}
              rows={7}
              placeholder={SITE_URL}
            />
          )} />
          <Grid gap={3} tabletColumns={2}>
            <ColorField id="foreground" label="Foreground" value={foreground} onChange={setForeground} />
            <ColorField id="background" label="Background" value={background} onChange={setBackground} />
            <ToolNumberField id="quiet-zone" label="Quiet zone" value={quietZone} onChange={setQuietZone} />
            <ToolNumberField id="module-size" label="Module size" value={moduleSize} onChange={setModuleSize} />
          </Grid>
        </ToolSettings>
      }
      preview={{
        title: "QR Preview",
        badge: qrResult.qr ? `v${qrResult.qr.version} / ${qrResult.qr.size}x${qrResult.qr.size}` : "No code",
        emptyTitle: "Add shorter content to generate a QR code.",
        content: svgMarkup ? (
          <div
            className="max-w-full min-w-0 rounded-mds-md bg-white p-mds-3 [&>svg]:block [&>svg]:h-auto [&>svg]:max-w-full [&>svg]:[shape-rendering:crispEdges]"
            dangerouslySetInnerHTML={{ __html: svgMarkup }}
          />
        ) : null,
      }}
      message={qrResult.error || message}
      actions={
        <ToolActions gap={2}>
          <CopyButton
            label="Copy SVG"
            value={svgMarkup}
            announce={false}
            onEmpty={() => setMessage("Add content before copying.")}
            onResult={(copied) => setMessage(copied ? "SVG markup copied." : "Copy failed. Select the SVG markup and copy it manually.")}
          />
          <DownloadButton
            label="Download SVG"
            variant="primary"
            file={download}
            announce={false}
            onEmpty={() => setMessage("Add content before downloading.")}
            onResult={(started) => setMessage(started ? "QR SVG download started." : "Could not start the SVG download.")}
          />
        </ToolActions>
      }
      details={
        <ToolResult title="SVG Source">
          <Textarea
            value={svgMarkup}
            readOnly
            rows={9}
            className="font-mds-mono"
            aria-label="QR code SVG markup"
            placeholder="SVG markup will appear here..."
          />
        </ToolResult>
      }
    />
  )
}

function ColorField({ id, label, value, onChange }: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
}) {
  const textId = `${id}-value`
  return (
    <Stack gap={2}>
      <FormLabel htmlFor={id}>{label}</FormLabel>
      <FormLabel htmlFor={textId} className="sr-only">{label} color value</FormLabel>
      <div className="flex min-w-0 items-center gap-mds-2">
        <Input
          id={id}
          type="color"
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
          className="w-12! shrink-0 px-mds-1! py-mds-1!"
        />
        <Input
          id={textId}
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
          className="min-w-0 flex-1 font-mds-mono"
        />
      </div>
    </Stack>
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
