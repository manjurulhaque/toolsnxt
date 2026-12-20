"use client"

import { useMemo, useState } from "react"
import { Grid } from "@/components/layout/layout-primitives"
import { CopyButton, DownloadButton } from "@/components/tools/actions"
import { GeneratorWorkspace } from "@/components/tools/generator"
import { ToolNumberField } from "@/components/tools/number-field"
import { TextEditor } from "@/components/tools/text-processing"
import { ToolActions, ToolResult, ToolSettings } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { FormField, Input } from "@/components/ui/field"
import { Checkbox } from "@/components/ui/selection-controls"
import { Badge } from "@/components/ui/surface"
import { SITE_URL } from "@/lib/site"

const presets = [
  { label: "Product", value: "M-2026-001" },
  { label: "URL", value: `${SITE_URL}/order/12345` },
  { label: "Asset", value: "ASSET-LAPTOP-0482" },
  { label: "Ticket", value: "TICKET-9F7A-2026" },
]

const code128Patterns = [
  "212222",
  "222122",
  "222221",
  "121223",
  "121322",
  "131222",
  "122213",
  "122312",
  "132212",
  "221213",
  "221312",
  "231212",
  "112232",
  "122132",
  "122231",
  "113222",
  "123122",
  "123221",
  "223211",
  "221132",
  "221231",
  "213212",
  "223112",
  "312131",
  "311222",
  "321122",
  "321221",
  "312212",
  "322112",
  "322211",
  "212123",
  "212321",
  "232121",
  "111323",
  "131123",
  "131321",
  "112313",
  "132113",
  "132311",
  "211313",
  "231113",
  "231311",
  "112133",
  "112331",
  "132131",
  "113123",
  "113321",
  "133121",
  "313121",
  "211331",
  "231131",
  "213113",
  "213311",
  "213131",
  "311123",
  "311321",
  "331121",
  "312113",
  "312311",
  "332111",
  "314111",
  "221411",
  "431111",
  "111224",
  "111422",
  "121124",
  "121421",
  "141122",
  "141221",
  "112214",
  "112412",
  "122114",
  "122411",
  "142112",
  "142211",
  "241211",
  "221114",
  "413111",
  "241112",
  "134111",
  "111242",
  "121142",
  "121241",
  "114212",
  "124112",
  "124211",
  "411212",
  "421112",
  "421211",
  "212141",
  "214121",
  "412121",
  "111143",
  "111341",
  "131141",
  "114113",
  "114311",
  "411113",
  "411311",
  "113141",
  "114131",
  "311141",
  "411131",
  "211412",
  "211214",
  "211232",
  "2331112",
]

export function BarcodeTool() {
  const [value, setValue] = useState("M-2026-001")
  const [foreground, setForeground] = useState("#212529")
  const [background, setBackground] = useState("#ffffff")
  const [moduleWidth, setModuleWidth] = useState("2")
  const [barHeight, setBarHeight] = useState("120")
  const [quietZone, setQuietZone] = useState("16")
  const [showLabel, setShowLabel] = useState(true)
  const [message, setMessage] = useState("Enter text to generate a Code 128 barcode.")

  const barcodeResult = useMemo(() => {
    try {
      const bars = createCode128Bars(value)
      return { bars, error: "" }
    } catch (error) {
      return {
        bars: [],
        error: error instanceof Error ? error.message : "Could not create barcode.",
      }
    }
  }, [value])

  const safeModuleWidth = clampNumber(moduleWidth, 1, 6, 2)
  const safeBarHeight = clampNumber(barHeight, 60, 240, 120)
  const safeQuietZone = clampNumber(quietZone, 8, 48, 16)
  const svgMarkup = barcodeResult.error
    ? ""
    : renderBarcodeSvg({
        bars: barcodeResult.bars,
        value,
        foreground,
        background,
        moduleWidth: safeModuleWidth,
        barHeight: safeBarHeight,
        quietZone: safeQuietZone,
        showLabel,
      })

  const download = useMemo(() => svgMarkup ? {
    blob: new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" }),
    name: "barcode.svg",
  } : null, [svgMarkup])

  function loadPreset(nextValue: string) {
    setValue(nextValue)
    setMessage("Preset loaded.")
  }

  return (
    <GeneratorWorkspace
      settings={(
        <ToolSettings title="Barcode settings">
          <ToolActions role="group" aria-label="Barcode presets" gap={2}>
            {presets.map((preset) => (
              <Button key={preset.label} variant="secondary" onClick={() => loadPreset(preset.value)}>
                {preset.label}
              </Button>
            ))}
          </ToolActions>
          <FormField
            id="barcode-value"
            label="Barcode value"
            error={barcodeResult.error || undefined}
            renderControl={(attributes) => (
              <Input
                {...attributes}
                value={value}
                onChange={(event) => {
                  setValue(event.currentTarget.value)
                  setMessage("Barcode value updated.")
                }}
                placeholder="M-2026-001"
              />
            )}
          />
          <Grid gap={3} tabletColumns={2}>
            <ColorField id="foreground" label="Foreground" value={foreground} onChange={setForeground} />
            <ColorField id="background" label="Background" value={background} onChange={setBackground} />
          </Grid>
          <Grid gap={3} tabletColumns={3}>
            <ToolNumberField min={1} step={1} id="module-width" label="Bar width" value={moduleWidth} onChange={setModuleWidth} />
            <ToolNumberField min={1} step={1} id="bar-height" label="Bar height" value={barHeight} onChange={setBarHeight} />
            <ToolNumberField min={1} step={1} id="quiet-zone" label="Quiet zone" value={quietZone} onChange={setQuietZone} />
          </Grid>
          <Checkbox
            label="Show readable label"
            checked={showLabel}
            onChange={(event) => setShowLabel(event.currentTarget.checked)}
          />
        </ToolSettings>
      )}
      preview={{
        title: "Barcode Preview",
        badge: "Code 128",
        emptyTitle: "Enter printable ASCII text to generate a barcode.",
        content: svgMarkup ? (
          <div
            className="max-w-full min-w-0 rounded-mds-md bg-white p-mds-3 [&>svg]:block [&>svg]:h-auto [&>svg]:max-w-full [&>svg]:[shape-rendering:crispEdges]"
            dangerouslySetInnerHTML={{ __html: svgMarkup }}
          />
        ) : null,
      }}
      actions={(
        <ToolActions gap={2}>
          <CopyButton
            label="Copy SVG"
            value={svgMarkup}
            announce={false}
            onEmpty={() => setMessage(barcodeResult.error || "Add content before copying.")}
            onResult={(copied) => setMessage(copied ? "Barcode SVG copied." : "Copy failed. Select the SVG markup and copy it manually.")}
          />
          <DownloadButton
            label="Download SVG"
            variant="primary"
            file={download}
            announce={false}
            onEmpty={() => setMessage(barcodeResult.error || "Add content before downloading.")}
            onResult={(started) => setMessage(started ? "Barcode SVG download started." : "Could not start the SVG download.")}
          />
        </ToolActions>
      )}
      message={barcodeResult.error || message}
      details={(
        <ToolResult title="SVG Source" actions={<Badge>{svgMarkup.length} chars</Badge>}>
          <TextEditor
            id="barcode-svg-output"
            label="Barcode SVG markup"
            value={svgMarkup}
            rows={8}
            mono
            placeholder="SVG markup will appear here..."
          />
        </ToolResult>
      )}
    />
  )
}

