"use client"

import { useMemo, useState } from "react"
import { Grid, Stack } from "@/components/layout/layout-primitives"
import { SiteBreadcrumbs } from "@/components/site-breadcrumbs"
import { CalculatorNumberField, CalculatorWorkspace } from "@/components/tools/calculator"
import { ToolActions, ToolHeader, ToolSettings } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/surface"

type Mode = "of" | "change" | "ratio" | "adjust"
type AdjustDirection = "increase" | "decrease"

const modeLabels: Record<Mode, string> = {
  of: "Percent Of",
  change: "Percent Change",
  ratio: "What Percent",
  adjust: "Increase / Decrease",
}

export function PercentageTool() {
  const [mode, setMode] = useState<Mode>("of")
  const [percent, setPercent] = useState("15")
  const [value, setValue] = useState("200")
  const [startValue, setStartValue] = useState("80")
  const [endValue, setEndValue] = useState("100")
  const [partValue, setPartValue] = useState("25")
  const [wholeValue, setWholeValue] = useState("200")
  const [adjustBase, setAdjustBase] = useState("120")
  const [adjustPercent, setAdjustPercent] = useState("10")
  const [adjustDirection, setAdjustDirection] = useState<AdjustDirection>("increase")

  const result = useMemo(
    () =>
      calculatePercentage({
        adjustBase,
        adjustDirection,
        adjustPercent,
        endValue,
        mode,
        partValue,
        percent,
        startValue,
        value,
        wholeValue,
      }),
    [
      adjustBase,
      adjustDirection,
      adjustPercent,
      endValue,
      mode,
      partValue,
      percent,
      startValue,
      value,
      wholeValue,
    ],
  )

  function loadExample(nextMode: Mode) {
    setMode(nextMode)

    if (nextMode === "of") {
      setPercent("15")
      setValue("200")
    } else if (nextMode === "change") {
      setStartValue("80")
      setEndValue("100")
    } else if (nextMode === "ratio") {
      setPartValue("25")
      setWholeValue("200")
    } else {
      setAdjustBase("120")
      setAdjustPercent("10")
      setAdjustDirection("increase")
    }
  }

  return (
    <CalculatorWorkspace
      header={
        <Stack gap={2}>
          <SiteBreadcrumbs section="Math tool" title="Percentage Calculator" />
          <ToolHeader
            eyebrow="Math tool"
            title="Percentage Calculator"
            description="Calculate percentages, percent change, ratios, and price-style increases or decreases. Use it for classwork, discounts, tips, tax checks, business comparisons, and quick data analysis without moving the calculator below the page guide."
            actions={<Badge tone="success">100% In-Browser</Badge>}
          />
        </Stack>
      }
      settings={
        <ToolSettings title="Calculation">
          <ToolActions role="group" aria-label="Calculation mode" gap={2}>
            {(Object.keys(modeLabels) as Mode[]).map((option) => (
              <Button
                key={option}
                variant={mode === option ? "primary" : "secondary"}
                aria-pressed={mode === option}
                onClick={() => loadExample(option)}
              >
                {modeLabels[option]}
              </Button>
            ))}
          </ToolActions>
          <Grid gap={3} tabletColumns={2}>{renderInputs()}</Grid>
          {mode === "adjust" ? (
            <ToolActions role="group" aria-label="Adjustment direction" gap={2}>
              {(["increase", "decrease"] as const).map((direction) => (
                <Button
                  key={direction}
                  variant={adjustDirection === direction ? "primary" : "secondary"}
                  aria-pressed={adjustDirection === direction}
                  onClick={() => setAdjustDirection(direction)}
                  className="capitalize"
                >
                  {direction}
                </Button>
              ))}
            </ToolActions>
          ) : null}
        </ToolSettings>
      }
      title={modeLabels[mode]}
      result={{
        label: result.label,
        value: result.value,
        summary: result.summary,
        details: [
          { label: "Difference", value: result.difference },
          { label: "Multiplier", value: result.multiplier },
          { label: "Formula", value: result.formula },
        ],
      }}
      examples={
        <ToolSettings title="Common Uses">
          <ToolActions gap={2}>
            <Button variant="secondary" onClick={() => loadExample("of")}>15% of 200</Button>
            <Button variant="secondary" onClick={() => loadExample("change")}>80 to 100 percent change</Button>
            <Button variant="secondary" onClick={() => loadExample("ratio")}>25 is what percent of 200</Button>
            <Button variant="secondary" onClick={() => loadExample("adjust")}>Increase 120 by 10%</Button>
          </ToolActions>
        </ToolSettings>
      }
    />
  )


  function renderInputs() {
    if (mode === "of") {
      return (
        <>
          <CalculatorNumberField id="percent" label="Percent" suffix="%" value={percent} onChange={setPercent} />
          <CalculatorNumberField id="value" label="Of value" value={value} onChange={setValue} />
        </>
      )
    }

    if (mode === "change") {
      return (
        <>
          <CalculatorNumberField id="start-value" label="Starting value" value={startValue} onChange={setStartValue} />
          <CalculatorNumberField id="end-value" label="Ending value" value={endValue} onChange={setEndValue} />
        </>
      )
    }

    if (mode === "ratio") {
      return (
        <>
          <CalculatorNumberField id="part-value" label="Part value" value={partValue} onChange={setPartValue} />
          <CalculatorNumberField id="whole-value" label="Whole value" value={wholeValue} onChange={setWholeValue} />
        </>
      )
    }

    return (
      <>
        <CalculatorNumberField id="adjust-base" label="Base value" value={adjustBase} onChange={setAdjustBase} />
        <CalculatorNumberField
          id="adjust-percent"
          label="Percent"
          suffix="%"
          value={adjustPercent}
          onChange={setAdjustPercent}
        />
      </>
    )
  }
}

