"use client"

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from "react"
import { createPortal } from "react-dom"
import { ActionButton, PanelHeader, SummaryTile, ToolPanel } from "@/components/tool-page"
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
const inputClass = "mt-2 block w-full min-w-0 rounded-xl border border-[var(--ink-900)]/10 bg-[var(--page-cream)] px-3 py-2.5 text-base focus:border-[var(--accent-rust)]"

function freshDraft(): Draft {
  return { time: localDateTime(new Date()), systolic: "", diastolic: "", pulse: "", notes: "" }
}

export function BloodPressureLogTool() {
  const snapshot = useSyncExternalStore(subscribeToReadings, getReadingSnapshot, getServerReadingSnapshot)
  return snapshot === undefined ? (
    <ToolPanel className="lg:col-span-2"><p role="status" className="text-sm">Opening your local log…</p></ToolPanel>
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
    <>
      <ToolPanel className="min-w-0">
        <PanelHeader eyebrow="Reading" title={editing ? "Edit reading" : "Add a reading"} />
        <form className="mt-4" onSubmit={saveReading}>
          <fieldset disabled={isWriting} className="grid gap-4">
            <legend className="sr-only">Blood pressure measurements</legend>
            <label className="min-w-0 text-sm font-semibold">
              Date and time
              <input ref={dateInput} type="datetime-local" required value={draft.time} className={inputClass}
                onChange={(event) => setDraft({ ...draft, time: event.currentTarget.value })} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="min-w-0 text-sm font-semibold">
                Systolic <span className="font-normal">(mmHg)</span>
                <input type="number" min="1" step="1" inputMode="numeric" required value={draft.systolic} className={inputClass}
                  onChange={(event) => setDraft({ ...draft, systolic: event.currentTarget.value })} />
              </label>
              <label className="min-w-0 text-sm font-semibold">
                Diastolic <span className="font-normal">(mmHg)</span>
                <input type="number" min="1" step="1" inputMode="numeric" required value={draft.diastolic} className={inputClass}
                  onChange={(event) => setDraft({ ...draft, diastolic: event.currentTarget.value })} />
              </label>
            </div>
            <label className="text-sm font-semibold">
              Pulse <span className="font-normal">(bpm, optional)</span>
              <input type="number" min="1" step="1" inputMode="numeric" value={draft.pulse} className={inputClass}
                onChange={(event) => setDraft({ ...draft, pulse: event.currentTarget.value })} />
            </label>
            <label className="text-sm font-semibold">
              Notes <span className="font-normal">(optional)</span>
              <textarea rows={2} value={draft.notes} className={inputClass}
                onChange={(event) => setDraft({ ...draft, notes: event.currentTarget.value })} />
            </label>
            <div className="flex flex-wrap gap-2">
              <button type="submit" className="rounded-full bg-[var(--ink-900)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--ink-800)] disabled:opacity-50">
                {editing ? "Save changes" : "Save reading"}
              </button>
              {editing ? <ActionButton variant="secondary" onClick={resetForm}>Cancel edit</ActionButton> : null}
            </div>
          </fieldset>
        </form>
        {error ? <p role="alert" className="mt-3 text-sm text-red-800">{error}</p> : null}
        <p role="status" className="mt-3 text-sm text-[var(--ink-700)]">{message}</p>
        {usingTemporaryLog ? (
          <p role="alert" className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-950">
            {storageError || "Browser storage is unavailable. Changes will only last in this tab."}
          </p>
        ) : null}
      </ToolPanel>

      <ToolPanel className="min-w-0">
        <PanelHeader eyebrow="Trend" title="Last 7 days" />
        <p className="mt-2 text-sm text-[var(--ink-700)]">{period} · {week.count} {week.count === 1 ? "reading" : "readings"}</p>
        {average ? (
          <>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <SummaryTile label="Average pressure" value={`${averageFormat.format(average.systolic)} / ${averageFormat.format(average.diastolic)} mmHg`} />
              <SummaryTile label="Average pulse" value={average.pulse === null ? "—" : `${averageFormat.format(average.pulse)} bpm`} />
            </div>
            <PressureTrend days={week.days} />
          </>
        ) : (
          <p className="mt-4 rounded-xl bg-[var(--page-cream)] p-4 text-sm text-[var(--ink-700)]">
            Add a reading from the last seven days to see your averages and trend.
          </p>
        )}
      </ToolPanel>

      <ToolPanel className="min-w-0 lg:col-span-2">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <PanelHeader eyebrow="History" title="Saved readings" badge={`${readings.length} ${readings.length === 1 ? "reading" : "readings"}`} />
          {readings.length ? (
            <div className="flex flex-wrap gap-2">
              <ActionButton onClick={() => window.print()} disabled={isWriting}>Print summary</ActionButton>
              <ActionButton variant="secondary" disabled={isWriting} onClick={() => {
                if (window.confirm("Delete all blood pressure readings from this browser?")) {
                  void changeReadings(() => [], "Log cleared.", resetForm, true)
                }
              }}>
                Clear log
              </ActionButton>
            </div>
          ) : null}
        </div>
        {readings.length ? (
          <ReadingTable readings={readings} actions={actions} />
        ) : <p className="mt-4 text-sm text-[var(--ink-700)]">Your readings will appear here.</p>}
      </ToolPanel>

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
    </>
  )
}

function ReadingTable({ readings, actions }: { readings: Reading[]; actions?: ReadingActions }) {
  const hasNotes = readings.some(({ notes }) => notes)
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Blood pressure readings, most recent first</caption>
        <thead>
          <tr className="border-b border-[var(--ink-900)]/15">
            <th scope="col" className="px-2 py-2">Date and time</th>
            <th scope="col" className="px-2 py-2">Systolic (mmHg)</th>
            <th scope="col" className="px-2 py-2">Diastolic (mmHg)</th>
            <th scope="col" className="px-2 py-2">Pulse (bpm)</th>
            {hasNotes ? <th scope="col" className="px-2 py-2">Notes</th> : null}
            {actions ? <th scope="col" className="px-2 py-2">Actions</th> : null}
          </tr>
        </thead>
        <tbody>
          {readings.map((reading) => {
            const timestamp = displayTime.format(reading.time)
            return (
              <tr key={reading.id} className="border-b border-[var(--ink-900)]/8 align-top last:border-0">
                <td className="px-2 py-2"><time dateTime={new Date(reading.time).toISOString()}>{timestamp}</time></td>
                <td className="px-2 py-2 tabular-nums">{reading.systolic}</td>
                <td className="px-2 py-2 tabular-nums">{reading.diastolic}</td>
                <td className="px-2 py-2 tabular-nums">{reading.pulse ?? "—"}</td>
                {hasNotes ? <td className="max-w-64 px-2 py-2 whitespace-pre-wrap wrap-anywhere">{reading.notes || "—"}</td> : null}
                {actions ? (
                  <td className="px-2 py-2 whitespace-nowrap">
                    <button type="button" className="mr-3 font-semibold hover:underline disabled:opacity-50" disabled={actions.disabled}
                      aria-label={`Edit reading from ${timestamp}`} onClick={() => actions.edit(reading)}>Edit</button>
                    <button type="button" className="font-semibold text-[var(--accent-rust)] hover:underline disabled:opacity-50" disabled={actions.disabled}
                      aria-label={`Remove reading from ${timestamp}`} onClick={() => actions.remove(reading)}>Remove</button>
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
