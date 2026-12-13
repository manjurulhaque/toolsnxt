"use client"

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from "react"
import { createPortal } from "react-dom"
import { Grid, Stack } from "@/components/layout/layout-primitives"
import { ToolNumberField } from "@/components/tools/number-field"
import { ToolActions, ToolDetails, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Alert } from "@/components/ui/feedback"
import { FormField, Input, Textarea } from "@/components/ui/field"
import { Card } from "@/components/ui/surface"
import { PressureTrend } from "./pressure-trend"
import { getReadingSnapshot, getServerReadingSnapshot, subscribeToReadings, withReadingLock, writeReadingSnapshot } from "./reading-storage"
import { decodeReadings, isPositiveInteger, localDateTime, summarizeWeek, type Reading } from "./readings"
import styles from "./print-report.module.css"

type Draft = { time: string; systolic: string; diastolic: string; pulse: string; notes: string }
type ReadingActions = { edit: (reading: Reading) => void; remove: (reading: Reading) => void; disabled: boolean }

const displayTime = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" })
const displayDate = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" })
const printTimeZone = new Intl.DateTimeFormat().resolvedOptions().timeZone
const averageFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 })

function freshDraft(): Draft {
  return { time: localDateTime(new Date()), systolic: "", diastolic: "", pulse: "", notes: "" }
}

export function BloodPressureLogTool() {
  const snapshot = useSyncExternalStore(subscribeToReadings, getReadingSnapshot, getServerReadingSnapshot)
  return snapshot === undefined ? (
    <Card><p role="status" className="text-mds-body-sm">Opening your local log…</p></Card>
  ) : <LogWorkspace snapshot={snapshot} />
}

