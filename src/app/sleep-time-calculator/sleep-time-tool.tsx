"use client"

import { useMemo, useState } from "react"
import { Grid } from "@/components/layout/layout-primitives"
import { CalculatorWorkspace } from "@/components/tools/calculator"
import { ToolNumberField } from "@/components/tools/number-field"
import { ToolActions, ToolResult, ToolSettings } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { FormField, Input } from "@/components/ui/field"
import { Badge } from "@/components/ui/surface"

type Mode = "wake" | "bed"

type SleepOption = {
  cycles: number
  sleepMinutes: number
  clockTime: string
  label: string
}

const cycleMinutes = 90
const recommendedCycles = [3, 4, 5, 6]

export function SleepTimeTool() {
  const [mode, setMode] = useState<Mode>("wake")
  const [targetTime, setTargetTime] = useState("07:00")
  const [fallAsleepMinutes, setFallAsleepMinutes] = useState("15")

  const fallAsleep = useMemo(() => parseMinutes(fallAsleepMinutes), [fallAsleepMinutes])
  const options = useMemo(
    () => getSleepOptions(mode, targetTime, fallAsleep),
    [fallAsleep, mode, targetTime],
  )
  const bestOption = options.find((option) => option.cycles === 5) ?? options[0]

  const planningBedtime = mode === "wake"

  return (
    <CalculatorWorkspace
      title={planningBedtime ? "Suggested Bedtimes" : "Suggested Wake Times"}
      settings={
        <ToolSettings title="Sleep schedule">
          <ToolActions gap={2} role="group" aria-label="Planning mode">
            <Button
              aria-pressed={planningBedtime}
              variant={planningBedtime ? "primary" : "secondary"}
              onClick={() => setMode("wake")}
            >
              Wake Up At
            </Button>
            <Button
              aria-pressed={!planningBedtime}
              variant={planningBedtime ? "secondary" : "primary"}
              onClick={() => setMode("bed")}
            >
              Sleep At
            </Button>
          </ToolActions>
          <Grid gap={3} tabletColumns={2}>
            <FormField
              id="target-time"
              label={planningBedtime ? "Wake-up time" : "Bedtime"}
              renderControl={(attributes) => (
                <Input
                  {...attributes}
                  type="time"
                  value={targetTime}
                  onChange={(event) => setTargetTime(event.currentTarget.value)}
                />
              )}
            />
            <ToolNumberField
              id="fall-asleep"
              label="Minutes to fall asleep"
              step={1}
              min={0}
              inputMode="numeric"
              value={fallAsleepMinutes}
              onChange={setFallAsleepMinutes}
            />
          </Grid>
          <p className="text-mds-body-sm text-mds-muted-foreground">
            Most adults need about 7 to 9 hours of sleep. This is a planning aid, not medical advice.
          </p>
        </ToolSettings>
      }
      result={{
        label: planningBedtime ? "Best bedtime to try" : "Best wake time to try",
        value: bestOption?.clockTime ?? "--:--",
        summary: bestOption ? `${bestOption.cycles} cycles / ${formatDuration(bestOption.sleepMinutes)} asleep` : "",
        actions: <Badge>90 min cycles</Badge>,
        details: [
          { label: "Target", value: targetTime || "--:--" },
          { label: "Wind-down", value: `${fallAsleep} min` },
          { label: "Cycle", value: `${cycleMinutes} min` },
        ],
      }}
    >
      <ToolResult title="Sleep Cycle Options">
        <dl className="space-y-mds-2">
          {options.map((option) => {
            const isSuggested = option === bestOption
            return (
              <div
                key={option.cycles}
                aria-current={isSuggested || undefined}
                className={"flex flex-wrap items-baseline justify-between gap-x-mds-3 gap-y-mds-1 rounded-mds-md border p-mds-3 " + (
                  isSuggested ? "border-mds-primary bg-mds-secondary text-mds-secondary-foreground" : "border-mds-border"
                )}
              >
                <dt className="text-mds-body-sm">{option.label}</dt>
                <dd className="text-mds-label tabular-nums">{option.clockTime}</dd>
              </div>
            )
          })}
        </dl>
      </ToolResult>
    </CalculatorWorkspace>
  )
}

function getSleepOptions(mode: Mode, targetTime: string, fallAsleepMinutes: number): SleepOption[] {
  const targetMinutes = parseClockTime(targetTime)

  return recommendedCycles.map((cycles) => {
    const sleepMinutes = cycles * cycleMinutes
    const offset = sleepMinutes + fallAsleepMinutes
    const clockMinutes = mode === "wake" ? targetMinutes - offset : targetMinutes + offset

    return {
      cycles,
      sleepMinutes,
      clockTime: formatClockTime(clockMinutes),
      label: `${cycles} cycles / ${formatDuration(sleepMinutes)}`,
    }
  })
}

function parseClockTime(value: string) {
  const [hours = "0", minutes = "0"] = value.split(":")
  return parseMinutes(hours) * 60 + parseMinutes(minutes)
}

function parseMinutes(value: string) {
  const numericValue = Number(value)
  return Number.isFinite(numericValue) && numericValue > 0 ? Math.floor(numericValue) : 0
}

function formatClockTime(totalMinutes: number) {
  const dayMinutes = 24 * 60
  const normalizedMinutes = ((totalMinutes % dayMinutes) + dayMinutes) % dayMinutes
  const hours = Math.floor(normalizedMinutes / 60)
  const minutes = normalizedMinutes % 60

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`
}

function formatDuration(totalMinutes: number) {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`
}
