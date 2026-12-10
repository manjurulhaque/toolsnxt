"use client"

import { useState, useSyncExternalStore } from "react"
import { DateField, NumberField } from "@/components/form-controls"
import { ActionButton, InfoBox, PanelHeader, SummaryTile, ToolPanel } from "@/components/tool-page"
import {
  calculatePregnancyDates, defaultCycleLength, maxCycleLength, minCycleLength,
  type PregnancyEstimate,
} from "./pregnancy-dates"

function getToday() {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}

function subscribeToToday(onChange: () => void) {
  const timer = window.setInterval(onChange, 30_000)
  window.addEventListener("focus", onChange)
  return () => {
    window.clearInterval(timer)
    window.removeEventListener("focus", onChange)
  }
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "long", timeZone: "UTC" })
    .format(new Date(`${date}T00:00:00.000Z`))
}

function plural(value: number, unit: string) {
  return `${value} ${value === 1 ? unit : `${unit}s`}`
}

export function PregnancyDueDateTool() {
  const [lastPeriod, setLastPeriod] = useState("")
  const [cycleInput, setCycleInput] = useState("")
  const today = useSyncExternalStore(subscribeToToday, getToday, () => null)
  const result = lastPeriod && today ? calculatePregnancyDates(lastPeriod, cycleInput, today) : null

  return (
    <>
      <ToolPanel>
        <PanelHeader eyebrow="Dates" title="Enter your cycle dates" />
        <div className="mt-5 grid gap-5">
          <DateField
            id="pregnancy-last-period"
            label="First day of your last period"
            value={lastPeriod}
            onChange={setLastPeriod}
          />
          <div>
            <NumberField
              id="pregnancy-cycle-length"
              label="Usual cycle length (optional)"
              value={cycleInput}
              onChange={setCycleInput}
              min={String(minCycleLength)}
              max={String(maxCycleLength)}
              suffix="days"
            />
            <p className="mt-2 text-sm leading-6 text-[var(--ink-700)]">
              Count from the first day of one period to the first day of the next. Leave this blank to use
              a {defaultCycleLength}-day cycle. Adjustments use regular cycles of {minCycleLength}–{maxCycleLength} days.
            </p>
          </div>
        </div>

        <div className="mt-5">
          <ActionButton variant="secondary" disabled={!lastPeriod && !cycleInput} onClick={() => {
            setLastPeriod("")
            setCycleInput("")
          }}>
            Reset dates
          </ActionButton>
        </div>
      </ToolPanel>

      <ToolPanel className="min-w-0">
        <PanelHeader eyebrow="Result" title="Estimated due date" />
        {result?.estimate ? (
          <EstimateDetails estimate={result.estimate} />
        ) : (
          <InfoBox className="mt-5">
            <p role="status">{result?.error ?? "Enter the first day of your last period to see an estimate."}</p>
          </InfoBox>
        )}
        <p className="mt-4 text-sm leading-6 text-[var(--ink-700)]">
          Use the due date your clinician or midwife gives you for decisions about your care.
        </p>
      </ToolPanel>
    </>
  )
}

function EstimateDetails({ estimate }: { estimate: PregnancyEstimate }) {
  const { dueDate, asOfDate, cycleLength, gestationalAge, daysUntilDueDate } = estimate
  const countdown = daysUntilDueDate === 0
    ? "Estimated due date is today"
    : daysUntilDueDate > 0
      ? `${plural(daysUntilDueDate, "day")} until the estimate`
      : `${plural(-daysUntilDueDate, "day")} past the estimate`

  return (
    <div className="mt-5">
      <div className="rounded-2xl border border-[var(--accent-rust)]/20 bg-[var(--page-cream)] px-5 py-6">
        <p role="status" aria-atomic="true" className="text-3xl font-semibold text-[var(--ink-900)] sm:text-4xl">
          <time dateTime={dueDate}>{formatDate(dueDate)}</time>
        </p>
        <p className="mt-3 text-sm text-[var(--ink-700)]">Based on a {cycleLength}-day cycle.</p>
      </div>
      {gestationalAge ? (
        <>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <SummaryTile label="Completed weeks" value={gestationalAge.weeks} />
            <SummaryTile label="Extra days" value={gestationalAge.days} />
          </div>
          <p className="mt-3 text-sm leading-6 text-[var(--ink-700)]">
            Estimated pregnancy age as of <time dateTime={asOfDate}>{formatDate(asOfDate)}</time>.
            {" "}{countdown}.
          </p>
        </>
      ) : (
        <p className="mt-4 text-sm leading-6 text-[var(--ink-700)]">
          {daysUntilDueDate > 0
            ? "The cycle adjustment places the estimated start of pregnancy dating after today. Pregnancy weeks and days are unavailable."
            : "These dates put today's pregnancy age estimate beyond 42 weeks. Check the date you entered and discuss your dating with your maternity care team."}
        </p>
      )}
    </div>
  )
}