function LogWorkspace({ snapshot }: { snapshot: string | null | false }) {
  const [sessionReadings, setSessionReadings] = useState<Reading[] | null>(null)
  const [draft, setDraft] = useState(freshDraft)
  const [editing, setEditing] = useState<Reading | null>(null)
  const [today, setToday] = useState(() => new Date())
  const [isWriting, setIsWriting] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [storageError, setStorageError] = useState("")
  const writing = useRef(false)
  const dateInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const update = () => setToday(new Date())
    const interval = window.setInterval(update, 60_000)
    window.addEventListener("focus", update)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener("focus", update)
    }
  }, [])

  const savedReadings = useMemo(() => decodeReadings(snapshot), [snapshot])
  const readings = useMemo(() => [...(sessionReadings ?? savedReadings ?? [])].sort((a, b) => b.time - a.time), [savedReadings, sessionReadings])
  const week = useMemo(() => summarizeWeek(readings, today), [readings, today])
  const period = `${displayDate.format(week.days[0].date)} – ${displayDate.format(week.days[6].date)}`
  const average = week.average
  const usingTemporaryLog = sessionReadings !== null || savedReadings === null

  function resetForm() {
    setEditing(null)
    setDraft(freshDraft())
    setError("")
  }

  async function changeReadings(
    update: (current: Reading[]) => Reading[],
    successMessage: string,
    afterUpdate?: () => void,
    clear = false,
  ) {
    if (writing.current) return
    writing.current = true
    setIsWriting(true)
    setMessage("")
    setError("")
    try {
      await withReadingLock(() => {
        const latest = decodeReadings(getReadingSnapshot())
        const next = update(sessionReadings ?? latest ?? readings)
        try {
          if (!clear && (sessionReadings !== null || latest === null)) throw new Error("Temporary log")
          writeReadingSnapshot(next.length ? JSON.stringify(next) : null)
          if (clear) setSessionReadings(null)
          setStorageError("")
        } catch {
          setSessionReadings(next)
          setStorageError(clear ? "The tab’s log was cleared. Browser storage could not be cleared." : "")
        }
      })
      setToday(new Date())
      setMessage(successMessage)
      afterUpdate?.()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not update the log.")
    } finally {
      writing.current = false
      setIsWriting(false)
    }
  }

  function saveReading(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const enteredTime = new Date(draft.time)
    const time = editing && draft.time === localDateTime(new Date(editing.time)) ? editing.time : enteredTime.getTime()
    if (!Number.isFinite(time) || localDateTime(enteredTime) !== draft.time || time > Date.now()) {
      setError("Enter a valid reading date and time. The time must be now or earlier.")
      return
    }

    const systolic = Number(draft.systolic)
    const diastolic = Number(draft.diastolic)
    const pulse = draft.pulse === "" ? null : Number(draft.pulse)
    if (!isPositiveInteger(systolic) || !isPositiveInteger(diastolic) || (pulse !== null && !isPositiveInteger(pulse))) {
      setError("Enter positive whole numbers for blood pressure and for pulse if you have it.")
      return
    }

    const reading: Reading = { id: editing?.id ?? crypto.randomUUID(), time, systolic, diastolic, pulse, notes: draft.notes.trim() }
    void changeReadings((current) => {
      if (!editing) return [...current, reading]
      if (!current.some(({ id }) => id === editing.id)) {
        throw new Error("This reading was removed in another tab. Cancel the edit to add it as a new reading.")
      }
      return current.map((item) => item.id === editing.id ? reading : item)
    }, editing ? "Reading updated." : "Reading added.", resetForm)
  }

  const actions: ReadingActions = {
    disabled: isWriting,
    edit(reading) {
      setEditing(reading)
      setDraft({
        time: localDateTime(new Date(reading.time)), systolic: String(reading.systolic),
        diastolic: String(reading.diastolic), pulse: reading.pulse === null ? "" : String(reading.pulse),
        notes: reading.notes,
      })
      setError("")
      dateInput.current?.focus()
    },
    remove(reading) {
      void changeReadings(
        (current) => current.filter(({ id }) => id !== reading.id),
        "Reading removed.",
        editing?.id === reading.id ? resetForm : undefined,
      )
    },
  }

  return (
    <Stack>
      <ToolWorkspace
        settings={
          <ToolSettings title={editing ? "Edit reading" : "Add a reading"}>
            <form onSubmit={saveReading}>
              <fieldset disabled={isWriting} className="grid min-w-0 gap-mds-4">
                <legend className="sr-only">Blood pressure measurements</legend>
                <FormField
                  id="bp-reading-time"
                  label="Date and time"
                  renderControl={(attributes) => (
                    <Input
                      {...attributes}
                      ref={dateInput}
                      type="datetime-local"
                      required
                      value={draft.time}
                      onChange={(event) => setDraft({ ...draft, time: event.currentTarget.value })}
                    />
                  )}
                />
                <Grid gap={3} tabletColumns={2}>
                  <ToolNumberField
                    id="bp-systolic"
                    label="Systolic (mmHg)"
                    min={1}
                    step={1}
                    inputMode="numeric"
                    required
                    value={draft.systolic}
                    onChange={(systolic) => setDraft({ ...draft, systolic })}
                  />
                  <ToolNumberField
                    id="bp-diastolic"
                    label="Diastolic (mmHg)"
                    min={1}
                    step={1}
                    inputMode="numeric"
                    required
                    value={draft.diastolic}
                    onChange={(diastolic) => setDraft({ ...draft, diastolic })}
                  />
                </Grid>
                <ToolNumberField
                  id="bp-pulse"
                  label="Pulse (bpm, optional)"
                  min={1}
                  step={1}
                  inputMode="numeric"
                  value={draft.pulse}
                  onChange={(pulse) => setDraft({ ...draft, pulse })}
                />
                <FormField
                  id="bp-notes"
                  label="Notes (optional)"
                  renderControl={(attributes) => (
                    <Textarea
                      {...attributes}
                      rows={2}
                      value={draft.notes}
                      onChange={(event) => setDraft({ ...draft, notes: event.currentTarget.value })}
                    />
                  )}
                />
                <ToolActions gap={2}>
                  <Button type="submit">{editing ? "Save changes" : "Save reading"}</Button>
                  {editing ? <Button variant="secondary" onClick={resetForm}>Cancel edit</Button> : null}
                </ToolActions>
              </fieldset>
              <p role="status" className="not-empty:mt-mds-3 text-mds-body-sm text-mds-muted-foreground">{message}</p>
            </form>
            {error ? <Alert tone="error" announce="assertive">{error}</Alert> : null}
            {usingTemporaryLog ? (
              <Alert tone="warning" announce="assertive">
                {storageError || "Browser storage is unavailable. Changes will only last in this tab."}
              </Alert>
            ) : null}
          </ToolSettings>
        }
      >
        <ToolResult
          title="Last 7 days"
          description={`${period} · ${week.count} ${week.count === 1 ? "reading" : "readings"}`}
        >
          {average ? (
            <Stack>
              <ToolDetails details={[
                { label: "Average pressure", value: `${averageFormat.format(average.systolic)} / ${averageFormat.format(average.diastolic)} mmHg` },
                { label: "Average pulse", value: average.pulse === null ? "—" : `${averageFormat.format(average.pulse)} bpm` },
              ]} />
              <PressureTrend days={week.days} />
            </Stack>
          ) : (
            <p className="rounded-mds-md bg-mds-muted p-mds-4 text-mds-body-sm text-mds-muted-foreground">
              Add a reading from the last seven days to see your averages and trend.
            </p>
          )}
        </ToolResult>
      </ToolWorkspace>

      <ToolResult
        title="Saved readings"
        description={readings.length + (readings.length === 1 ? " reading" : " readings")}
        actions={readings.length ? (
          <ToolActions gap={2}>
            <Button onClick={() => window.print()} disabled={isWriting}>Print summary</Button>
            <Button variant="secondary" disabled={isWriting} onClick={() => {
              if (window.confirm("Delete all blood pressure readings from this browser?")) {
                void changeReadings(() => [], "Log cleared.", resetForm, true)
              }
            }}>
              Clear log
            </Button>
          </ToolActions>
        ) : null}
      >
        {readings.length ? (
          <ReadingTable readings={readings} actions={actions} />
        ) : <p className="text-mds-body-sm text-mds-muted-foreground">Your readings will appear here.</p>}
      </ToolResult>

      {createPortal(
        <section className={styles.printReport} aria-label="Printable blood pressure summary">
          <h1>Blood Pressure Log</h1>
          <p>Times shown in {printTimeZone}.</p>
          <h2>Last 7 days</h2>
          <p>{period} · {week.count} {week.count === 1 ? "reading" : "readings"}</p>
          {average ? (
            <p>
              Average pressure {averageFormat.format(average.systolic)} / {averageFormat.format(average.diastolic)} mmHg
              {average.pulse === null ? "" : ` · Average pulse ${averageFormat.format(average.pulse)} bpm`}
            </p>
          ) : null}
          <h2>Reading history</h2>
          {readings.length ? <ReadingTable readings={readings} /> : <p>No readings recorded.</p>}
        </section>,
        document.body,
      )}
    </Stack>
  )
}

