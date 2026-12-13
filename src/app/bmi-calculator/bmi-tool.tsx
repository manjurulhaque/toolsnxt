"use client"

import { useMemo, useState } from "react"
import { Grid, Inline } from "@/components/layout/layout-primitives"
import { CalculatorWorkspace } from "@/components/tools/calculator"
import { ToolNumberField } from "@/components/tools/number-field"
import { ToolActions, ToolResult, ToolSettings } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/surface"
import { formatNumber } from "@/lib/numbers"

type UnitSystem = "metric" | "us"

type BmiCategory = {
  label: string
  range: string
  description: string
}

const bmiCategories: BmiCategory[] = [
  {
    label: "Underweight",
    range: "Below 18.5",
    description: "Below the adult healthy weight range.",
  },
  {
    label: "Healthy Weight",
    range: "18.5 to less than 25",
    description: "Within the adult healthy weight range.",
  },
  {
    label: "Overweight",
    range: "25 to less than 30",
    description: "Above the adult healthy weight range.",
  },
  {
    label: "Obesity",
    range: "30 or greater",
    description: "In the adult obesity BMI range.",
  },
]

export function BmiTool() {
  const [unitSystem, setUnitSystem] = useState<UnitSystem>("metric")
  const [heightCm, setHeightCm] = useState("170")
  const [weightKg, setWeightKg] = useState("70")
  const [heightFeet, setHeightFeet] = useState("5")
  const [heightInches, setHeightInches] = useState("9")
  const [weightPounds, setWeightPounds] = useState("165")

  const bmi = useMemo(() => {
    const heightMeters = getHeightMeters(unitSystem, heightCm, heightFeet, heightInches)
    const weightKilograms = getWeightKilograms(unitSystem, weightKg, weightPounds)

    if (!heightMeters || !weightKilograms) {
      return null
    }

    return weightKilograms / heightMeters ** 2
  }, [heightCm, heightFeet, heightInches, unitSystem, weightKg, weightPounds])

  const activeCategory = bmi == null ? null : getBmiCategory(bmi)
  const healthyRange = useMemo(() => {
    const heightMeters = getHeightMeters(unitSystem, heightCm, heightFeet, heightInches)

    if (!heightMeters) {
      return null
    }

    const lowKg = 18.5 * heightMeters ** 2
    const highKg = 24.9 * heightMeters ** 2

    if (unitSystem === "us") {
      return `${formatNumber(kgToPounds(lowKg), 0)}-${formatNumber(kgToPounds(highKg), 0)} lb`
    }

    return `${formatNumber(lowKg, 1)}-${formatNumber(highKg, 1)} kg`
  }, [heightCm, heightFeet, heightInches, unitSystem])

  return (
    <CalculatorWorkspace
      title="Your BMI"
      settings={
        <ToolSettings title="Height and weight">
          <ToolActions gap={2} role="group" aria-label="Unit system">
            <Button
              aria-pressed={unitSystem === "metric"}
              variant={unitSystem === "metric" ? "primary" : "secondary"}
              onClick={() => setUnitSystem("metric")}
            >
              Metric
            </Button>
            <Button
              aria-pressed={unitSystem === "us"}
              variant={unitSystem === "us" ? "primary" : "secondary"}
              onClick={() => setUnitSystem("us")}
            >
              U.S.
            </Button>
          </ToolActions>
          {unitSystem === "metric" ? (
            <Grid gap={3} tabletColumns={2}>
              <span id="bmi-centimeters" className="sr-only">Centimeters</span>
              <span id="bmi-kilograms" className="sr-only">Kilograms</span>
              <ToolNumberField
                id="height-cm"
                label="Height"
                suffix="cm"
                aria-describedby="bmi-centimeters"
                min={0}
                value={heightCm}
                onChange={setHeightCm}
              />
              <ToolNumberField
                id="weight-kg"
                label="Weight"
                suffix="kg"
                aria-describedby="bmi-kilograms"
                min={0}
                value={weightKg}
                onChange={setWeightKg}
              />
            </Grid>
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
              <span id="bmi-pounds" className="sr-only">Pounds</span>
              <ToolNumberField
                id="weight-lb"
                label="Weight"
                suffix="lb"
                aria-describedby="bmi-pounds"
                min={0}
                value={weightPounds}
                onChange={setWeightPounds}
              />
            </Grid>
          )}
          <p className="text-mds-body-sm text-mds-muted-foreground">
            Adult categories follow CDC BMI ranges. For children and teens, BMI is interpreted by
            age and sex percentiles.
          </p>
        </ToolSettings>
      }
      result={{
        label: "BMI score",
        value: bmi == null ? "--" : formatNumber(bmi, 1),
        summary: activeCategory?.description ?? "Enter a valid height and weight.",
        actions: <Badge>Adult screening</Badge>,
        details: [
          { label: "Category", value: activeCategory?.label ?? "Not calculated" },
          { label: "Healthy Range", value: healthyRange ?? "Add height" },
        ],
      }}
    >
      <ToolResult title="Adult BMI Categories">
        <ul className="space-y-mds-2">
          {bmiCategories.map((category) => {
            const isCurrent = activeCategory === category
            return (
              <li
                key={category.label}
                aria-current={isCurrent || undefined}
                className={isCurrent
                  ? "rounded-mds-md border border-mds-primary bg-mds-secondary p-mds-3 text-mds-secondary-foreground"
                  : "rounded-mds-md border border-mds-border p-mds-3"}
              >
                <Inline gap={2} className="items-center justify-between">
                  <span className="text-mds-label">{category.label}</span>
                  <span className="text-mds-body-sm">{category.range}</span>
                  {isCurrent ? <Badge aria-hidden="true">Current result</Badge> : null}
                </Inline>
              </li>
            )
          })}
        </ul>
      </ToolResult>
    </CalculatorWorkspace>
  )
}

function getHeightMeters(unitSystem: UnitSystem, heightCm: string, heightFeet: string, heightInches: string) {
  if (unitSystem === "metric") {
    const centimeters = Number(heightCm)
    return centimeters > 0 ? centimeters / 100 : null
  }

  const feet = Number(heightFeet)
  const inches = Number(heightInches)
  const totalInches = feet * 12 + inches
  return totalInches > 0 ? totalInches * 0.0254 : null
}

function getWeightKilograms(unitSystem: UnitSystem, weightKg: string, weightPounds: string) {
  const weight = Number(unitSystem === "metric" ? weightKg : weightPounds)

  if (!Number.isFinite(weight) || weight <= 0) {
    return null
  }

  return unitSystem === "metric" ? weight : weight * 0.45359237
}

function getBmiCategory(bmi: number) {
  if (bmi < 18.5) {
    return bmiCategories[0]
  }

  if (bmi < 25) {
    return bmiCategories[1]
  }

  if (bmi < 30) {
    return bmiCategories[2]
  }

  return bmiCategories[3]
}

function kgToPounds(value: number) {
  return value / 0.45359237
}
