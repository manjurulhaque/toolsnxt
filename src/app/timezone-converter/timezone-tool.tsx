"use client"

import { useEffect, useMemo, useState } from "react"
import { ConverterWorkspace } from "@/components/tools/converter"
import { ToolActions, ToolSettings } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Combobox } from "@/components/ui/combobox"
import { FormField, Input } from "@/components/ui/field"

const fallbackTimeZones = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Paris",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
]

const cityRows = [
  "UTC",
  "America/New_York",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Paris",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
]

export function TimezoneTool() {
  const [dateTime, setDateTime] = useState<string | null>(null)
  const [fromZone, setFromZone] = useState("UTC")
  const [toZone, setToZone] = useState("Asia/Kolkata")

  const timeZones = useMemo(() => getSupportedTimeZones(), [])
  const zoneOptions = useMemo(() => timeZones.map((value) => ({ value, label: formatZoneName(value) })), [timeZones])
  const sourceDate = useMemo(() => parseZonedDateTime(dateTime ?? "", fromZone), [dateTime, fromZone])

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"
      const supportedLocalZone = timeZones.includes(localZone) ? localZone : "UTC"

      setFromZone(supportedLocalZone)
      setToZone(supportedLocalZone === "UTC" ? "Asia/Kolkata" : "UTC")
      setDateTime(formatInputDateTime(new Date(), supportedLocalZone))
    }, 0)

    return () => window.clearTimeout(timeout)
  }, [timeZones])

  const convertedTime = sourceDate ? formatDateTime(sourceDate, toZone) : null
  const sourceOffset = sourceDate ? formatOffset(sourceDate, fromZone) : "--"
  const targetOffset = sourceDate ? formatOffset(sourceDate, toZone) : "--"
  const difference = sourceDate ? getOffsetDifference(sourceDate, fromZone, toZone) : "--"

  function swapZones() {
    if (sourceDate) {
      setDateTime(formatInputDateTime(sourceDate, toZone))
    }

    setFromZone(toZone)
    setToZone(fromZone)
  }

  function setNow() {
    setDateTime(formatInputDateTime(new Date(), fromZone))
  }

  return (
    <ConverterWorkspace
      settings={(
        <ToolSettings title="Conversion settings">
          <FormField
            id="source-time"
            label="Source date and time"
            error={dateTime !== null && !sourceDate ? "Enter a valid source date and time." : undefined}
            renderControl={(attributes) => (
              <Input
                {...attributes}
                type="datetime-local"
                value={dateTime ?? ""}
                onChange={(event) => setDateTime(event.currentTarget.value)}
              />
            )}
          />
          <div className="grid min-w-0 gap-mds-2 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-end">
            <FormField
              id="from-zone"
              label="From"
              renderControl={(attributes) => (
                <Combobox {...attributes} value={fromZone} options={zoneOptions} onValueChange={setFromZone} />
              )}
            />
            <Button variant="secondary" className="justify-self-start" onClick={swapZones}>Swap</Button>
            <FormField
              id="to-zone"
              label="To"
              renderControl={(attributes) => (
                <Combobox {...attributes} value={toZone} options={zoneOptions} onValueChange={setToZone} />
              )}
            />
          </div>
          <ToolActions>
            <Button onClick={setNow}>Use Current Time</Button>
          </ToolActions>
        </ToolSettings>
      )}
      result={{
        title: "Converted Time",
        badge: targetOffset,
        label: formatZoneName(toZone),
        value: convertedTime ?? "Pick a valid time",
        description: "Source offset: " + sourceOffset,
      }}
      details={[
        { label: "From", value: formatZoneName(fromZone) },
        { label: "To", value: formatZoneName(toZone) },
        { label: "UTC", value: sourceDate ? formatDateTime(sourceDate, "UTC") : "--" },
        { label: "Difference", value: difference },
      ]}
      comparison={{
        title: "City Comparison",
        rows: cityRows.map((zone) => ({
          id: zone,
          label: formatZoneName(zone),
          value: sourceDate ? formatDateTime(sourceDate, zone) : "--",
        })),
        selectedId: toZone,
        selectionLabel: "selected target time zone",
      }}
    />
  )
}

function getSupportedTimeZones() {
  const supportedValuesOf = (Intl as typeof Intl & { supportedValuesOf?: (key: "timeZone") => string[] })
    .supportedValuesOf
  const zones = supportedValuesOf?.("timeZone") ?? fallbackTimeZones
  return Array.from(new Set(["UTC", "Asia/Kolkata", ...zones])).sort((first, second) => first.localeCompare(second))
}

function parseZonedDateTime(value: string, timeZone: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/)

  if (!match) {
    return null
  }

  const [, year, month, day, hour, minute] = match
  const targetUtc = Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute))

  if (!Number.isFinite(targetUtc)) {
    return null
  }

  let instant = targetUtc - getTimeZoneOffsetMs(new Date(targetUtc), timeZone)
  instant = targetUtc - getTimeZoneOffsetMs(new Date(instant), timeZone)

  return new Date(instant)
}

function getTimeZoneOffsetMs(date: Date, timeZone: string) {
  const parts = getDateTimeParts(date, timeZone)
  const zonedTimeAsUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second)
  return zonedTimeAsUtc - date.getTime()
}

function getDateTimeParts(date: Date, timeZone: string) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    hourCycle: "h23",
  })

  const entries = formatter.formatToParts(date).map((part) => [part.type, part.value])
  const parts = Object.fromEntries(entries) as Record<string, string>

  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
  }
}

function formatInputDateTime(date: Date, timeZone: string) {
  const parts = getDateTimeParts(date, timeZone)
  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}T${pad(parts.hour)}:${pad(parts.minute)}`
}

function formatDateTime(date: Date, timeZone: string) {
  return new Intl.DateTimeFormat(undefined, {
    timeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date)
}

function formatOffset(date: Date, timeZone: string) {
  const offsetMinutes = getTimeZoneOffsetMs(date, timeZone) / 60000
  const sign = offsetMinutes >= 0 ? "+" : "-"
  const absoluteMinutes = Math.abs(offsetMinutes)
  const hours = Math.floor(absoluteMinutes / 60)
  const minutes = absoluteMinutes % 60

  return `UTC${sign}${pad(hours)}:${pad(minutes)}`
}

function getOffsetDifference(date: Date, fromZone: string, toZone: string) {
  const differenceMinutes = (getTimeZoneOffsetMs(date, toZone) - getTimeZoneOffsetMs(date, fromZone)) / 60000
  const sign = differenceMinutes >= 0 ? "+" : "-"
  const absoluteMinutes = Math.abs(differenceMinutes)
  const hours = Math.floor(absoluteMinutes / 60)
  const minutes = absoluteMinutes % 60
  const minuteLabel = minutes > 0 ? ` ${minutes}m` : ""

  return `${sign}${hours}h${minuteLabel}`
}

function formatZoneName(zone: string) {
  return zone.replaceAll("_", " ")
}

function pad(value: number) {
  return String(value).padStart(2, "0")
}
