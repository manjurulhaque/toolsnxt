"use client"

import { useMemo, useState } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { CopyButton } from "@/components/tools/actions"
import { ToolActions, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { FormField, Input } from "@/components/ui/field"
import { Badge } from "@/components/ui/surface"
import { getContrastRatio, parseHexColor, rgbToHex, type Color } from "@/lib/colors"

const sampleColor = "#2563eb"
const swatches = ["#2563eb", "#14b8a6", "#f97316", "#c026d3", "#111827", "#facc15"]

export function ColorConverterTool() {
  const [hexInput, setHexInput] = useState(sampleColor)
  const [message, setMessage] = useState("Pick or paste a color to convert it.")
  const [copyFeedback, setCopyFeedback] = useState<{ hex: string; message: string } | null>(null)

  const result = useMemo(() => parseHexColor(hexInput), [hexInput])
  const color = result.color
  const formats = useMemo(() => (color ? getColorFormats(color) : null), [color])

  function updateHex(value: string, status: string) {
    setHexInput(value)
    setMessage(status)
    setCopyFeedback(null)
  }

  function updateFromRgb(channel: keyof Color, value: string) {
    if (!color) {
      return
    }

    updateHex(rgbToHex({ ...color, [channel]: clampNumber(value, 0, 255, color[channel]) }), "RGB updated.")
  }

  function updateFromHsl(channel: "h" | "s" | "l", value: string) {
    if (!formats) {
      return
    }

    const nextHsl = {
      ...formats.hslValues,
      [channel]: clampNumber(value, 0, channel === "h" ? 360 : 100, formats.hslValues[channel]),
    }
    updateHex(rgbToHex(hslToRgb(nextHsl.h, nextHsl.s, nextHsl.l)), "HSL updated.")
  }

  function loadSample() {
    updateHex(sampleColor, "Sample color loaded.")
  }

  function randomize() {
    updateHex(randomColor(), "Random color loaded.")
  }

  return (
    <ToolWorkspace settings={(
      <ToolSettings title="Color input">
        <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-end gap-mds-3">
          <FormField id="color-picker" label="Picker" renderControl={(attributes) => (
            <Input {...attributes} type="color" aria-label="Choose a color" value={formats?.hex ?? sampleColor}
              className="w-16! cursor-pointer p-mds-1!" onChange={(event) => updateHex(event.target.value, "Color picked.")} />
          )} />
          <FormField id="hex-input" label="HEX" error={result.error ?? undefined} renderControl={(attributes) => (
            <Input {...attributes} className="font-mds-mono" value={hexInput} placeholder={sampleColor} spellCheck={false}
              onChange={(event) => updateHex(event.target.value, "HEX updated.")} />
          )} />
        </div>
        <fieldset className="min-w-0">
          <legend className="mb-mds-2 text-mds-label">RGB channels</legend>
          <div className="grid grid-cols-3 gap-mds-2">
            {(["r", "g", "b"] as const).map((channel) => (
              <FormField key={channel} id={"rgb-" + channel} label={channel.toUpperCase()} renderControl={(attributes) => (
                <Input {...attributes} type="number" min={0} max={255} value={color?.[channel] ?? 0} disabled={!color}
                  onChange={(event) => updateFromRgb(channel, event.target.value)} />
              )} />
            ))}
          </div>
        </fieldset>
        <fieldset className="min-w-0">
          <legend className="mb-mds-2 text-mds-label">HSL channels</legend>
          <div className="grid grid-cols-3 gap-mds-2">
            {(["h", "s", "l"] as const).map((channel) => (
              <FormField key={channel} id={"hsl-" + channel} label={channel.toUpperCase()} renderControl={(attributes) => (
                <Input {...attributes} type="number" min={0} max={channel === "h" ? 360 : 100}
                  value={formats?.hslValues[channel] ?? 0} disabled={!formats}
                  onChange={(event) => updateFromHsl(channel, event.target.value)} />
              )} />
            ))}
          </div>
        </fieldset>
        <fieldset className="min-w-0">
          <legend className="mb-mds-2 text-mds-label">Preset color swatches</legend>
          <div className="grid grid-cols-3 gap-mds-2 sm:grid-cols-6">
            {swatches.map((swatch) => (
              <button key={swatch} type="button" aria-label={"Use " + swatch}
                aria-pressed={formats?.hex.toLowerCase() === swatch}
                onClick={() => updateHex(swatch, swatch.toUpperCase() + " selected.")}
                className="h-12 rounded-mds-md border border-mds-border aria-pressed:ring-2 aria-pressed:ring-mds-focus-ring aria-pressed:ring-offset-2"
                style={{ backgroundColor: swatch }} />
            ))}
          </div>
        </fieldset>
        <ToolActions gap={2}>
          <Button variant="secondary" onClick={loadSample}>Load Sample</Button>
          <Button onClick={randomize}>Randomize</Button>
        </ToolActions>
        <p role="status" className={result.error ? "sr-only" : "text-mds-body-sm text-mds-muted-foreground"}>
          {result.error ?? message}
        </p>
      </ToolSettings>
    )}>
      <Stack gap={4}>
        <ToolResult title="Color Swatch" actions={<Badge>{formats?.contrastLabel ?? "No color"}</Badge>}>
          <div className="flex min-h-48 flex-col justify-end rounded-mds-lg border border-mds-border bg-mds-background p-mds-4"
            style={formats ? { backgroundColor: formats.hex, color: formats.textColor } : undefined}>
            <p className="font-mds-mono text-mds-h3">{formats?.hex ?? "No color"}</p>
            <p className="text-mds-body-sm">{formats?.rgb ?? "Adjust the HEX value."}</p>
          </div>
        </ToolResult>
        <ToolResult title="Copy Values">
          {formats ? (
            <dl className="grid min-w-0 gap-mds-2">
              {[
                ["HEX", formats.hex],
                ["RGB", formats.rgb],
                ["RGBA", formats.rgba],
                ["HSL", formats.hsl],
                ["HSLA", formats.hsla],
                ["CSS Variable", "--color-brand: " + formats.hex + ";"],
              ].map(([label, value]) => (
                <div key={label} className="grid gap-mds-2 rounded-mds-md border border-mds-border bg-mds-background p-mds-3">
                  <dt className="text-mds-label">{label}</dt>
                  <dd className="flex min-w-0 flex-wrap items-center justify-between gap-mds-2">
                    <code className="wrap-anywhere font-mds-mono text-mds-body-sm">{value}</code>
                    <CopyButton label={"Copy " + label} value={value} size="small" announce={false}
                      onResult={(copied) => setCopyFeedback({
                        hex: formats.hex,
                        message: copied ? label + " copied." : "Copy failed. Select a value and copy it manually.",
                      })} />
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="rounded-mds-md border border-dashed border-mds-input bg-mds-background p-mds-4 text-mds-body-sm text-mds-muted-foreground">
              Enter a valid HEX color to see converted values.
            </p>
          )}
          <p role="status" className="mt-mds-2 text-mds-body-sm text-mds-muted-foreground">
            {copyFeedback?.hex === formats?.hex ? copyFeedback?.message : ""}
          </p>
        </ToolResult>
      </Stack>
    </ToolWorkspace>
  )
}

function getColorFormats(color: Color) {
  const hex = rgbToHex(color)
  const hslValues = rgbToHsl(color.r, color.g, color.b)
  const useDarkText = getContrastRatio(color, { r: 0, g: 0, b: 0 }) >= getContrastRatio(color, { r: 255, g: 255, b: 255 })

  return {
    hex,
    rgb: `rgb(${color.r}, ${color.g}, ${color.b})`,
    rgba: `rgba(${color.r}, ${color.g}, ${color.b}, 1)`,
    hsl: `hsl(${hslValues.h}, ${hslValues.s}%, ${hslValues.l}%)`,
    hsla: `hsla(${hslValues.h}, ${hslValues.s}%, ${hslValues.l}%, 1)`,
    hslValues,
    textColor: useDarkText ? "#000000" : "#ffffff",
    contrastLabel: useDarkText ? "Dark text" : "Light text",
  }
}

function rgbToHsl(r: number, g: number, b: number) {
  const red = r / 255
  const green = g / 255
  const blue = b / 255
  const max = Math.max(red, green, blue)
  const min = Math.min(red, green, blue)
  const lightness = (max + min) / 2

  if (max === min) {
    return { h: 0, s: 0, l: Math.round(lightness * 100) }
  }

  const delta = max - min
  const saturation = lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min)
  let hue = 0

  if (max === red) {
    hue = (green - blue) / delta + (green < blue ? 6 : 0)
  } else if (max === green) {
    hue = (blue - red) / delta + 2
  } else {
    hue = (red - green) / delta + 4
  }

  return {
    h: Math.round(hue * 60),
    s: Math.round(saturation * 100),
    l: Math.round(lightness * 100),
  }
}

function hslToRgb(h: number, s: number, l: number): Color {
  const saturation = s / 100
  const lightness = l / 100
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation
  const huePrime = h / 60
  const second = chroma * (1 - Math.abs((huePrime % 2) - 1))
  const match = lightness - chroma / 2
  let red = 0
  let green = 0
  let blue = 0

  if (huePrime >= 0 && huePrime < 1) {
    red = chroma
    green = second
  } else if (huePrime < 2) {
    red = second
    green = chroma
  } else if (huePrime < 3) {
    green = chroma
    blue = second
  } else if (huePrime < 4) {
    green = second
    blue = chroma
  } else if (huePrime < 5) {
    red = second
    blue = chroma
  } else {
    red = chroma
    blue = second
  }

  return {
    r: Math.round((red + match) * 255),
    g: Math.round((green + match) * 255),
    b: Math.round((blue + match) * 255),
  }
}

function clampNumber(value: string, min: number, max: number, fallback: number) {
  const numberValue = Number(value)

  if (!Number.isFinite(numberValue)) {
    return fallback
  }

  return Math.min(Math.max(numberValue, min), max)
}

function randomColor() {
  return `#${Math.floor(Math.random() * 0xffffff)
    .toString(16)
    .padStart(6, "0")}`
}
