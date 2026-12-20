"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Grid, Stack } from "@/components/layout/layout-primitives"
import { TimerDisplay } from "@/components/tools/timer-display"
import { ToolActions, ToolDetails, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { FormField, Input } from "@/components/ui/field"
import { SITE_TITLE } from "@/lib/site"

type Phase = "work" | "rest"

type Preset = {
  label: string
  workSeconds: number
  restSeconds: number
  rounds: number
}

const presets: Preset[] = [
  { label: "Tabata", workSeconds: 20, restSeconds: 10, rounds: 8 },
  { label: "HIIT", workSeconds: 45, restSeconds: 15, rounds: 10 },
  { label: "Stretch", workSeconds: 30, restSeconds: 10, rounds: 6 },
  { label: "Boxing", workSeconds: 180, restSeconds: 60, rounds: 3 },
]

export function IntervalTimerTool() {
  const [workMinutes, setWorkMinutes] = useState("0")
  const [workSecondsInput, setWorkSecondsInput] = useState("45")
  const [restMinutes, setRestMinutes] = useState("0")
  const [restSecondsInput, setRestSecondsInput] = useState("15")
  const [roundsInput, setRoundsInput] = useState("10")
  const [phase, setPhase] = useState<Phase>("work")
  const [round, setRound] = useState(1)
  const [secondsLeft, setSecondsLeft] = useState(45)
  const [isRunning, setIsRunning] = useState(false)
  const [completedRounds, setCompletedRounds] = useState(0)

  const workSeconds = useMemo(
    () => parseDuration(workMinutes, workSecondsInput),
    [workMinutes, workSecondsInput],
  )
  const restSeconds = useMemo(
    () => parseDuration(restMinutes, restSecondsInput),
    [restMinutes, restSecondsInput],
  )
  const totalRounds = Math.max(1, parseUnit(roundsInput))
  const currentPhaseTotal = phase === "work" ? workSeconds : restSeconds
  const progress = currentPhaseTotal > 0 ? (currentPhaseTotal - secondsLeft) / currentPhaseTotal : 0
  const isComplete = completedRounds >= totalRounds && secondsLeft === 0

  const advancePhase = useCallback(() => {
    if (phase === "work" && restSeconds > 0) {
      setPhase("rest")
      setSecondsLeft(restSeconds)
      return
    }

    if (round >= totalRounds) {
      setCompletedRounds(totalRounds)
      setSecondsLeft(0)
      setIsRunning(false)
      return
    }

    setCompletedRounds((current) => Math.min(totalRounds, current + 1))
    setRound((currentRound) => currentRound + 1)
    setPhase("work")
    setSecondsLeft(workSeconds)
  }, [phase, restSeconds, round, totalRounds, workSeconds])

  useEffect(() => {
    if (!isRunning) {
      return
    }

    const interval = window.setInterval(() => {
      setSecondsLeft((currentSeconds) => {
        if (currentSeconds > 1) {
          return currentSeconds - 1
        }

        advancePhase()
        return 0
      })
    }, 1000)

    return () => window.clearInterval(interval)
  }, [advancePhase, isRunning])

  useEffect(() => {
    document.title = `${formatTime(secondsLeft)} - Interval Timer`

    return () => {
      document.title = SITE_TITLE
    }
  }, [secondsLeft])

  function applySettings() {
    setIsRunning(false)
    setPhase("work")
    setRound(1)
    setCompletedRounds(0)
    setSecondsLeft(workSeconds)
  }

  function applyPreset(preset: Preset) {
    const workParts = splitDuration(preset.workSeconds)
    const restParts = splitDuration(preset.restSeconds)

    setWorkMinutes(String(workParts.minutes))
    setWorkSecondsInput(String(workParts.seconds))
    setRestMinutes(String(restParts.minutes))
    setRestSecondsInput(String(restParts.seconds))
    setRoundsInput(String(preset.rounds))
    setIsRunning(false)
    setPhase("work")
    setRound(1)
    setCompletedRounds(0)
    setSecondsLeft(preset.workSeconds)
  }

  function toggleTimer() {
    if (isComplete) {
      applySettings()
      setIsRunning(true)
      return
    }

    if (secondsLeft <= 0) {
      setSecondsLeft(workSeconds)
      setPhase("work")
      setRound(1)
      setCompletedRounds(0)
    }

    setIsRunning((current) => !current)
  }

  function resetTimer() {
    setIsRunning(false)
    setPhase("work")
    setRound(1)
    setCompletedRounds(0)
    setSecondsLeft(workSeconds)
  }

  function skipPhase() {
    if (isComplete) {
      return
    }

    advancePhase()
  }

  const phaseLabel = isComplete ? "Finished" : phase === "work" ? "Work" : "Rest"

  return (
    <ToolWorkspace settings={(
      <ToolSettings title="Intervals">
        <ToolActions role="group" aria-label="Interval timer presets">
          {presets.map((preset) => (
            <Button key={preset.label} variant="secondary" onClick={() => applyPreset(preset)}>
              {preset.label}
            </Button>
          ))}
        </ToolActions>
        <Grid gap={3} tabletColumns={2}>
          <DurationFields
            label="Work"
            minutesId="work-minutes"
            secondsId="work-seconds"
            minutes={workMinutes}
            seconds={workSecondsInput}
            onMinutesChange={setWorkMinutes}
            onSecondsChange={setWorkSecondsInput}
          />
          <DurationFields
            label="Rest"
            minutesId="rest-minutes"
            secondsId="rest-seconds"
            minutes={restMinutes}
            seconds={restSecondsInput}
            onMinutesChange={setRestMinutes}
            onSecondsChange={setRestSecondsInput}
          />
        </Grid>
        <Grid gap={3} tabletColumns={2} className="items-end">
          <FormField
            id="interval-rounds"
            label="Rounds"
            renderControl={(attributes) => (
              <Input {...attributes} type="number" min="0" inputMode="decimal" value={roundsInput}
                onChange={(event) => setRoundsInput(event.currentTarget.value)} />
            )}
          />
          <Button onClick={applySettings} disabled={workSeconds <= 0}>Set Intervals</Button>
        </Grid>
        <ToolDetails details={[
          { label: "Work", value: formatTime(workSeconds) },
          { label: "Rest", value: formatTime(restSeconds) },
          { label: "Rounds", value: String(totalRounds) },
        ]} />
      </ToolSettings>
    )}>
      <ToolResult title="Session">
        <Stack>
          <TimerDisplay
            label={phaseLabel + ","}
            value={formatTime(secondsLeft)}
            status={phaseLabel}
            detail={"round " + Math.min(round, totalRounds) + " of " + totalRounds}
            sweep={Math.max(0, Math.min(1, progress)) * 360}
            tone={phase === "rest" ? "warning" : "primary"}
          />
          <ToolActions>
            <Button onClick={toggleTimer} disabled={workSeconds <= 0}>
              {isRunning ? "Pause" : isComplete ? "Start Again" : "Start"}
            </Button>
            <Button variant="secondary" onClick={skipPhase} disabled={isComplete || workSeconds <= 0}>Skip</Button>
            <Button variant="secondary" onClick={resetTimer}>Reset</Button>
          </ToolActions>
          <ToolDetails details={[
            { label: "Completed", value: String(completedRounds) },
            { label: "Remaining", value: String(Math.max(0, totalRounds - completedRounds)) },
            { label: "Status", value: isRunning ? "Running" : isComplete ? "Done" : "Ready" },
          ]} />
        </Stack>
      </ToolResult>
    </ToolWorkspace>
  )
}

function DurationFields({
  label,
  minutesId,
  secondsId,
  minutes,
  seconds,
  onMinutesChange,
  onSecondsChange,
}: {
  label: string
  minutesId: string
  secondsId: string
  minutes: string
  seconds: string
  onMinutesChange: (value: string) => void
  onSecondsChange: (value: string) => void
}) {
  return (
    <fieldset className="min-w-0 rounded-mds-md border border-mds-border px-mds-3 pb-mds-3">
      <legend className="px-mds-1 text-mds-label">{label}</legend>
      <Grid columns={2} gap={2}>
        {([
          [minutesId, "Minutes", minutes, onMinutesChange],
          [secondsId, "Seconds", seconds, onSecondsChange],
        ] as const).map(([id, fieldLabel, value, onChange]) => (
          <FormField
            key={id}
            id={id}
            label={fieldLabel}
            renderControl={(attributes) => (
              <Input {...attributes} type="number" min="0" inputMode="decimal" value={value}
                onChange={(event) => onChange(event.currentTarget.value)} />
            )}
          />
        ))}
      </Grid>
    </fieldset>
  )
}

function parseDuration(minutes: string, seconds: string) {
  return parseUnit(minutes) * 60 + parseUnit(seconds)
}

function parseUnit(value: string) {
  const numericValue = Number(value)
  return Number.isFinite(numericValue) && numericValue > 0 ? Math.floor(numericValue) : 0
}

function splitDuration(totalSeconds: number) {
  return {
    minutes: Math.floor(totalSeconds / 60),
    seconds: totalSeconds % 60,
  }
}

function formatTime(totalSeconds: number) {
  const safeSeconds = Math.max(0, totalSeconds)
  const minutes = Math.floor(safeSeconds / 60)
  const seconds = safeSeconds % 60

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
}