function ReadingTable({ readings, actions }: { readings: Reading[]; actions?: ReadingActions }) {
  const hasNotes = readings.some(({ notes }) => notes)
  const cellClass = actions ? "px-mds-3 py-mds-2" : "px-2 py-2"
  const scrollRegion = actions ? { role: "region", "aria-label": "Saved blood pressure readings table", tabIndex: 0 } : undefined
  return (
    <div {...scrollRegion} className={actions ? "overflow-x-auto rounded-mds-md border border-mds-border" : "mt-4 overflow-x-auto"}>
      <table className={actions ? "w-full min-w-max text-left text-mds-body-sm" : "w-full text-left text-sm"}>
        <caption className="sr-only">Blood pressure readings, most recent first</caption>
        <thead>
          <tr className={actions ? "border-b border-mds-border bg-mds-secondary text-mds-secondary-foreground" : "border-b border-[var(--ink-900)]/15"}>
            <th scope="col" className={cellClass}>Date and time</th>
            <th scope="col" className={cellClass}>Systolic (mmHg)</th>
            <th scope="col" className={cellClass}>Diastolic (mmHg)</th>
            <th scope="col" className={cellClass}>Pulse (bpm)</th>
            {hasNotes ? <th scope="col" className={cellClass}>Notes</th> : null}
            {actions ? <th scope="col" className={cellClass}>Actions</th> : null}
          </tr>
        </thead>
        <tbody>
          {readings.map((reading) => {
            const timestamp = displayTime.format(reading.time)
            return (
              <tr key={reading.id} className={actions ? "border-b border-mds-border align-top last:border-0" : "border-b border-[var(--ink-900)]/8 align-top last:border-0"}>
                <td className={cellClass}><time dateTime={new Date(reading.time).toISOString()}>{timestamp}</time></td>
                <td className={cellClass + " tabular-nums"}>{reading.systolic}</td>
                <td className={cellClass + " tabular-nums"}>{reading.diastolic}</td>
                <td className={cellClass + " tabular-nums"}>{reading.pulse ?? "—"}</td>
                {hasNotes ? <td className={cellClass + " max-w-64 whitespace-pre-wrap wrap-anywhere"}>{reading.notes || "—"}</td> : null}
                {actions ? (
                  <td className={cellClass}>
                    <ToolActions gap={2} wrap={false}>
                      <Button variant="secondary" size="small" disabled={actions.disabled}
                        aria-label={"Edit reading from " + timestamp} onClick={() => actions.edit(reading)}>Edit</Button>
                      <Button variant="secondary" size="small" disabled={actions.disabled}
                        aria-label={"Remove reading from " + timestamp} onClick={() => actions.remove(reading)}>Remove</Button>
                    </ToolActions>
                  </td>
                ) : null}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
