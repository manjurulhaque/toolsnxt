"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { TimerDisplay } from "@/components/tools/timer-display"
import { ToolActions, ToolDetails, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { SITE_TITLE } from "@/lib/site"

type TimerMode = "focus" | "shortBreak" | "longBreak"

const modes = {
  focus: { label: "Focus", minutes: 25, tone: "primary" },
  shortBreak: { label: "Short Break", minutes: 5, tone: "warning" },
  longBreak: { label: "Long Break", minutes: 15, tone: "neutral" },
} as const

export function PomodoroTool() {
  const [mode, setMode] = useState<TimerMode>("focus")
  const [secondsLeft, setSecondsLeft] = useState(modes.focus.minutes * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [completedFocus, setCompletedFocus] = useState(0)

  const totalSeconds = modes[mode].minutes * 60
  const progress = useMemo(
    () => Math.max(0, Math.min(1, (totalSeconds - secondsLeft) / totalSeconds)),
    [secondsLeft, totalSeconds],
  )

  const switchMode = useCallback((nextMode: TimerMode) => {
    setMode(nextMode)
    setSecondsLeft(modes[nextMode].minutes * 60)
    setIsRunning(false)
  }, [])

  const handleSessionComplete = useCallback(() => {
    if (mode === "focus") {
      setCompletedFocus((currentFocusCount) => {
        const nextCompletedFocus = currentFocusCount + 1
        switchMode(nextCompletedFocus % 4 === 0 ? "longBreak" : "shortBreak")
        return nextCompletedFocus
      })
      return
    }

    switchMode("focus")
  }, [mode, switchMode])

  useEffect(() => {
    if (!isRunning) {
      return
    }

    const interval = window.setInterval(() => {
      setSecondsLeft((currentSeconds) => {
        if (currentSeconds <= 1) {
          window.clearInterval(interval)
          setIsRunning(false)
          handleSessionComplete()
          return 0
        }

        return currentSeconds - 1
      })
    }, 1000)

    return () => window.clearInterval(interval)
  }, [handleSessionComplete, isRunning])

  useEffect(() => {
    document.title = `${formatTime(secondsLeft)} - ${modes[mode].label}`

    return () => {
      document.title = SITE_TITLE
    }
  }, [mode, secondsLeft])

  function resetTimer() {
    setSecondsLeft(totalSeconds)
    setIsRunning(false)
  }

  return (
    <ToolWorkspace settings={(
      <ToolSettings title="Session mode">
        <ToolActions role="group" aria-label="Pomodoro modes">
          {(Object.keys(modes) as TimerMode[]).map((timerMode) => (
            <Button
              key={timerMode}
              variant={mode === timerMode ? "primary" : "secondary"}
              aria-pressed={mode === timerMode}
              onClick={() => switchMode(timerMode)}
            >
              {modes[timerMode].label}
            </Button>
          ))}
        </ToolActions>
        <ToolDetails details={[
          { label: "Focus Done", value: String(completedFocus) },
          { label: "Round", value: String((completedFocus % 4) + 1) },
          { label: "Next Long Break", value: String(4 - (completedFocus % 4)) },
        ]} />
      </ToolSettings>
    )}>
      <ToolResult title="Timer">
        <Stack>
          <TimerDisplay
            label="Time remaining"
            value={formatTime(secondsLeft)}
            status={modes[mode].label}
            sweep={progress * 360}
            tone={modes[mode].tone}
          />
          <ToolActions>
            <Button onClick={() => setIsRunning((current) => !current)}>{isRunning ? "Pause" : "Start"}</Button>
            <Button variant="secondary" onClick={resetTimer}>Reset</Button>
          </ToolActions>
          <p className="text-mds-body-sm text-mds-muted-foreground">
            {isRunning ? "Timer is running." : "Ready when you are."}
          </p>
        </Stack>
      </ToolResult>
    </ToolWorkspace>
  )
}

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
}
