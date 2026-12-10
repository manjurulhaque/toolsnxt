"use client"

import { useMemo, useState } from "react"
import { SegmentedControl, TextAreaField } from "@/components/form-controls"
import {
  ActionButton,
  CheckboxOption,
  InfoBox,
  PanelHeader,
  SummaryTile,
  ToolIntro,
  ToolPanel,
} from "@/components/tool-page"
import { copyToClipboard, downloadTextFile } from "@/lib/browser-actions"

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

  async function copyJson() {
    if (!result.output.trim()) {
      setMessage("Add CSV before copying.")
      return
    }

    try {
      await copyToClipboard(result.output)
      setMessage("JSON copied.")
    } catch {
      setMessage("Copy failed. Select the JSON and copy it manually.")
    }
  }

  function downloadJson() {
    if (!result.output.trim()) {
      setMessage("Add CSV before downloading.")
      return
    }

    downloadTextFile(result.output, "data.json", "application/json;charset=utf-8")
    setMessage("data.json downloaded.")
  }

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

  return (
    <>
      <ToolPanel>
        <ToolIntro eyebrow="Developer tool" title="CSV to JSON Converter">
          Convert pasted comma-separated values into JSON directly in the browser. Use the header
          and trim options to control how rows map to JSON, then copy or download the generated
          output for development, data cleanup, API fixtures, or quick structured-data checks.
        </ToolIntro>

        <div className="mt-6">
          <TextAreaField
            id="csv-input"
            label="CSV input"
            value={csvText}
            onChange={(value) => {
              setCsvText(value)
              setMessage("CSV updated.")
            }}
            rows={16}
            placeholder="name,email&#10;Ada,ada@example.com"
          />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <SummaryTile label="Rows" value={result.stats.rows} />
          <SummaryTile label="Columns" value={result.stats.columns} />
          <SummaryTile label="Cells" value={result.stats.cells} />
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <ActionButton onClick={clearAll} variant="secondary">
            Clear
          </ActionButton>
          <ActionButton onClick={loadSample} variant="secondary">
            Load Sample
          </ActionButton>
        </div>
      </ToolPanel>

      <ToolPanel>
        <PanelHeader
          eyebrow="Conversion"
          title="JSON Output"
          badge={result.error ? "Check CSV" : `${result.stats.records} records`}
        />

        <div className="mt-6">
          <SegmentedControl
            value={outputMode}
            options={outputModes}
            onChange={setOutputMode}
            columns="grid-cols-3"
          />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {outputMode !== "array" ? (
            <CheckboxOption label="First row is header" checked={hasHeaders} onChange={setHasHeaders} />
          ) : null}
          <CheckboxOption label="Trim values" checked={trimValues} onChange={setTrimValues} />
        </div>

        <div className="mt-6">
          <TextAreaField
            id="json-output"
            label="Result"
            value={result.output}
            readOnly
            rows={14}
            placeholder="Converted JSON will appear here..."
          />
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
          <div role="status" aria-live="polite">
            <InfoBox className="leading-normal">{result.error ?? message}</InfoBox>
          </div>
          <ActionButton onClick={copyJson} variant="secondary" disabled={!result.output}>
            Copy JSON
          </ActionButton>
          <ActionButton onClick={downloadJson} disabled={!result.output}>Download</ActionButton>
        </div>
      </ToolPanel>
    </>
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