function calculatePercentage(input: {
  adjustBase: string
  adjustDirection: AdjustDirection
  adjustPercent: string
  endValue: string
  mode: Mode
  partValue: string
  percent: string
  startValue: string
  value: string
  wholeValue: string
}) {
  if (input.mode === "of") {
    const percent = toNumber(input.percent)
    const value = toNumber(input.value)
    const result = (percent / 100) * value

    return buildResult({
      label: `${formatNumber(percent)}% of ${formatNumber(value)}`,
      value: formatNumber(result),
      summary: `${formatNumber(percent)} percent of ${formatNumber(value)} is ${formatNumber(result)}.`,
      difference: formatNumber(value - result),
      multiplier: formatNumber(percent / 100),
      formula: "p / 100 x value",
    })
  }

  if (input.mode === "change") {
    const start = toNumber(input.startValue)
    const end = toNumber(input.endValue)
    const difference = end - start
    const percentChange = start === 0 ? null : (difference / Math.abs(start)) * 100

    return buildResult({
      label: "Percent change",
      value: percentChange === null ? "--" : `${formatNumber(percentChange)}%`,
      summary:
        percentChange === null
          ? "Starting value cannot be zero for percent change."
          : `${formatNumber(start)} to ${formatNumber(end)} is a ${formatNumber(percentChange)}% change.`,
      difference: formatNumber(difference),
      multiplier: start === 0 ? "--" : formatNumber(end / start),
      formula: "(new - old) / |old| x 100",
    })
  }

  if (input.mode === "ratio") {
    const part = toNumber(input.partValue)
    const whole = toNumber(input.wholeValue)
    const percent = whole === 0 ? null : (part / whole) * 100

    return buildResult({
      label: "Part as percent",
      value: percent === null ? "--" : `${formatNumber(percent)}%`,
      summary:
        percent === null
          ? "Whole value cannot be zero."
          : `${formatNumber(part)} is ${formatNumber(percent)}% of ${formatNumber(whole)}.`,
      difference: formatNumber(whole - part),
      multiplier: whole === 0 ? "--" : formatNumber(part / whole),
      formula: "part / whole x 100",
    })
  }

  const base = toNumber(input.adjustBase)
  const percent = toNumber(input.adjustPercent)
  const amount = (base * percent) / 100
  const adjusted = input.adjustDirection === "increase" ? base + amount : base - amount

  return buildResult({
    label: `${input.adjustDirection === "increase" ? "Increased" : "Decreased"} value`,
    value: formatNumber(adjusted),
    summary: `${formatNumber(base)} ${input.adjustDirection === "increase" ? "increased" : "decreased"} by ${formatNumber(percent)}% is ${formatNumber(adjusted)}.`,
    difference: formatNumber(amount),
    multiplier: formatNumber(input.adjustDirection === "increase" ? 1 + percent / 100 : 1 - percent / 100),
    formula: `value ${input.adjustDirection === "increase" ? "+" : "-"} value x p / 100`,
  })
}

function buildResult(result: {
  difference: string
  formula: string
  label: string
  multiplier: string
  summary: string
  value: string
}) {
  return result
}

function toNumber(value: string) {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

function formatNumber(value: number) {
  if (!Number.isFinite(value)) {
    return "--"
  }

  return new Intl.NumberFormat(undefined, {
    maximumFractionDigits: 6,
  }).format(Number(value.toPrecision(12)))
}
