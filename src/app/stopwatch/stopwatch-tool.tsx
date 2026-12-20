"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { TimerDisplay } from "@/components/tools/timer-display"
import { ToolActions, ToolDetails, ToolResult, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/surface"
import { SITE_TITLE } from "@/lib/site"

type Lap = {
  id: number
  elapsedMs: number
  splitMs: number
}

export function StopwatchTool() {
  const [elapsedMs, setElapsedMs] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [laps, setLaps] = useState<Lap[]>([])
  const startedAtRef = useRef<number | null>(null)
  const savedElapsedRef = useRef(0)
  const startButtonRef = useRef<HTMLButtonElement>(null)

  const fastestLapId = useMemo(() => {
    if (laps.length < 2) {
      return null
    }

    return laps.reduce((fastest, lap) => (lap.splitMs < fastest.splitMs ? lap : fastest), laps[0]).id
  }, [laps])

  const slowestLapId = useMemo(() => {
    if (laps.length < 2) {
      return null
    }

    return laps.reduce((slowest, lap) => (lap.splitMs > slowest.splitMs ? lap : slowest), laps[0]).id
  }, [laps])

  useEffect(() => {
    if (!isRunning) {
      return
    }

    startedAtRef.current = performance.now()

    const frame = window.setInterval(() => {
      if (startedAtRef.current === null) {
        return
      }

      setElapsedMs(savedElapsedRef.current + performance.now() - startedAtRef.current)
    }, 33)

    return () => window.clearInterval(frame)
  }, [isRunning])

  useEffect(() => {
    document.title = `${formatStopwatch(elapsedMs)} - Stopwatch`

    return () => {
      document.title = SITE_TITLE
    }
  }, [elapsedMs])

  function toggleStopwatch() {
    if (isRunning) {
      savedElapsedRef.current = elapsedMs
      startedAtRef.current = null
      setIsRunning(false)
      return
    }

    setIsRunning(true)
  }

  function resetStopwatch() {
    setElapsedMs(0)
    setIsRunning(false)
    setLaps([])
    startedAtRef.current = null
    savedElapsedRef.current = 0
    startButtonRef.current?.focus()
  }

  function recordLap() {
    if (elapsedMs <= 0) {
      return
    }

    setLaps((currentLaps) => {
      const previousElapsed = currentLaps[0]?.elapsedMs ?? 0

      return [
        {
          id: currentLaps.length + 1,
          elapsedMs,
          splitMs: elapsedMs - previousElapsed,
        },
        ...currentLaps,
      ]
    })
  }

  return (
    <ToolWorkspace settings={(
      <ToolResult title="Elapsed time">
        <Stack>
          <TimerDisplay
            label="Elapsed time"
            value={formatStopwatch(elapsedMs)}
            status={isRunning ? "Running" : elapsedMs > 0 ? "Paused" : "Ready"}
            sweep={(elapsedMs % 60000) * 0.006}
          />
          <ToolActions>
            <Button ref={startButtonRef} onClick={toggleStopwatch}>
              {isRunning ? "Pause" : elapsedMs > 0 ? "Resume" : "Start"}
            </Button>
            <Button variant="secondary" onClick={recordLap} disabled={elapsedMs <= 0}>Lap</Button>
            <Button variant="secondary" onClick={resetStopwatch} disabled={elapsedMs <= 0 && laps.length === 0}>Reset</Button>
          </ToolActions>
        </Stack>
      </ToolResult>
    )}>
      <ToolResult title="Lap records" description="Laps stay in this tab. The newest lap appears first.">
        <Stack>
          <ToolDetails details={[
            { label: "Laps", value: String(laps.length) },
            { label: "Best Split", value: fastestLapId ? "#" + fastestLapId : "--" },
          ]} />
          {laps.length === 0 ? (
            <p className="rounded-mds-md border border-dashed border-mds-border p-mds-3 text-mds-body-sm text-mds-muted-foreground">
              No laps recorded yet.
            </p>
          ) : (
            <div role="region" aria-label="Lap times" tabIndex={0} className="max-h-72 overflow-auto rounded-mds-md border border-mds-border">
              <table className="w-full table-fixed text-left text-mds-body-sm tabular-nums">
                <caption className="sr-only">Stopwatch laps</caption>
                <thead className="sticky top-0 bg-mds-muted text-mds-muted-foreground">
                  <tr>
                    <th scope="col" className="w-1/5 px-mds-2 py-mds-2">Lap</th>
                    <th scope="col" className="w-2/5 px-mds-2 py-mds-2">Split</th>
                    <th scope="col" className="px-mds-2 py-mds-2">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {laps.map((lap) => (
                    <tr key={lap.id} className="border-t border-mds-border align-top">
                      <th scope="row" className="wrap-anywhere px-mds-2 py-mds-2">#{lap.id}</th>
                      <td className="wrap-anywhere px-mds-2 py-mds-2">
                        <span>{formatStopwatch(lap.splitMs)}</span>
                        {lap.id === fastestLapId ? (
                          <div className="mt-mds-1"><Badge tone="success">Fastest</Badge></div>
                        ) : lap.id === slowestLapId ? (
                          <div className="mt-mds-1"><Badge tone="warning">Slowest</Badge></div>
                        ) : null}
                      </td>
                      <td className="wrap-anywhere px-mds-2 py-mds-2">{formatStopwatch(lap.elapsedMs)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Stack>
      </ToolResult>
    </ToolWorkspace>
  )
}

function formatStopwatch(totalMs: number) {
  const safeMs = Math.max(0, Math.floor(totalMs))
  const minutes = Math.floor(safeMs / 60000)
  const seconds = Math.floor((safeMs % 60000) / 1000)
  const centiseconds = Math.floor((safeMs % 1000) / 10)

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(
    centiseconds,
  ).padStart(2, "0")}`
}
