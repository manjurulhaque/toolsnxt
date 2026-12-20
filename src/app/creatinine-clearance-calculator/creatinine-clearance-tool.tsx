"use client"

import { useMemo, useState } from "react"
import { Grid, Stack } from "@/components/layout/layout-primitives"
import { CalculatorWorkspace } from "@/components/tools/calculator"
import { ToolNumberField } from "@/components/tools/number-field"
import { ToolActions, ToolResult, ToolSettings } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/surface"

type Sex = "male" | "female"
type WeightUnit = "kg" | "lb"
type CreatinineUnit = "mgdl" | "umol"

const minimumAge = 18

const sexOptions: Array<{ key: Sex; label: string }> = [
  { key: "male", label: "Male" },
  { key: "female", label: "Female" },
]

const weightUnitOptions: Array<{ key: WeightUnit; label: string }> = [
  { key: "kg", label: "kg" },
  { key: "lb", label: "lb" },
]

const creatinineUnitOptions: Array<{ key: CreatinineUnit; label: string }> = [
  { key: "mgdl", label: "mg/dL" },
  { key: "umol", label: "umol/L" },
]

export function CreatinineClearanceTool() {
  const [sex, setSex] = useState<Sex>("male")
  const [age, setAge] = useState("55")
  const [weight, setWeight] = useState("80")
  const [weightUnit, setWeightUnit] = useState<WeightUnit>("kg")
  const [creatinine, setCreatinine] = useState("1.1")
  const [creatinineUnit, setCreatinineUnit] = useState<CreatinineUnit>("mgdl")

  const result = useMemo(
    () => calculateCreatinineClearance({ age, creatinine, creatinineUnit, sex, weight, weightUnit }),
    [age, creatinine, creatinineUnit, sex, weight, weightUnit],
  )

  function loadExample() {
    setSex("male")
    setAge("55")
    setWeight("80")
    setWeightUnit("kg")
    setCreatinine("1.1")
    setCreatinineUnit("mgdl")
  }

  const creatinineSuffix = creatinineUnit === "mgdl" ? "mg/dL" : "umol/L"

  return (
    <CalculatorWorkspace
      title="Estimated Creatinine Clearance"
      settings={
        <ToolSettings title="Calculator settings">
          <Stack gap={2}>
            <p id="clearance-formula-sex" className="text-mds-label">Formula sex</p>
            <ToolActions gap={2} role="group" aria-labelledby="clearance-formula-sex">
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
          <Grid gap={3} tabletColumns={2}>
            <span id="clearance-age-unit" className="sr-only">Years</span>
            <span id="clearance-weight-unit" className="sr-only">
              {weightUnit === "kg" ? "Kilograms" : "Pounds"}
            </span>
            <ToolNumberField
              id="age"
              label="Age"
              suffix="years"
              aria-describedby="clearance-age-unit"
              min={minimumAge}
              value={age}
              onChange={setAge}
            />
            <ToolNumberField
              id="weight"
              label="Body weight"
              suffix={weightUnit}
              aria-describedby="clearance-weight-unit"
              min={0}
              value={weight}
              onChange={setWeight}
            />
          </Grid>
          <Stack gap={2}>
            <p id="clearance-weight-units" className="text-mds-label">Weight unit</p>
            <ToolActions gap={2} role="group" aria-labelledby="clearance-weight-units">
              {weightUnitOptions.map(({ key, label }) => (
                <Button
                  key={key}
                  aria-pressed={weightUnit === key}
                  variant={weightUnit === key ? "primary" : "secondary"}
                  onClick={() => setWeightUnit(key)}
                >
                  {label}
                </Button>
              ))}
            </ToolActions>
          </Stack>
          <span id="clearance-creatinine-unit" className="sr-only">
            {creatinineUnit === "mgdl" ? "Milligrams per deciliter" : "Micromoles per liter"}
          </span>
          <ToolNumberField
            id="creatinine"
            label="Serum creatinine"
            suffix={creatinineSuffix}
            aria-describedby="clearance-creatinine-unit"
            min={0}
            value={creatinine}
            onChange={setCreatinine}
          />
          <Stack gap={2}>
            <p id="clearance-creatinine-units" className="text-mds-label">Creatinine unit</p>
            <ToolActions gap={2} role="group" aria-labelledby="clearance-creatinine-units">
              {creatinineUnitOptions.map(({ key, label }) => (
                <Button
                  key={key}
                  aria-pressed={creatinineUnit === key}
                  variant={creatinineUnit === key ? "primary" : "secondary"}
                  onClick={() => setCreatinineUnit(key)}
                >
                  {label}
                </Button>
              ))}
            </ToolActions>
          </Stack>
          <ToolActions>
            <Button variant="secondary" onClick={loadExample}>Load Example</Button>
          </ToolActions>
          <p className="text-mds-body-sm text-mds-muted-foreground">
            This estimate is for adult educational use and is not a diagnosis. Clinical decisions,
            medication dosing, pregnancy, acute kidney injury, extremes of body size, or unusual muscle
            mass should be reviewed with a qualified clinician.
          </p>
        </ToolSettings>
      }
      result={{
        label: "Creatinine clearance",
        value: result.isValid ? formatNumber(result.clearance) + " mL/min" : "--",
        summary: result.message,
        actions: result.isValid ? <Badge>Cockcroft-Gault</Badge> : <Badge tone="warning">Check input</Badge>,
        details: [
          { label: "Weight Used", value: result.isValid ? formatNumber(result.weightKg) + " kg" : "--" },
          { label: "Creatinine Used", value: result.isValid ? formatNumber(result.creatinineMgDl) + " mg/dL" : "--" },
          { label: "Sex Factor", value: sex === "female" ? "0.85" : "1.00" },
          { label: "Formula", value: "(140 - age) x kg x factor / (72 x SCr)" },
        ],
      }}
    >
      <ToolResult title="Calculation Notes" actions={<Badge>mL/min</Badge>}>
        <ul className="space-y-mds-3 text-mds-body-sm text-mds-muted-foreground">
          <li>
            Cockcroft-Gault estimates creatinine clearance from age, body weight, sex, and serum
            creatinine. It uses serum creatinine in mg/dL and body weight in kilograms.
          </li>
          <li>
            If serum creatinine is entered in umol/L, this tool converts it to mg/dL by dividing
            by 88.4 before applying the equation.
          </li>
          <li>
            The equation is commonly used for creatinine clearance estimates, but estimated GFR
            equations and measured clearance may be preferred depending on the clinical question.
          </li>
        </ul>
      </ToolResult>
    </CalculatorWorkspace>
  )
}

