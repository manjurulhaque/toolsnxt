"use client"

import { useMemo, useState } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { CopyButton, DownloadButton, ResetButton } from "@/components/tools/actions"
import { CodeEditorWorkspace } from "@/components/tools/code-editor"
import { ToolActions } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/selection-controls"

type OutputMode = "array" | "objects" | "min"

const sampleCsv = `name,role,active,score
Ada Lovelace,Mathematician,true,98
Grace Hopper,Computer scientist,true,95
"Katherine Johnson","NASA mathematician",true,100
"Alan Turing","Computer scientist",false,99`

const outputModes: Array<{ key: OutputMode; label: string }> = [
  { key: "objects", label: "Objects" },
  { key: "array", label: "Rows" },
  { key: "min", label: "Minify" },
]

export function CsvToJsonTool() {
  const [csvText, setCsvText] = useState(sampleCsv)
  const [outputMode, setOutputMode] = useState<OutputMode>("objects")
  const [hasHeaders, setHasHeaders] = useState(true)
  const [trimValues, setTrimValues] = useState(true)
  const [message, setMessage] = useState("Paste CSV to convert it into JSON locally.")

  const result = useMemo(
    () => convertCsvToJson(csvText, { hasHeaders, outputMode, trimValues }),
    [csvText, hasHeaders, outputMode, trimValues],
  )

  function clearAll() {
    setCsvText("")
    setMessage("Workspace cleared.")
  }

  function loadSample() {
    setCsvText(sampleCsv)
    setHasHeaders(true)
    setTrimValues(true)
    setOutputMode("objects")
    setMessage("Sample CSV loaded.")
  }

  const downloadFile = useMemo(() => result.output
    ? { blob: new Blob([result.output], { type: "application/json;charset=utf-8" }), name: "data.json" }
    : null, [result.output])

  return (
    <CodeEditorWorkspace
      source={{
        field: {
          id: "csv-input",
          label: "CSV input",
          value: csvText,
          onChange: (value) => {
            setCsvText(value)
            setMessage("CSV updated.")
          },
          rows: 16,
          placeholder: "name,email\nAda,ada@example.com",
        },
        stats: [
          { label: "Rows", value: result.stats.rows },
          { label: "Columns", value: result.stats.columns },
          { label: "Cells", value: result.stats.cells },
        ],
        actions: (
          <ToolActions gap={2}>
            <ResetButton type="button" label="Clear" onClick={clearAll} />
            <Button variant="secondary" onClick={loadSample}>Load Sample</Button>
          </ToolActions>
        ),
      }}
      validation={{
        state: result.error ? "invalid" : result.output ? "valid" : "empty",
        label: result.error ? "Check CSV" : result.stats.records + " records",
        message: result.error ?? message,
      }}
      result={{
        title: "JSON Output",
        controls: (
          <Stack gap={2}>
            <ToolActions gap={2} role="group" aria-label="Output format">
              {outputModes.map(({ key, label }) => (
                <Button
                  key={key}
                  aria-pressed={outputMode === key}
                  variant={outputMode === key ? "primary" : "secondary"}
                  onClick={() => setOutputMode(key)}
                >
                  {label}
                </Button>
              ))}
            </ToolActions>
            <ToolActions gap={3}>
              {outputMode !== "array" ? (
                <Checkbox
                  label="First row is header"
                  checked={hasHeaders}
                  onChange={(event) => setHasHeaders(event.currentTarget.checked)}
                />
              ) : null}
              <Checkbox
                label="Trim values"
                checked={trimValues}
                onChange={(event) => setTrimValues(event.currentTarget.checked)}
              />
            </ToolActions>
          </Stack>
        ),
        field: {
          id: "json-output",
          label: "Result",
          value: result.output,
          rows: 14,
          placeholder: "Converted JSON will appear here...",
        },
        actions: (
          <ToolActions gap={2}>
            <CopyButton
              label="Copy JSON"
              value={result.output}
              announce={false}
              onResult={(copied) => setMessage(copied
                ? "JSON copied."
                : "Copy failed. Select the JSON and copy it manually.")}
            />
            <DownloadButton
              file={downloadFile}
              variant="primary"
              announce={false}
              onResult={(started) => setMessage(started
                ? "data.json downloaded."
                : "Could not start the download. Try again.")}
            />
          </ToolActions>
        ),
      }}
    />
  )
}

export function convertCsvToJson(
  value: string,
  options: { hasHeaders: boolean; outputMode: OutputMode; trimValues: boolean },
) {
  const rows = parseCsv(value, options.trimValues).filter((row) => row.length > 1 || row[0] !== "")
  const useHeaders = options.hasHeaders && options.outputMode !== "array"
  const columnCount = rows.reduce((count, row) => Math.max(count, row.length), 0)
  const stats = {
    rows: rows.length,
    columns: columnCount,
    cells: rows.reduce((count, row) => count + row.length, 0),
    records: useHeaders ? Math.max(rows.length - 1, 0) : rows.length,
  }

  if (!value.trim()) {
    return { output: "", error: null, stats }
  }

  if (rows.length === 0) {
    return { output: "", error: "No CSV rows found.", stats }
  }

  let data: string[][] | Record<string, string>[] = rows
  if (useHeaders) {
    const [headerRow, ...bodyRows] = rows
    const headers = headerRow.map((header, index) => header || `column_${index + 1}`)
    const seen = new Set<string>()
    for (const header of headers) {
      if (seen.has(header)) {
        return { output: "", error: `Duplicate header ${JSON.stringify(header)}. Rename it or choose Rows to keep every cell.`, stats }
      }
      seen.add(header)
    }

    const extraCells = bodyRows.findIndex((row) => row.length > headers.length)
    if (extraCells !== -1) {
      return { output: "", error: `Data row ${extraCells + 1} has more cells than the header. Add the missing headers or choose Rows to keep every cell.`, stats }
    }

    data = bodyRows.map((row) => Object.fromEntries(headers.map((header, index) => [header, row[index] ?? ""])))
  }

  const indentation = options.outputMode === "min" ? 0 : 2

  return {
    output: JSON.stringify(data, null, indentation),
    error: null,
    stats,
  }
}

function parseCsv(value: string, trimValues: boolean) {
  const rows: string[][] = []
  let row: string[] = []
  let field = ""
  let isQuoted = false

  for (let index = 0; index < value.length; index += 1) {
    const character = value[index]
    const nextCharacter = value[index + 1]

    if (character === '"') {
      if (isQuoted && nextCharacter === '"') {
        field += '"'
        index += 1
      } else {
        isQuoted = !isQuoted
      }
      continue
    }

    if (character === "," && !isQuoted) {
      row.push(normalizeField(field, trimValues))
      field = ""
      continue
    }

    if ((character === "\n" || character === "\r") && !isQuoted) {
      row.push(normalizeField(field, trimValues))
      rows.push(row)
      row = []
      field = ""

      if (character === "\r" && nextCharacter === "\n") {
        index += 1
      }
      continue
    }

    field += character
  }

  row.push(normalizeField(field, trimValues))
  rows.push(row)

  return rows
}

function normalizeField(value: string, trimValues: boolean) {
  return trimValues ? value.trim() : value
}
