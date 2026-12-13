"use client"

import { useState, useSyncExternalStore } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { ToolNumberField } from "@/components/tools/number-field"
import { ToolActions, ToolDetails, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { FormField, Input } from "@/components/ui/field"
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
  const estimate = result?.estimate
  const invalidDate = result?.invalidField === "lastPeriod"
  const invalidCycle = result?.invalidField === "cycleLength"
  const feedbackId = "pregnancy-result-feedback"
  const cycleHelpId = "pregnancy-cycle-help"

  return (
    <ToolWorkspace
      settings={
        <ToolSettings title="Enter your cycle dates">
          <FormField
            id="pregnancy-last-period"
            label="First day of your last period"
            describedBy={invalidDate ? feedbackId : undefined}
            renderControl={(attributes) => (
              <Input
                {...attributes}
                aria-invalid={invalidDate || undefined}
                type="date"
                value={lastPeriod}
                onChange={(event) => setLastPeriod(event.currentTarget.value)}
              />
            )}
          />
          <Stack gap={2}>
            <ToolNumberField
              id="pregnancy-cycle-length"
              label="Usual cycle length (optional)"
              value={cycleInput}
              onChange={setCycleInput}
              min={minCycleLength}
              max={maxCycleLength}
              step={1}
              suffix="days"
              aria-invalid={invalidCycle || undefined}
              aria-describedby={invalidCycle ? cycleHelpId + " " + feedbackId : cycleHelpId}
            />
            <p id={cycleHelpId} className="text-mds-body-sm text-mds-muted-foreground">
              Count from the first day of one period to the first day of the next. Leave this blank to use
              a {defaultCycleLength}-day cycle. Adjustments use regular cycles of {minCycleLength}–{maxCycleLength} days.
            </p>
          </Stack>
          <ToolActions>
            <Button variant="secondary" disabled={!lastPeriod && !cycleInput} onClick={() => {
              setLastPeriod("")
              setCycleInput("")
            }}>
              Reset dates
            </Button>
          </ToolActions>
        </ToolSettings>
      }
    >
      <ToolResult title="Estimated due date">
        <Stack>
          <output aria-atomic="true" className="block rounded-mds-md bg-mds-secondary p-mds-4 text-mds-secondary-foreground">
            {estimate ? (
              <>
                <time dateTime={estimate.dueDate} className="block wrap-anywhere text-mds-h1">{formatDate(estimate.dueDate)}</time>
                <span className="mt-mds-2 block text-mds-body-sm">Based on a {estimate.cycleLength}-day cycle.</span>
              </>
            ) : (
              <span id={feedbackId} className="text-mds-body-sm">
                {result?.error ?? "Enter the first day of your last period to see an estimate."}
              </span>
            )}
          </output>
          {estimate ? <EstimateDetails estimate={estimate} /> : null}
          <p className="text-mds-body-sm text-mds-muted-foreground">
            Use the due date your clinician or midwife gives you for decisions about your care.
          </p>
        </Stack>
      </ToolResult>
    </ToolWorkspace>
  )
}

function EstimateDetails({ estimate }: { estimate: PregnancyEstimate }) {
  const { asOfDate, gestationalAge, daysUntilDueDate } = estimate
  if (!gestationalAge) {
    return (
      <p className="text-mds-body-sm text-mds-muted-foreground">
        {daysUntilDueDate > 0
          ? "The cycle adjustment places the estimated start of pregnancy dating after today. Pregnancy weeks and days are unavailable."
          : "These dates put today's pregnancy age estimate beyond 42 weeks. Check the date you entered and discuss your dating with your maternity care team."}
      </p>
    )
  }
  const countdown = daysUntilDueDate === 0
    ? "Estimated due date is today"
    : daysUntilDueDate > 0
      ? `${plural(daysUntilDueDate, "day")} until the estimate`
      : `${plural(-daysUntilDueDate, "day")} past the estimate`

  return (
    <>
      <ToolDetails details={[
        { label: "Completed weeks", value: String(gestationalAge.weeks) },
        { label: "Extra days", value: String(gestationalAge.days) },
      ]} />
      <p className="text-mds-body-sm text-mds-muted-foreground">
        Estimated pregnancy age as of <time dateTime={asOfDate}>{formatDate(asOfDate)}</time>.
        {" "}{countdown}.
      </p>
    </>
  )
}
