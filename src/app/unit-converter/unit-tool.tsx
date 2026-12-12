"use client"

import { useMemo, useState } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { SiteBreadcrumbs } from "@/components/site-breadcrumbs"
import { ConverterUnitFields, ConverterWorkspace } from "@/components/tools/converter"
import { ToolNumberField } from "@/components/tools/number-field"
import { ToolActions, ToolHeader, ToolSettings } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/surface"

type CategoryKey = "length" | "mass" | "temperature" | "volume" | "area" | "speed"

type LinearUnit = {
  key: string
  label: string
  symbol: string
  toBase: number
}

type TemperatureUnit = {
  key: "celsius" | "fahrenheit" | "kelvin"
  label: string
  symbol: string
}

type Unit = LinearUnit | TemperatureUnit

type Category = {
  label: string
  baseLabel: string
  units: Unit[]
}

const categories: Record<CategoryKey, Category> = {
  length: {
    label: "Length",
    baseLabel: "meters",
    units: [
      { key: "millimeter", label: "Millimeter", symbol: "mm", toBase: 0.001 },
      { key: "centimeter", label: "Centimeter", symbol: "cm", toBase: 0.01 },
      { key: "meter", label: "Meter", symbol: "m", toBase: 1 },
      { key: "kilometer", label: "Kilometer", symbol: "km", toBase: 1000 },
      { key: "inch", label: "Inch", symbol: "in", toBase: 0.0254 },
      { key: "foot", label: "Foot", symbol: "ft", toBase: 0.3048 },
      { key: "yard", label: "Yard", symbol: "yd", toBase: 0.9144 },
      { key: "mile", label: "Mile", symbol: "mi", toBase: 1609.344 },
    ],
  },
  mass: {
    label: "Weight",
    baseLabel: "grams",
    units: [
      { key: "milligram", label: "Milligram", symbol: "mg", toBase: 0.001 },
      { key: "gram", label: "Gram", symbol: "g", toBase: 1 },
      { key: "kilogram", label: "Kilogram", symbol: "kg", toBase: 1000 },
      { key: "ounce", label: "Ounce", symbol: "oz", toBase: 28.349523125 },
      { key: "pound", label: "Pound", symbol: "lb", toBase: 453.59237 },
      { key: "stone", label: "Stone", symbol: "st", toBase: 6350.29318 },
    ],
  },
  temperature: {
    label: "Temperature",
    baseLabel: "celsius",
    units: [
      { key: "celsius", label: "Celsius", symbol: "C" },
      { key: "fahrenheit", label: "Fahrenheit", symbol: "F" },
      { key: "kelvin", label: "Kelvin", symbol: "K" },
    ],
  },
  volume: {
    label: "Volume",
    baseLabel: "liters",
    units: [
      { key: "milliliter", label: "Milliliter", symbol: "ml", toBase: 0.001 },
      { key: "liter", label: "Liter", symbol: "L", toBase: 1 },
      { key: "cubic-meter", label: "Cubic Meter", symbol: "m3", toBase: 1000 },
      { key: "teaspoon", label: "Teaspoon", symbol: "tsp", toBase: 0.00492892159 },
      { key: "tablespoon", label: "Tablespoon", symbol: "tbsp", toBase: 0.0147867648 },
      { key: "cup", label: "Cup", symbol: "cup", toBase: 0.2365882365 },
      { key: "pint", label: "Pint", symbol: "pt", toBase: 0.473176473 },
      { key: "gallon", label: "Gallon", symbol: "gal", toBase: 3.785411784 },
    ],
  },
  area: {
    label: "Area",
    baseLabel: "square meters",
    units: [
      { key: "square-meter", label: "Square Meter", symbol: "m2", toBase: 1 },
      { key: "square-kilometer", label: "Square Kilometer", symbol: "km2", toBase: 1_000_000 },
      { key: "square-foot", label: "Square Foot", symbol: "ft2", toBase: 0.09290304 },
      { key: "square-yard", label: "Square Yard", symbol: "yd2", toBase: 0.83612736 },
      { key: "acre", label: "Acre", symbol: "ac", toBase: 4046.8564224 },
      { key: "hectare", label: "Hectare", symbol: "ha", toBase: 10000 },
    ],
  },
  speed: {
    label: "Speed",
    baseLabel: "meters per second",
    units: [
      { key: "meter-second", label: "Meter per Second", symbol: "m/s", toBase: 1 },
      { key: "kilometer-hour", label: "Kilometer per Hour", symbol: "km/h", toBase: 0.2777777778 },
      { key: "mile-hour", label: "Mile per Hour", symbol: "mph", toBase: 0.44704 },
      { key: "foot-second", label: "Foot per Second", symbol: "ft/s", toBase: 0.3048 },
      { key: "knot", label: "Knot", symbol: "kn", toBase: 0.5144444444 },
    ],
  },
}

const categoryKeys = Object.keys(categories) as CategoryKey[]

