"use client"

import { useMemo, useState } from "react"
import { Grid, Inline, Stack } from "@/components/layout/layout-primitives"
import { CopyButton } from "@/components/tools/actions"
import { GeneratorWorkspace } from "@/components/tools/generator"
import { ToolActions, ToolResult, ToolSettings } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { FormField, Input, Textarea } from "@/components/ui/field"
import { Slider } from "@/components/ui/selection-controls"
import { Badge } from "@/components/ui/surface"

const gradientTypes = ["linear", "radial", "conic"] as const
type GradientType = (typeof gradientTypes)[number]

type ColorStop = {
  id: string
  color: string
  position: number
}

const initialStops: ColorStop[] = [
  { id: "stop-1", color: "#2563eb", position: 0 },
  { id: "stop-2", color: "#14b8a6", position: 52 },
  { id: "stop-3", color: "#f97316", position: 100 },
]

const palettes = [
  { label: "Aurora", stops: ["#2563eb", "#14b8a6", "#f97316"] },
  { label: "Ember", stops: ["#7f1d1d", "#dc2626", "#facc15"] },
  { label: "Garden", stops: ["#14532d", "#22c55e", "#d9f99d"] },
  { label: "Ink", stops: ["#111827", "#4f46e5", "#ec4899"] },
]

export function GradientGeneratorTool() {
  const [gradientType, setGradientType] = useState<GradientType>("linear")
  const [angle, setAngle] = useState("135")
  const [stops, setStops] = useState<ColorStop[]>(initialStops)
  const [message, setMessage] = useState("Adjust colors and stops to generate CSS.")

  const cssValue = useMemo(
    () => createGradientCss(gradientType, angle, stops),
    [gradientType, angle, stops],
  )
  const cssBlock = `background: ${cssValue};`

  function updateStop(id: string, changes: Partial<ColorStop>) {
    setStops((currentStops) =>
      currentStops
        .map((stop) => (stop.id === id ? { ...stop, ...changes } : stop))
        .sort((left, right) => left.position - right.position),
    )
    setMessage("Gradient updated.")
  }

  function addStop() {
    if (stops.length >= 6) {
      setMessage("You can use up to 6 color stops.")
      return
    }

    const nextPosition = findOpenPosition(stops)
    const nextStop = {
      id: `stop-${crypto.randomUUID()}`,
      color: "#ffffff",
      position: nextPosition,
    }

    setStops((currentStops) => [...currentStops, nextStop].sort((left, right) => left.position - right.position))
    setMessage("Color stop added.")
  }

  function removeStop(id: string) {
    if (stops.length <= 2) {
      setMessage("A gradient needs at least 2 color stops.")
      return
    }

    setStops((currentStops) => currentStops.filter((stop) => stop.id !== id))
    setMessage("Color stop removed.")
  }

  function loadPalette(colors: string[]) {
    setStops(
      colors.map((color, index) => ({
        id: `stop-${index + 1}-${color}`,
        color,
        position: Math.round((index / (colors.length - 1)) * 100),
      })),
    )
    setMessage("Palette loaded.")
  }

  function randomize() {
    const nextStops = stops.map((stop) => ({
      ...stop,
      color: randomColor(),
    }))

    setAngle(String(Math.floor(Math.random() * 361)))
    setStops(nextStops)
    setMessage("Gradient randomized.")
  }

  const direction = clampNumber(angle, 0, 360, 135)
  const typeLabel = capitalize(gradientType)

  return (
    <GeneratorWorkspace
      settings={(
        <ToolSettings title="Gradient settings">
          <ToolActions role="group" aria-label="Gradient type" gap={2}>
            {gradientTypes.map((type) => (
              <Button
                key={type}
                variant={gradientType === type ? "primary" : "secondary"}
                aria-pressed={gradientType === type}
                onClick={() => {
                  setGradientType(type)
                  setMessage(`${capitalize(type)} gradient selected.`)
                }}
              >
                {capitalize(type)}
              </Button>
            ))}
          </ToolActions>
          <FormField
            id="angle"
            label={<>{gradientType === "linear" ? "Angle" : "Rotation"} <span aria-hidden="true">{direction}?</span></>}
            renderControl={(attributes) => (
              <Slider
                {...attributes}
                min={0}
                max={360}
                value={direction}
                aria-valuetext={`${direction} degrees`}
                onChange={(event) => {
                  setAngle(event.currentTarget.value)
                  setMessage("Direction updated.")
                }}
              />
            )}
          />
          <Stack gap={3}>
            <Inline className="items-center justify-between">
              <h3 className="text-mds-h4">Color stops</h3>
              <Button variant="secondary" onClick={addStop}>Add Stop</Button>
            </Inline>
            {stops.map((stop, index) => (
              <GradientStopEditor
                key={stop.id}
                stop={stop}
                number={index + 1}
                onChange={(changes) => updateStop(stop.id, changes)}
                onRemove={() => removeStop(stop.id)}
                canRemove={stops.length > 2}
              />
            ))}
          </Stack>
          <Stack gap={2}>
            <h3 id="gradient-palettes-title" className="text-mds-h4">Gradient palettes</h3>
            <Grid columns={2} gap={2} role="group" aria-labelledby="gradient-palettes-title">
              {palettes.map((palette) => (
                <Button
                  key={palette.label}
                  variant="secondary"
                  className="overflow-hidden p-0! [&>span]:w-full"
                  onClick={() => loadPalette(palette.stops)}
                >
                  <span
                    aria-hidden="true"
                    className="block h-10 border-b border-mds-input forced-colors:forced-color-adjust-none"
                    style={{ background: createGradientCss("linear", "90", paletteToStops(palette.stops)) }}
                  />
                  <span className="block px-mds-2 py-mds-1">{palette.label}</span>
                </Button>
              ))}
            </Grid>
          </Stack>
          <ToolActions>
            <Button variant="secondary" onClick={randomize}>Randomize</Button>
          </ToolActions>
        </ToolSettings>
      )}
      preview={{
        title: "Gradient Canvas",
        badge: typeLabel,
        framed: false,
        content: (
          <div
            className="min-h-64 w-full rounded-mds-md border border-mds-border forced-colors:forced-color-adjust-none sm:min-h-[360px]"
            role="img"
            aria-label={`${typeLabel} gradient preview`}
            style={{ background: cssValue }}
          />
        ),
      }}
      actions={(
        <ToolActions>
          <CopyButton
            label="Copy CSS"
            variant="primary"
            value={cssBlock}
            announce={false}
            onResult={(copied) => setMessage(copied ? "CSS copied." : "Copy failed. Select the CSS and copy it manually.")}
          />
        </ToolActions>
      )}
      message={message}
      details={(
        <ToolResult title="CSS Output" actions={<Badge>{stops.length} stops</Badge>}>
          <Textarea
            id="gradient-css-output"
            aria-label="Generated CSS background declaration"
            value={cssBlock}
            readOnly
            rows={8}
            spellCheck={false}
            className="font-mds-mono"
          />
        </ToolResult>
      )}
    />
  )
}

