"use client"

import { useEffect, useMemo, useState } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { CopyButton, DownloadButton } from "@/components/tools/actions"
import { GeneratorWorkspace } from "@/components/tools/generator"
import { ToolNumberField } from "@/components/tools/number-field"
import { TextEditor, TextStats } from "@/components/tools/text-processing"
import { ToolActions, ToolSettings } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/selection-controls"

const defaultCount = "10"
const downloadName = "uuids.txt"

export function UuidGeneratorTool() {
  const [count, setCount] = useState(defaultCount)
  const [uppercase, setUppercase] = useState(false)
  const [withoutHyphens, setWithoutHyphens] = useState(false)
  const [uuids, setUuids] = useState<string[]>([])
  const [message, setMessage] = useState("Generate UUID v4 values locally in your browser.")

  useEffect(() => {
    // Generate the first batch in the browser and keep any batch already requested by the user.
    const timer = window.setTimeout(() => {
      const initialBatch = generateUuids(Number(defaultCount))
      setUuids((current) => current.length ? current : initialBatch)
    }, 0)
    return () => window.clearTimeout(timer)
  }, [])

  const formatted = useMemo(() => formatUuids(uuids, uppercase, withoutHyphens), [uuids, uppercase, withoutHyphens])
  const output = formatted.join("\n")
  const file = useMemo(() => output ? {
    blob: new Blob([output], { type: "text/plain;charset=utf-8" }),
    name: downloadName,
  } : null, [output])

  function generate() {
    const safeCount = clampCount(count)
    setCount(String(safeCount))
    setUuids(generateUuids(safeCount))
    setMessage(`${safeCount} UUID${safeCount === 1 ? "" : "s"} generated.`)
  }

  function updateUppercase(value: boolean) {
    setUppercase(value)
    setMessage("Letter case updated.")
  }

  function updateHyphens(value: boolean) {
    setWithoutHyphens(value)
    setMessage("Hyphen format updated.")
  }

  return (
    <GeneratorWorkspace
      settings={(
        <ToolSettings title="Generation settings">
          <ToolNumberField
            id="uuid-count"
            label="Quantity"
            min={1}
            max={500}
            step={1}
            value={count}
            onChange={(value) => {
              setCount(value)
              setMessage("Quantity updated.")
            }}
          />
          <Stack gap={2}>
            <Checkbox
              label="Uppercase letters"
              checked={uppercase}
              onChange={(event) => updateUppercase(event.currentTarget.checked)}
            />
            <Checkbox
              label="Remove hyphens"
              checked={withoutHyphens}
              onChange={(event) => updateHyphens(event.currentTarget.checked)}
            />
          </Stack>
          <ToolActions>
            <Button onClick={generate}>Generate UUIDs</Button>
          </ToolActions>
        </ToolSettings>
      )}
      preview={{
        title: "Generated IDs",
        badge: "UUID v4",
        framed: false,
        content: (
          <Stack>
            <TextEditor
              id="uuid-output"
              label="Generated UUID output"
              value={output}
              rows={20}
              mono
              placeholder="Generated UUIDs will appear here..."
            />
            <TextStats stats={[
              { label: "Count", value: uuids.length },
              { label: "Length", value: formatted[0]?.length ?? 0 },
              { label: "Chars", value: output.length },
            ]} />
          </Stack>
        ),
      }}
      actions={(
        <ToolActions gap={2}>
          <CopyButton
            value={output}
            announce={false}
            onEmpty={() => setMessage("Generate UUIDs before copying.")}
            onResult={(copied) => setMessage(copied ? "UUIDs copied." : "Copy failed. Select the UUIDs and copy them manually.")}
          />
          <DownloadButton
            variant="primary"
            file={file}
            announce={false}
            onEmpty={() => setMessage("Generate UUIDs before downloading.")}
            onResult={(started) => setMessage(started ? "uuids.txt download started." : "Could not start the UUID download.")}
          />
        </ToolActions>
      )}
      message={message}
    />
  )
}

function generateUuids(count: number) {
  return Array.from({ length: count }, () => crypto.randomUUID())
}

function formatUuids(values: string[], uppercase: boolean, withoutHyphens: boolean) {
  return values.map((value) => formatUuid(value, uppercase, withoutHyphens))
}

function formatUuid(value: string, uppercase: boolean, withoutHyphens: boolean) {
  const normalizedValue = value.toLowerCase().replace(/-/g, "")
  const withHyphens = [
    normalizedValue.slice(0, 8),
    normalizedValue.slice(8, 12),
    normalizedValue.slice(12, 16),
    normalizedValue.slice(16, 20),
    normalizedValue.slice(20),
  ].join("-")
  const formattedValue = withoutHyphens ? normalizedValue : withHyphens

  return uppercase ? formattedValue.toUpperCase() : formattedValue
}

function clampCount(value: string) {
  const numberValue = Number(value)

  if (!Number.isFinite(numberValue)) {
    return 1
  }

  return Math.min(Math.max(Math.floor(numberValue), 1), 500)
}
