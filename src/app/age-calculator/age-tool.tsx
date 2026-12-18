"use client"

import { useMemo, useState, useSyncExternalStore } from "react"
import { Grid } from "@/components/layout/layout-primitives"
import { CalculatorWorkspace } from "@/components/tools/calculator"
import { ToolActions, ToolSettings } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { FormField, Input } from "@/components/ui/field"

type DateParts = {
  year: number
  month: number
  day: number
}

type AgeResult = {
  years: number
  months: number
  days: number
  totalDays: number
  totalWeeks: number
  totalMonths: number
  nextBirthday: DateParts
  daysUntilBirthday: number
}

const subscribeToToday = () => () => {}
const getToday = () => formatDateInput(new Date())

export function AgeTool() {
  const [birthDate, setBirthDate] = useState("2000-01-01")
  const [selectedDate, setAsOfDate] = useState<string | null>(null)
  const today = useSyncExternalStore(subscribeToToday, getToday, () => "")
  const asOfDate = selectedDate ?? today

  const result = useMemo(() => calculateAge(birthDate, asOfDate), [asOfDate, birthDate])
  const invalidRange = birthDate && asOfDate && !result
  const rangeError = "Birth date must be on or before the age-on date."
  const unavailableSummary = invalidRange ? rangeError : "Enter both dates to calculate age."

  return (
    <CalculatorWorkspace
      settings={(
        <ToolSettings title="Dates" description="The calculator uses calendar dates to account for leap years and different month lengths.">
          <Grid gap={3} tabletColumns={2}>
            <FormField
              id="birth-date"
              label="Date of birth"
              error={!birthDate ? "Enter a date of birth." : invalidRange ? rangeError : undefined}
              renderControl={(attributes) => (
                <Input {...attributes} type="date" value={birthDate} onChange={(event) => setBirthDate(event.currentTarget.value)} />
              )}
            />
            <FormField
              id="as-of-date"
              label="Age on"
              error={selectedDate === "" ? "Enter an age-on date." : undefined}
              renderControl={(attributes) => (
                <Input {...attributes} type="date" value={asOfDate} onChange={(event) => setAsOfDate(event.currentTarget.value)} />
              )}
            />
          </Grid>
          <ToolActions>
            <Button onClick={() => setAsOfDate(formatDateInput(new Date()))}>Use Today</Button>
          </ToolActions>
        </ToolSettings>
      )}
      title="Exact Age"
      result={{
        label: "Age",
        value: result ? `${result.years}y ${result.months}m ${result.days}d` : "--",
        summary: result ? `Next birthday: ${formatDisplayDate(result.nextBirthday)}` : unavailableSummary,
        details: [
          { label: "Years", value: result ? String(result.years) : "--" },
          { label: "Months", value: result ? String(result.months) : "--" },
          { label: "Days", value: result ? String(result.days) : "--" },
        ],
      }}
      additionalDetails={{
        title: "Time Summary",
        details: [
          { label: "Total days", value: result ? formatNumber(result.totalDays) : "--" },
          { label: "Total weeks", value: result ? formatNumber(result.totalWeeks) : "--" },
          { label: "Completed months", value: result ? formatNumber(result.totalMonths) : "--" },
          { label: "Days until birthday", value: result ? formatNumber(result.daysUntilBirthday) : "--" },
        ],
      }}
    />
  )
}

function calculateAge(birthValue: string, asOfValue: string): AgeResult | null {
  const birthDate = parseDateInput(birthValue)
  const asOfDate = parseDateInput(asOfValue)

  if (!birthDate || !asOfDate || compareDates(birthDate, asOfDate) > 0) {
    return null
  }

  let years = asOfDate.year - birthDate.year
  let lastAnniversary = addYears(birthDate, years)

  if (compareDates(lastAnniversary, asOfDate) > 0) {
    years -= 1
    lastAnniversary = addYears(birthDate, years)
  }

  let months = 0
  while (compareDates(addMonths(lastAnniversary, months + 1), asOfDate) <= 0) {
    months += 1
  }

  const lastMonthDate = addMonths(lastAnniversary, months)
  const days = differenceInDays(lastMonthDate, asOfDate)
  const totalDays = differenceInDays(birthDate, asOfDate)
  const nextBirthday = getNextBirthday(birthDate, asOfDate)

  return {
    years,
    months,
    days,
    totalDays,
    totalWeeks: Math.floor(totalDays / 7),
    totalMonths: years * 12 + months,
    nextBirthday,
    daysUntilBirthday: differenceInDays(asOfDate, nextBirthday),
  }
}

function parseDateInput(value: string): DateParts | null {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/)

  if (!match) {
    return null
  }

  const date = {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  }

  if (date.month < 1 || date.month > 12 || date.day < 1 || date.day > getDaysInMonth(date.year, date.month)) {
    return null
  }

  return date
}

function addYears(date: DateParts, years: number) {
  return clampDate({
    year: date.year + years,
    month: date.month,
    day: date.day,
  })
}

function addMonths(date: DateParts, months: number) {
  const monthIndex = date.month - 1 + months
  const year = date.year + Math.floor(monthIndex / 12)
  const month = (monthIndex % 12) + 1

  return clampDate({
    year,
    month,
    day: date.day,
  })
}

function clampDate(date: DateParts) {
  return {
    ...date,
    day: Math.min(date.day, getDaysInMonth(date.year, date.month)),
  }
}

function getNextBirthday(birthDate: DateParts, asOfDate: DateParts) {
  let birthday = clampDate({
    year: asOfDate.year,
    month: birthDate.month,
    day: birthDate.day,
  })

  if (compareDates(birthday, asOfDate) < 0) {
    birthday = clampDate({
      year: asOfDate.year + 1,
      month: birthDate.month,
      day: birthDate.day,
    })
  }

  return birthday
}

function compareDates(first: DateParts, second: DateParts) {
  return toUtcTime(first) - toUtcTime(second)
}

function differenceInDays(start: DateParts, end: DateParts) {
  return Math.round((toUtcTime(end) - toUtcTime(start)) / 86_400_000)
}

function toUtcTime(date: DateParts) {
  return Date.UTC(date.year, date.month - 1, date.day)
}

function getDaysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

function formatDateInput(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function formatDisplayDate(date: DateParts) {
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(toUtcTime(date)))
}

function formatNumber(value: number) {
  return new Intl.NumberFormat().format(value)
}

function pad(value: number) {
  return String(value).padStart(2, "0")
}
