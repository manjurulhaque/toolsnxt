"use client"

import { useMemo, useState, useSyncExternalStore } from "react"
import { Grid, Stack } from "@/components/layout/layout-primitives"
import { CopyButton } from "@/components/tools/actions"
import { ToolNumberField } from "@/components/tools/number-field"
import { EmptyState } from "@/components/tools/states"
import { ToolActions, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { FormField, Input, Select } from "@/components/ui/field"
import { Badge } from "@/components/ui/surface"

const modes = ["every-minute", "hourly", "daily", "weekly", "monthly", "custom"] as const
type ScheduleMode = (typeof modes)[number]
type Weekday = "0" | "1" | "2" | "3" | "4" | "5" | "6"

const weekdays: Array<{ value: Weekday; label: string }> = [
  { value: "0", label: "Sun" },
  { value: "1", label: "Mon" },
  { value: "2", label: "Tue" },
  { value: "3", label: "Wed" },
  { value: "4", label: "Thu" },
  { value: "5", label: "Fri" },
  { value: "6", label: "Sat" },
]

const subscribeToBrowser = () => () => {}

export function CronExpressionBuilderTool() {
  const [mode, setMode] = useState<ScheduleMode>("daily")
  const [minute, setMinute] = useState("30")
  const [hour, setHour] = useState("9")
  const [dayOfMonth, setDayOfMonth] = useState("1")
  const [weekday, setWeekday] = useState<Weekday>("1")
  const [customExpression, setCustomExpression] = useState("*/15 9-17 * * 1-5")
  const [message, setMessage] = useState("Build a cron expression from common schedule controls.")

  const cron = useMemo(
    () => buildCron({ mode, minute, hour, dayOfMonth, weekday, customExpression }),
    [customExpression, dayOfMonth, hour, minute, mode, weekday],
  )
  const description = useMemo(() => describeCron(cron), [cron])
  // The preview depends on the browser's clock, locale, and time zone.
  const browserReady = useSyncExternalStore(subscribeToBrowser, () => true, () => false)
  const nextRuns = useMemo(() => browserReady ? getNextRuns(cron, 5) : [], [browserReady, cron])

  function loadSample() {
    setMode("daily")
    setMinute("30")
    setHour("9")
    setDayOfMonth("1")
    setWeekday("1")
    setCustomExpression("*/15 9-17 * * 1-5")
    setMessage("Sample schedule loaded.")
  }

  return (
    <ToolWorkspace
      settings={(
        <ToolSettings title="Schedule settings">
          <ToolActions role="group" aria-label="Schedule presets" gap={2}>
            {modes.map((option) => (
              <Button
                key={option}
                variant={mode === option ? "primary" : "secondary"}
                aria-pressed={mode === option}
                onClick={() => {
                  setMode(option)
                  setMessage(`${formatMode(option)} selected.`)
                }}
              >
                {formatMode(option)}
              </Button>
            ))}
          </ToolActions>
          {mode === "custom" ? (
            <FormField
              id="custom-cron"
              label="Custom expression"
              error={cron.error ?? undefined}
              renderControl={(attributes) => (
                <Input
                  {...attributes}
                  value={customExpression}
                  onChange={(event) => {
                    setCustomExpression(event.currentTarget.value)
                    setMessage("Custom expression updated.")
                  }}
                  spellCheck={false}
                  className="font-mds-mono"
                  placeholder="*/15 9-17 * * 1-5"
                />
              )}
            />
          ) : mode !== "every-minute" ? (
            <Grid gap={3} tabletColumns={2}>
              <ToolNumberField id="cron-minute" label="Minute" min={0} max={59} step={1} value={minute} onChange={setMinute} />
              {mode !== "hourly" ? (
                <ToolNumberField id="cron-hour" label="Hour" min={0} max={23} step={1} value={hour} onChange={setHour} />
              ) : null}
              {mode === "monthly" ? (
                <ToolNumberField id="cron-day" label="Day of month" min={1} max={31} step={1} value={dayOfMonth} onChange={setDayOfMonth} />
              ) : null}
              {mode === "weekly" ? (
                <FormField id="cron-weekday" label="Weekday" renderControl={(attributes) => (
                  <Select
                    {...attributes}
                    value={weekday}
                    onChange={(event) => {
                      setWeekday(event.currentTarget.value as Weekday)
                      setMessage("Weekday updated.")
                    }}
                  >
                    {weekdays.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                  </Select>
                )} />
              ) : null}
            </Grid>
          ) : null}
          <ToolActions>
            <Button variant="secondary" onClick={loadSample}>Load Sample</Button>
          </ToolActions>
        </ToolSettings>
      )}
    >
      <ToolResult
        title="Generated Expression"
        actions={<Badge tone={cron.isValid ? "success" : "destructive"}>{cron.isValid ? "Valid cron" : "Check fields"}</Badge>}
      >
        <Stack>
          <div className="space-y-mds-2 rounded-mds-md bg-mds-secondary p-mds-4 text-mds-secondary-foreground">
            <code className="block wrap-anywhere font-mds-mono text-mds-h3" aria-label="Generated cron expression">
              {cron.expression}
            </code>
            <p className="wrap-anywhere text-mds-body-sm">{description}</p>
          </div>
          <Stack gap={2}>
            <h3 className="text-mds-h4">Next Runs</h3>
            {nextRuns.length ? (
              <ol className="grid gap-mds-2">
                {nextRuns.map((run, index) => (
                  <li key={index} className="wrap-anywhere rounded-mds-md border border-mds-border p-mds-3 text-mds-body-sm tabular-nums">
                    {run}
                  </li>
                ))}
              </ol>
            ) : <EmptyState title="Upcoming run preview appears for supported simple expressions." />}
          </Stack>
          <ToolActions>
            <CopyButton
              label="Copy Cron"
              variant="primary"
              value={cron.isValid ? cron.expression : ""}
              announce={false}
              onEmpty={() => setMessage("Fix the cron expression before copying.")}
              onResult={(copied) => setMessage(copied ? "Cron expression copied." : "Copy failed. Select the expression and copy it manually.")}
            />
          </ToolActions>
          <p role="status" className="wrap-anywhere text-mds-body-sm text-mds-muted-foreground">{cron.error ?? message}</p>
        </Stack>
      </ToolResult>
    </ToolWorkspace>
  )
}

function buildCron({
  mode,
  minute,
  hour,
  dayOfMonth,
  weekday,
  customExpression,
}: {
  mode: ScheduleMode
  minute: string
  hour: string
  dayOfMonth: string
  weekday: Weekday
  customExpression: string
}) {
  const safeMinute = clampField(minute, 0, 59)
  const safeHour = clampField(hour, 0, 23)
  const safeDay = clampField(dayOfMonth, 1, 31)
  const expression =
    mode === "every-minute"
      ? "* * * * *"
      : mode === "hourly"
        ? `${safeMinute} * * * *`
        : mode === "daily"
          ? `${safeMinute} ${safeHour} * * *`
          : mode === "weekly"
            ? `${safeMinute} ${safeHour} * * ${weekday}`
            : mode === "monthly"
              ? `${safeMinute} ${safeHour} ${safeDay} * *`
              : customExpression.trim()
  const error = validateCron(expression)

  return {
    expression,
    isValid: !error,
    error,
  }
}

function validateCron(expression: string) {
  const parts = expression.trim().split(/\s+/)

  if (parts.length !== 5) {
    return "Use a standard five-field cron expression."
  }

  const ranges = [
    [0, 59],
    [0, 23],
    [1, 31],
    [1, 12],
    [0, 7],
  ]

  for (let index = 0; index < parts.length; index += 1) {
    if (!isValidCronField(parts[index], ranges[index][0], ranges[index][1])) {
      return `Field ${index + 1} is out of range or unsupported.`
    }
  }

  return null
}

function isValidCronField(field: string, min: number, max: number): boolean {
  return field.split(",").every((part) => {
    if (part === "*") {
      return true
    }

    const [rangePart, stepPart] = part.split("/")
    if (stepPart && !isInRange(stepPart, 1, max)) {
      return false
    }

    if (rangePart === "*") {
      return true
    }

    if (rangePart.includes("-")) {
      const [start, end] = rangePart.split("-")
      return isInRange(start, min, max) && isInRange(end, min, max) && Number(start) <= Number(end)
    }

    return isInRange(rangePart, min, max)
  })
}

function isInRange(value: string, min: number, max: number) {
  const numberValue = Number(value)
  return Number.isInteger(numberValue) && numberValue >= min && numberValue <= max
}

function describeCron(cron: { expression: string; isValid: boolean; error: string | null }) {
  if (!cron.isValid) {
    return cron.error ?? "Invalid cron expression."
  }

  const [minute, hour, day, month, weekday] = cron.expression.split(/\s+/)
  const time = hour === "*" ? `minute ${minute}` : `${pad(hour)}:${pad(minute)}`

  if (cron.expression === "* * * * *") {
    return "Runs every minute."
  }

  if (hour === "*" && day === "*" && month === "*" && weekday === "*") {
    return `Runs hourly at minute ${minute}.`
  }

  if (day === "*" && month === "*" && weekday === "*") {
    return `Runs every day at ${time}.`
  }

  if (day === "*" && month === "*") {
    return `Runs every ${weekdayLabel(weekday)} at ${time}.`
  }

  if (month === "*" && weekday === "*") {
    return `Runs every month on day ${day} at ${time}.`
  }

  return "Runs on the schedule described by the cron fields."
}

function getNextRuns(cron: { expression: string; isValid: boolean }, count: number) {
  if (!cron.isValid) {
    return []
  }

  const [minute, hour, day, month, weekday] = cron.expression.split(/\s+/)
  if ([minute, hour, day, month, weekday].some((field) => /[,/\-]/.test(field))) {
    return []
  }

  const runs: string[] = []
  const cursor = new Date()
  cursor.setSeconds(0, 0)
  cursor.setMinutes(cursor.getMinutes() + 1)

  for (let attempts = 0; attempts < 525600 && runs.length < count; attempts += 1) {
    if (matchesField(cursor.getMinutes(), minute) && matchesField(cursor.getHours(), hour)) {
      const cronWeekday = cursor.getDay()
      const cronDay = cursor.getDate()
      const cronMonth = cursor.getMonth() + 1

      if (matchesField(cronDay, day) && matchesField(cronMonth, month) && matchesField(cronWeekday, weekday)) {
        runs.push(
          new Intl.DateTimeFormat(undefined, {
            dateStyle: "medium",
            timeStyle: "short",
          }).format(cursor),
        )
      }
    }

    cursor.setMinutes(cursor.getMinutes() + 1)
  }

  return runs
}

function matchesField(value: number, field: string) {
  if (field === "*") {
    return true
  }

  if (field === "7" && value === 0) {
    return true
  }

  return Number(field) === value
}

function clampField(value: string, min: number, max: number) {
  const numberValue = Number(value)

  if (!Number.isFinite(numberValue)) {
    return min
  }

  return Math.min(Math.max(Math.floor(numberValue), min), max)
}

function pad(value: string) {
  return value.padStart(2, "0")
}

function weekdayLabel(value: string) {
  return weekdays.find((day) => day.value === value)?.label ?? `weekday ${value}`
}

function formatMode(value: ScheduleMode) {
  return value
    .split("-")
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ")
}