function calculateCreatinineClearance(input: {
  age: string
  creatinine: string
  creatinineUnit: CreatinineUnit
  sex: Sex
  weight: string
  weightUnit: WeightUnit
}) {
  const age = Number(input.age)
  const weight = Number(input.weight)
  const creatinine = Number(input.creatinine)
  const hasAdultAge = Number.isFinite(age) && age >= minimumAge

  if (
    !hasAdultAge ||
    !Number.isFinite(weight) ||
    !Number.isFinite(creatinine) ||
    weight <= 0 ||
    creatinine <= 0
  ) {
    return {
      isValid: false,
      clearance: 0,
      weightKg: 0,
      creatinineMgDl: 0,
      message: hasAdultAge
        ? "Enter weight and serum creatinine values greater than zero."
        : `Enter an age of ${minimumAge} years or older. This calculator is for adults.`,
    }
  }

  const weightKg = input.weightUnit === "kg" ? weight : weight / 2.2046226218
  const creatinineMgDl = input.creatinineUnit === "mgdl" ? creatinine : creatinine / 88.4
  const sexFactor = input.sex === "female" ? 0.85 : 1
  const clearance = ((140 - age) * weightKg * sexFactor) / (72 * creatinineMgDl)

  return {
    isValid: Number.isFinite(clearance) && clearance > 0,
    clearance,
    weightKg,
    creatinineMgDl,
    message:
      clearance > 0
        ? `Using ${formatNumber(weightKg)} kg and ${formatNumber(creatinineMgDl)} mg/dL serum creatinine.`
        : "The Cockcroft-Gault equation is not valid for these inputs.",
  }
}

function formatNumber(value: number) {
  if (!Number.isFinite(value)) {
    return "--"
  }

  return new Intl.NumberFormat(undefined, {
    maximumFractionDigits: 2,
  }).format(value)
}