function ColorField({ id, label, value, onChange }: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <FormField id={id} label={label} renderControl={(attributes) => (
      <div className="flex min-w-0 flex-wrap items-center gap-mds-2">
        <Input
          {...attributes}
          type="color"
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
          className="w-12! shrink-0 cursor-pointer px-mds-1! py-mds-1!"
        />
        <span aria-hidden="true" className="font-mds-mono text-mds-body-sm text-mds-muted-foreground">{value}</span>
      </div>
    )} />
  )
}

function createCode128Bars(value: string) {
  if (!value.trim()) {
    throw new Error("Enter a barcode value.")
  }

  const codes = Array.from(value).map((character) => {
    const charCode = character.charCodeAt(0)

    if (charCode < 32 || charCode > 126) {
      throw new Error("Code 128-B supports printable ASCII characters only.")
    }

    return charCode - 32
  })

  const startCodeB = 104
  const checksum =
    (startCodeB + codes.reduce((sum, code, index) => sum + code * (index + 1), 0)) % 103
  const fullCodes = [startCodeB, ...codes, checksum, 106]

  return fullCodes.flatMap((code) => {
    const pattern = code128Patterns[code]

    if (!pattern) {
      throw new Error("Barcode pattern is unavailable.")
    }

    return Array.from(pattern, Number)
  })
}

function renderBarcodeSvg({
  bars,
  value,
  foreground,
  background,
  moduleWidth,
  barHeight,
  quietZone,
  showLabel,
}: {
  bars: number[]
  value: string
  foreground: string
  background: string
  moduleWidth: number
  barHeight: number
  quietZone: number
  showLabel: boolean
}) {
  const labelHeight = showLabel ? 34 : 0
  const barcodeWidth = bars.reduce((sum, width) => sum + width, 0) * moduleWidth
  const width = barcodeWidth + quietZone * 2
  const height = barHeight + labelHeight + quietZone * 2
  let x = quietZone

  const rects = bars
    .map((barWidth, index) => {
      const rectWidth = barWidth * moduleWidth
      const rect =
        index % 2 === 0
          ? `<rect x="${x}" y="${quietZone}" width="${rectWidth}" height="${barHeight}" fill="${escapeAttribute(
              foreground,
            )}"/>`
          : ""
      x += rectWidth
      return rect
    })
    .join("")

  const label = showLabel
    ? `<text x="${width / 2}" y="${height - quietZone}" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="${escapeAttribute(
        foreground,
      )}">${escapeText(value)}</text>`
    : ""

  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Barcode for ${escapeAttribute(
    value,
  )}" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><rect width="100%" height="100%" fill="${escapeAttribute(
    background,
  )}"/>${rects}${label}</svg>`
}

function clampNumber(value: string, min: number, max: number, fallback: number) {
  const numberValue = Number(value)

  if (!Number.isFinite(numberValue)) {
    return fallback
  }

  return Math.min(Math.max(numberValue, min), max)
}

function escapeText(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}

function escapeAttribute(value: string) {
  return escapeText(value).replace(/"/g, "&quot;")
}