export function UnitTool() {
  const [categoryKey, setCategoryKey] = useState<CategoryKey>("length")
  const [fromUnitKey, setFromUnitKey] = useState(categories.length.units[2].key)
  const [toUnitKey, setToUnitKey] = useState(categories.length.units[5].key)
  const [inputValue, setInputValue] = useState("1")

  const category = categories[categoryKey]
  const fromUnit = category.units.find((unit) => unit.key === fromUnitKey) ?? category.units[0]
  const toUnit = category.units.find((unit) => unit.key === toUnitKey) ?? category.units[1] ?? category.units[0]
  const numericValue = Number(inputValue)
  const hasValidInput = inputValue.trim() !== "" && Number.isFinite(numericValue)

  const convertedValue = useMemo(() => {
    if (!hasValidInput) {
      return null
    }

    return convertValue(numericValue, fromUnit, toUnit, categoryKey)
  }, [categoryKey, fromUnit, hasValidInput, numericValue, toUnit])

  const comparisonRows = useMemo(() => {
    if (!hasValidInput) {
      return []
    }

    return category.units.map((unit) => ({
      unit,
      value: convertValue(numericValue, fromUnit, unit, categoryKey),
    }))
  }, [category.units, categoryKey, fromUnit, hasValidInput, numericValue])

  function selectCategory(nextCategoryKey: CategoryKey) {
    const nextCategory = categories[nextCategoryKey]
    setCategoryKey(nextCategoryKey)
    setFromUnitKey(nextCategory.units[0].key)
    setToUnitKey(nextCategory.units[1]?.key ?? nextCategory.units[0].key)
  }

  function swapUnits() {
    setFromUnitKey(toUnit.key)
    setToUnitKey(fromUnit.key)
  }

  return (
    <ConverterWorkspace
      header={
        <Stack gap={2}>
          <SiteBreadcrumbs section="Everyday tool" title="Unit Converter" />
          <ToolHeader
            title="Unit Converter"
            description="Convert common measurements across length, weight, temperature, volume, area, and speed with quick side-by-side results for school, work, travel, science, and everyday tasks."
            actions={<Badge tone="success">100% In-Browser</Badge>}
          />
        </Stack>
      }
      settings={
        <ToolSettings title="Conversion settings">
          <ToolActions role="group" aria-label="Unit family" gap={2}>
            {categoryKeys.map((key) => (
              <Button
                key={key}
                variant={categoryKey === key ? "primary" : "secondary"}
                aria-pressed={categoryKey === key}
                onClick={() => selectCategory(key)}
              >
                {categories[key].label}
              </Button>
            ))}
          </ToolActions>
          <ToolNumberField id="converter-value" label="Value" value={inputValue} onChange={setInputValue} />
          <ConverterUnitFields
            fromId="from-unit"
            toId="to-unit"
            from={fromUnit.key}
            to={toUnit.key}
            options={category.units}
            onFromChange={setFromUnitKey}
            onToChange={setToUnitKey}
            onSwap={swapUnits}
          />
        </ToolSettings>
      }
      result={{
        title: `${category.label} Conversion`,
        badge: `Base: ${category.baseLabel}`,
        label: `${formatInput(inputValue)} ${fromUnit.symbol} equals`,
        value: convertedValue === null ? "Enter a number" : formatNumber(convertedValue),
        description: toUnit.label,
      }}
      comparison={{
        title: `All ${category.label} Units`,
        rows: comparisonRows.map(({ unit, value }) => ({
          id: unit.key,
          label: unit.label,
          value: `${formatNumber(value)} ${unit.symbol}`,
        })),
        selectedId: toUnit.key,
        emptyMessage: "Enter a number to see every matching unit.",
      }}
    />
  )
}

function convertValue(value: number, fromUnit: Unit, toUnit: Unit, categoryKey: CategoryKey) {
  if (categoryKey === "temperature") {
    return celsiusToTemperature(temperatureToCelsius(value, fromUnit.key), toUnit.key)
  }

  return (value * (fromUnit as LinearUnit).toBase) / (toUnit as LinearUnit).toBase
}

function temperatureToCelsius(value: number, unitKey: Unit["key"]) {
  if (unitKey === "fahrenheit") {
    return (value - 32) * (5 / 9)
  }

  if (unitKey === "kelvin") {
    return value - 273.15
  }

  return value
}

function celsiusToTemperature(value: number, unitKey: Unit["key"]) {
  if (unitKey === "fahrenheit") {
    return value * (9 / 5) + 32
  }

  if (unitKey === "kelvin") {
    return value + 273.15
  }

  return value
}

function formatNumber(value: number) {
  if (Math.abs(value) >= 1_000_000 || (Math.abs(value) > 0 && Math.abs(value) < 0.0001)) {
    return value.toExponential(6)
  }

  return new Intl.NumberFormat(undefined, {
    maximumFractionDigits: 8,
  }).format(value)
}

function formatInput(value: string) {
  return value.trim() === "" ? "0" : value
}
