const millisecondsPerDay = 86_400_000
const daysAtDueDate = 280
const lastDayForAgeEstimate = 42 * 7

export const defaultCycleLength = 28
export const minCycleLength = 21
export const maxCycleLength = 35

export type PregnancyEstimate = {
  dueDate: string
  asOfDate: string
  cycleLength: number
  daysUntilDueDate: number
  gestationalAge: { weeks: number; days: number } | null
}

type Calculation =
  | { estimate: PregnancyEstimate; error?: never; invalidField?: never }
  | { estimate?: never; error: string; invalidField: "lastPeriod" | "cycleLength" }

function parseCalendarDay(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000-")) return null
  const date = new Date(`${value}T00:00:00.000Z`)
  const time = date.getTime()
  return Number.isFinite(time) && date.toISOString().slice(0, 10) === value ? time / millisecondsPerDay : null
}

export function calculatePregnancyDates(lastPeriod: string, cycleInput: string, today: string): Calculation {
  const start = parseCalendarDay(lastPeriod)
  const asOf = parseCalendarDay(today)
  if (start === null || asOf === null) {
    return { error: "Enter a valid first day of your last period.", invalidField: "lastPeriod" }
  }
  if (start > asOf) {
    return { error: "The first day of your last period must be today or earlier.", invalidField: "lastPeriod" }
  }

  const cycleLength = cycleInput.trim() === "" ? defaultCycleLength : Number(cycleInput)
  if (!Number.isInteger(cycleLength) || cycleLength < minCycleLength || cycleLength > maxCycleLength) {
    return {
      error: `Enter a regular cycle length from ${minCycleLength} to ${maxCycleLength} days, or leave the field blank to use ${defaultCycleLength} days.`,
      invalidField: "cycleLength",
    }
  }

  const dueDay = start + daysAtDueDate + (cycleLength - defaultCycleLength)
  const daysUntilDueDate = dueDay - asOf
  const gestationalDays = daysAtDueDate - daysUntilDueDate
  const gestationalAge = gestationalDays >= 0 && gestationalDays <= lastDayForAgeEstimate
    ? { weeks: Math.floor(gestationalDays / 7), days: gestationalDays % 7 }
    : null

  return {
    estimate: {
      dueDate: new Date(dueDay * millisecondsPerDay).toISOString().split("T")[0],
      asOfDate: today,
      cycleLength,
      daysUntilDueDate,
      gestationalAge,
    },
  }
}
