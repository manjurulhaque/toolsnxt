"use client"

import { useMemo, useState } from "react"
import { Grid, Stack } from "@/components/layout/layout-primitives"
import { CalculatorWorkspace } from "@/components/tools/calculator"
import { ToolNumberField } from "@/components/tools/number-field"
import { ToolActions, ToolResult, ToolSettings } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/surface"
import { formatNumber } from "@/lib/numbers"

type UnitSystem = "metric" | "us"
type Sex = "female" | "male"

type FormulaResult = {
  label: string
  weightKg: number
  description: string
}

const formulas = [
  {
    label: "Devine",
    description: "Often used in clinical dosing references.",
    femaleBase: 45.5,
    maleBase: 50,
    perInch: 2.3,
  },
  {
    label: "Robinson",
    description: "A slightly lower modern adult estimate.",
    femaleBase: 49,
    maleBase: 52,
    perInch: 1.7,
  },
  {
    label: "Miller",
    description: "A moderate adult estimate from height.",
    femaleBase: 53.1,
    maleBase: 56.2,
    perInch: 1.36,
  },
  {
    label: "Hamwi",
    description: "A traditional frame-size screening formula.",
    femaleBase: 45.5,
    maleBase: 48,
    perInch: 2.7,
  },
]

const unitOptions: Array<{ key: UnitSystem; label: string }> = [
  { key: "metric", label: "Metric" },
  { key: "us", label: "U.S." },
]

const sexOptions: Array<{ key: Sex; label: string }> = [
  { key: "female", label: "Female" },
  { key: "male", label: "Male" },
]

export function BodyWeightTool() {
  const [unitSystem, setUnitSystem] = useState<UnitSystem>("metric")
  const [sex, setSex] = useState<Sex>("female")
  const [heightCm, setHeightCm] = useState("170")
  const [heightFeet, setHeightFeet] = useState("5")
  const [heightInches, setHeightInches] = useState("7")

  const height = useMemo(
    () => getHeight(unitSystem, heightCm, heightFeet, heightInches),
    [heightCm, heightFeet, heightInches, unitSystem],
  )

  const results = useMemo(() => {
    if (!height) {
      return []
    }

    return calculateFormulaResults(height.totalInches, sex)
  }, [height, sex])

  const averageKg = results.length
    ? results.reduce((sum, result) => sum + result.weightKg, 0) / results.length
    : null

  const healthyRange = height ? getHealthyRange(height.meters) : null
  const displayedAverage = averageKg == null ? "--" : formatWeight(averageKg, unitSystem)
  const displayedRange = healthyRange
    ? `${formatWeight(healthyRange.lowKg, unitSystem)}-${formatWeight(healthyRange.highKg, unitSystem)}`
    : "Add height"

  return (
    <CalculatorWorkspace
      title="Estimated Body Weight"
      settings={
        <ToolSettings title="Calculator settings">
          <Stack gap={2}>
            <p id="body-weight-unit-system" className="text-mds-label">Unit system</p>
            <ToolActions gap={2} role="group" aria-labelledby="body-weight-unit-system">
              {unitOptions.map(({ key, label }) => (
                <Button
                  key={key}
                  aria-pressed={unitSystem === key}
                  variant={unitSystem === key ? "primary" : "secondary"}
                  onClick={() => setUnitSystem(key)}
                >
                  {label}
                </Button>
              ))}
            </ToolActions>
          </Stack>
          <Stack gap={2}>
            <p id="body-weight-formula-sex" className="text-mds-label">Formula sex</p>
            <ToolActions gap={2} role="group" aria-labelledby="body-weight-formula-sex">
              {sexOptions.map(({ key, label }) => (
                <Button
                  key={key}
                  aria-pressed={sex === key}
                  variant={sex === key ? "primary" : "secondary"}
                  onClick={() => setSex(key)}
                >
                  {label}
                </Button>
              ))}
            </ToolActions>
          </Stack>
          {unitSystem === "metric" ? (
            <>
              <span id="body-weight-centimeters" className="sr-only">Centimeters</span>
              <ToolNumberField
                id="height-cm"
                label="Height"
                suffix="cm"
                aria-describedby="body-weight-centimeters"
                min={0}
                value={heightCm}
                onChange={setHeightCm}
              />
            </>
          ) : (
            <Grid gap={3} tabletColumns={2}>
              <ToolNumberField
                id="height-ft"
                label="Feet"
                min={0}
                value={heightFeet}
                onChange={setHeightFeet}
              />
              <ToolNumberField
                id="height-in"
                label="Inches"
                min={0}
                value={heightInches}
                onChange={setHeightInches}
              />
            </Grid>
          )}
          <p className="text-mds-body-sm text-mds-muted-foreground">
            Ideal weight formulas are screening estimates for adults. They do not account for body
            composition, pregnancy, athletic build, age, or medical history.
          </p>
        </ToolSettings>
      }
      result={{
        label: "Formula average",
        value: displayedAverage,
        summary: averageKg == null
          ? "Enter a valid height."
          : "Average of Devine, Robinson, Miller, and Hamwi estimates.",
        actions: <Badge>Adult estimate</Badge>,
        details: [
          { label: "Healthy BMI Range", value: displayedRange },
          { label: "Height", value: height ? formatHeight(height.totalInches, unitSystem) : "Not calculated" },
        ],
      }}
    >
      <ToolResult title="Comparison" actions={<Badge>{capitalize(sex)}</Badge>}>
        {results.length === 0 ? (
          <p className="rounded-mds-md border border-dashed border-mds-border p-mds-4 text-mds-body-sm text-mds-muted-foreground">
            Formula results will appear after you enter a valid height.
          </p>
        ) : (
          <dl className="space-y-mds-2">
            {results.map((result) => (
              <div key={result.label} className="flex flex-wrap items-baseline justify-between gap-x-mds-2 gap-y-mds-1 rounded-mds-md border border-mds-border p-mds-3">
                <dt className="text-mds-label">{result.label}</dt>
                <dd className="min-w-0 wrap-anywhere text-mds-h4 tabular-nums">
                  {formatWeight(result.weightKg, unitSystem)}
                </dd>
                <dd className="w-full text-mds-body-sm text-mds-muted-foreground">{result.description}</dd>
              </div>
            ))}
          </dl>
        )}
      </ToolResult>
    </CalculatorWorkspace>
  )
}