function GradientStopEditor({ stop, number, onChange, onRemove, canRemove }: {
  stop: ColorStop
  number: number
  onChange: (changes: Partial<ColorStop>) => void
  onRemove: () => void
  canRemove: boolean
}) {
  return (
    <fieldset className="min-w-0 rounded-mds-md border border-mds-border p-mds-3">
      <legend className="px-mds-1 text-mds-label">Stop {number}</legend>
      <Stack gap={2}>
        <div className="grid min-w-0 gap-mds-3 sm:grid-cols-[auto_minmax(0,1fr)]">
          <FormField
            id={`${stop.id}-color`}
            label="Color"
            renderControl={(attributes) => (
              <Inline gap={2} className="items-center">
                <Input
                  {...attributes}
                  type="color"
                  aria-label={`Color stop ${number} color`}
                  value={stop.color}
                  onChange={(event) => onChange({ color: event.currentTarget.value })}
                  className="w-12! shrink-0 cursor-pointer px-mds-1! py-mds-1!"
                />
                <span aria-hidden="true" className="font-mds-mono text-mds-caption">{stop.color}</span>
              </Inline>
            )}
          />
          <FormField
            id={`${stop.id}-position`}
            label={<>Position <span aria-hidden="true">{stop.position}%</span></>}
            renderControl={(attributes) => (
              <Slider
                {...attributes}
                min={0}
                max={100}
                value={stop.position}
                aria-label={`Color stop ${number} position`}
                aria-valuetext={`${stop.position}%`}
                onChange={(event) => onChange({ position: Number(event.currentTarget.value) })}
              />
            )}
          />
        </div>
        <ToolActions>
          <Button variant="secondary" onClick={onRemove} disabled={!canRemove}>Remove {number}</Button>
        </ToolActions>
      </Stack>
    </fieldset>
  )
}

function createGradientCss(type: GradientType, angle: string, stops: ColorStop[]) {
  const stopText = [...stops]
    .sort((left, right) => left.position - right.position)
    .map((stop) => `${stop.color} ${stop.position}%`)
    .join(", ")
  const safeAngle = clampNumber(angle, 0, 360, 135)

  if (type === "radial") {
    return `radial-gradient(circle at center, ${stopText})`
  }

  if (type === "conic") {
    return `conic-gradient(from ${safeAngle}deg, ${stopText})`
  }

  return `linear-gradient(${safeAngle}deg, ${stopText})`
}

function paletteToStops(colors: string[]): ColorStop[] {
  return colors.map((color, index) => ({
    id: color,
    color,
    position: Math.round((index / (colors.length - 1)) * 100),
  }))
}

function findOpenPosition(stops: ColorStop[]) {
  const sortedStops = [...stops].sort((left, right) => left.position - right.position)
  let bestPosition = 50
  let bestGap = 0

  for (let index = 0; index < sortedStops.length - 1; index += 1) {
    const gap = sortedStops[index + 1].position - sortedStops[index].position

    if (gap > bestGap) {
      bestGap = gap
      bestPosition = Math.round(sortedStops[index].position + gap / 2)
    }
  }

  return bestPosition
}

function randomColor() {
  return `#${Math.floor(Math.random() * 0xffffff)
    .toString(16)
    .padStart(6, "0")}`
}

function clampNumber(value: string, min: number, max: number, fallback: number) {
  const numberValue = Number(value)

  if (!Number.isFinite(numberValue)) {
    return fallback
  }

  return Math.min(Math.max(numberValue, min), max)
}

function capitalize(value: string) {
  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`
}
