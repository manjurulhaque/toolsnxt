export type Reading = {
  id: string
  time: number
  systolic: number
  diastolic: number
  pulse: number | null
  notes: string
}

export function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0
}

export function decodeReadings(raw: string | null | false): Reading[] | null {
  if (raw === null) return []
  if (raw === false) return null
  try {
    const readings: unknown = JSON.parse(raw)
    return Array.isArray(readings) && readings.every((reading: unknown) => {
      if (!reading || typeof reading !== "object") return false
      const record = reading as Partial<Reading>
      return typeof record.id === "string" && typeof record.time === "number" &&
        Number.isFinite(new Date(record.time).getTime()) &&
        isPositiveInteger(record.systolic) && isPositiveInteger(record.diastolic) &&
        (record.pulse === null || isPositiveInteger(record.pulse)) && typeof record.notes === "string"
    }) ? readings : null
  } catch {
    return null
  }
}

export function localDateTime(date: Date) {
  const pad = (number: number) => String(number).padStart(2, "0")
  return `${String(date.getFullYear()).padStart(4, "0")}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function averageReadings(readings: Reading[]) {
  let systolic = 0
  let diastolic = 0
  let pulse = 0
  let pulseCount = 0
  for (const reading of readings) {
    systolic += reading.systolic
    diastolic += reading.diastolic
    if (reading.pulse !== null) {
      pulse += reading.pulse
      pulseCount++
    }
  }
  return readings.length ? {
    systolic: systolic / readings.length,
    diastolic: diastolic / readings.length,
    pulse: pulseCount ? pulse / pulseCount : null,
  } : null
}

export function summarizeWeek(readings: Reading[], today: Date) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6 + index)
    return { date, readings: [] as Reading[] }
  })
  const daysByDate = new Map(days.map((day) => [localDateTime(day.date).slice(0, 10), day]))
  for (const reading of readings) {
    daysByDate.get(localDateTime(new Date(reading.time)).slice(0, 10))?.readings.push(reading)
  }
  const weeklyReadings = days.flatMap((day) => day.readings)
  return {
    average: averageReadings(weeklyReadings),
    count: weeklyReadings.length,
    days: days.map(({ date, readings }) => ({ date, average: averageReadings(readings) })),
  }
}