function getHeight(unitSystem: UnitSystem, heightCm: string, heightFeet: string, heightInches: string) {
  if (unitSystem === "metric") {
    const centimeters = Number(heightCm)

    if (!Number.isFinite(centimeters) || centimeters <= 0) {
      return null
    }

    return {
      meters: centimeters / 100,
      totalInches: centimeters / 2.54,
    }
  }

  const feet = Number(heightFeet)
  const inches = Number(heightInches)
  const totalInches = feet * 12 + inches

  if (!Number.isFinite(totalInches) || totalInches <= 0) {
    return null
  }

  return {
    meters: totalInches * 0.0254,
    totalInches,
  }
}

function calculateFormulaResults(totalInches: number, sex: Sex): FormulaResult[] {
  const inchesOverFiveFeet = Math.max(0, totalInches - 60)

  return formulas.map((formula) => {
    const base = sex === "female" ? formula.femaleBase : formula.maleBase

    return {
      label: formula.label,
      description: formula.description,
      weightKg: base + formula.perInch * inchesOverFiveFeet,
    }
  })
}

function getHealthyRange(heightMeters: number) {
  return {
    lowKg: 18.5 * heightMeters ** 2,
    highKg: 24.9 * heightMeters ** 2,
  }
}

function formatHeight(totalInches: number, unitSystem: UnitSystem) {
  if (unitSystem === "metric") {
    return `${formatNumber(totalInches * 2.54, 0)} cm`
  }

  const feet = Math.floor(totalInches / 12)
  const inches = Math.round(totalInches - feet * 12)
  return `${feet} ft ${inches} in`
}

function formatWeight(weightKg: number, unitSystem: UnitSystem) {
  if (unitSystem === "us") {
    return `${formatNumber(weightKg / 0.45359237, 0)} lb`
  }

  return `${formatNumber(weightKg, 1)} kg`
}

function capitalize(value: string) {
  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`
}
