"use client"

import { useEffect, useMemo, useState } from "react"
import { Grid, Stack } from "@/components/layout/layout-primitives"
import { ToolActions, ToolDetails, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { FormField, Input } from "@/components/ui/field"
import { SITE_TITLE } from "@/lib/site"

type Preset = {
  label: string
  seconds: number
}

const presets: Preset[] = [
  { label: "5 min", seconds: 5 * 60 },
  { label: "10 min", seconds: 10 * 60 },
  { label: "15 min", seconds: 15 * 60 },
  { label: "30 min", seconds: 30 * 60 },
]

export function CountdownTimerTool() {
  const [hours, setHours] = useState("0")
  const [minutes, setMinutes] = useState("10")
  const [seconds, setSeconds] = useState("0")
  const [totalSeconds, setTotalSeconds] = useState(10 * 60)
  const [secondsLeft, setSecondsLeft] = useState(10 * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [completedCount, setCompletedCount] = useState(0)

  const progress = useMemo(() => {
    if (totalSeconds <= 0) {
      return 0
    }

    return Math.max(0, Math.min(1, (totalSeconds - secondsLeft) / totalSeconds))
  }, [secondsLeft, totalSeconds])

  const currentInputSeconds = useMemo(
    () => parseDuration(hours, minutes, seconds),
    [hours, minutes, seconds],
  )
  const isComplete = totalSeconds > 0 && secondsLeft === 0

  useEffect(() => {
    if (!isRunning) {
      return
    }

    const interval = window.setInterval(() => {
      setSecondsLeft((currentSeconds) => {
        if (currentSeconds <= 1) {
          window.clearInterval(interval)
          setIsRunning(false)
          setCompletedCount((currentCount) => currentCount + 1)
          return 0
        }

        return currentSeconds - 1
      })
    }, 1000)

    return () => window.clearInterval(interval)
  }, [isRunning])

  useEffect(() => {
    document.title = `${formatTime(secondsLeft)} - Countdown Timer`

    return () => {
      document.title = SITE_TITLE
    }
  }, [secondsLeft])

  function applyDuration(nextSeconds = currentInputSeconds) {
    const safeSeconds = Math.max(0, nextSeconds)
    setTotalSeconds(safeSeconds)
    setSecondsLeft(safeSeconds)
    setIsRunning(false)
  }

  function applyPreset(preset: Preset) {
    const parts = splitDuration(preset.seconds)
    setHours(String(parts.hours))
    setMinutes(String(parts.minutes))
    setSeconds(String(parts.seconds))
    applyDuration(preset.seconds)
  }

  function toggleTimer() {
    if (secondsLeft <= 0) {
      applyDuration()
      return
    }

    setIsRunning((current) => !current)
  }

  function resetTimer() {
    setSecondsLeft(totalSeconds)
    setIsRunning(false)
  }

  return (
    <ToolWorkspace settings={(
      <ToolSettings title="Duration">
        <ToolActions aria-label="Duration presets" role="group">
          {presets.map((preset) => (
            <Button key={preset.label} variant="secondary" onClick={() => applyPreset(preset)}>
              {preset.label}
            </Button>
          ))}
        </ToolActions>
        <Grid gap={3} tabletColumns={3}>
          {([
            ["hours", "Hours", hours, setHours],
            ["minutes", "Minutes", minutes, setMinutes],
            ["seconds", "Seconds", seconds, setSeconds],
          ] as const).map(([unit, label, value, setValue]) => (
            <FormField
              key={unit}
              id={"timer-" + unit}
              label={label}
              renderControl={(attributes) => (
                <Input {...attributes} type="number" min="0" inputMode="decimal" value={value}
                  onChange={(event) => setValue(event.currentTarget.value)} />
              )}
            />
          ))}
        </Grid>
        <ToolActions>
          <Button onClick={() => applyDuration()}>Set Countdown</Button>
          <p className="min-w-0 wrap-anywhere text-mds-body-sm text-mds-muted-foreground">
            Duration: <span className="font-semibold tabular-nums">{formatTime(currentInputSeconds)}</span>
          </p>
        </ToolActions>
      </ToolSettings>
    )}>
      <ToolResult title="Countdown">
        <Stack>
          <div className="relative isolate mx-auto grid aspect-square w-full max-w-[22rem] place-items-center [container-type:inline-size]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full forced-colors:border forced-colors:border-[CanvasText]"
              style={{ background: `conic-gradient(var(--mds-color-primary) ${progress * 360}deg, var(--mds-color-muted) 0deg)` }}
            />
            <div aria-hidden="true" className="pointer-events-none absolute inset-[5%] rounded-full bg-mds-surface" />
            <div className="relative w-4/5 min-w-0 text-center space-y-mds-2">
              <p role="status" className="text-mds-label text-mds-muted-foreground">
                {isComplete ? "Finished" : isRunning ? "Running" : "Ready"}
              </p>
              <p className="wrap-anywhere text-[min(2.25rem,13cqw)] font-semibold tabular-nums" role="timer"
                aria-label={`Time remaining ${formatTime(secondsLeft)}`}>
                {formatTime(secondsLeft)}
              </p>
            </div>
          </div>
          <ToolActions>
            <Button onClick={toggleTimer} disabled={currentInputSeconds <= 0 && secondsLeft <= 0}>
              {isRunning ? "Pause" : secondsLeft <= 0 ? "Start Again" : "Start"}
            </Button>
            <Button variant="secondary" onClick={resetTimer}>Reset</Button>
          </ToolActions>
          <ToolDetails details={[
            { label: "Set For", value: formatTime(totalSeconds) },
            { label: "Elapsed", value: formatTime(totalSeconds - secondsLeft) },
            { label: "Done", value: String(completedCount) },
          ]} />
        </Stack>
      </ToolResult>
    </ToolWorkspace>
  )
}

function parseDuration(hours: string, minutes: string, seconds: string) {
  return parseUnit(hours) * 3600 + parseUnit(minutes) * 60 + parseUnit(seconds)
}

function parseUnit(value: string) {
  const numericValue = Number(value)
  return Number.isFinite(numericValue) && numericValue > 0 ? Math.floor(numericValue) : 0
}

function splitDuration(totalSeconds: number) {
  return {
    hours: Math.floor(totalSeconds / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  }
}

function formatTime(totalSeconds: number) {
  const safeSeconds = Math.max(0, totalSeconds)
  const hours = Math.floor(safeSeconds / 3600)
  const minutes = Math.floor((safeSeconds % 3600) / 60)
  const seconds = safeSeconds % 60

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
}
