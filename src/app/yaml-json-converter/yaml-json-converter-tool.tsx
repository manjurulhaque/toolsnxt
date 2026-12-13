"use client"

import yaml from "js-yaml"
import { useMemo, useState } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { CopyButton, DownloadButton, ResetButton } from "@/components/tools/actions"
import { CodeEditorWorkspace } from "@/components/tools/code-editor"
import { ToolActions } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/selection-controls"
import { getTextStats } from "@/lib/browser-actions"
import { SITE_NAME } from "@/lib/site"

type Mode = "yaml-to-json" | "json-to-yaml"
type JsonIndent = "2" | "4" | "tab" | "min"

const modeOptions: Array<{ key: Mode; label: string }> = [
  { key: "yaml-to-json", label: "YAML to JSON" },
  { key: "json-to-yaml", label: "JSON to YAML" },
]

const jsonIndentOptions: Array<{ key: JsonIndent; label: string }> = [
  { key: "2", label: "2 spaces" },
  { key: "4", label: "4 spaces" },
  { key: "tab", label: "Tabs" },
  { key: "min", label: "Minify" },
]

const sampleYaml = `project: ${SITE_NAME}
local: true
tools:
  - name: YAML JSON Converter
    category: Developer
  - name: JSON Formatter
    category: Developer
stats:
  fast: true
  filesUploaded: 0
`

export function YamlJsonConverterTool() {
  const [mode, setMode] = useState<Mode>("yaml-to-json")
  const [inputText, setInputText] = useState(sampleYaml)
  const [jsonIndent, setJsonIndent] = useState<JsonIndent>("2")
  const [sortKeys, setSortKeys] = useState(false)
  const [message, setMessage] = useState("Paste YAML or JSON to convert it locally.")

  const result = useMemo(
    () => convertData(inputText, mode, jsonIndent, sortKeys),
    [inputText, jsonIndent, mode, sortKeys],
  )
  const inputStats = useMemo(() => getTextStats(inputText), [inputText])
  const outputStats = useMemo(() => getTextStats(result.output), [result.output])

  function switchMode(nextMode: Mode) {
    if (nextMode === mode) {
      return
    }

    setMode(nextMode)
    setInputText(result.output || "")
    setMessage(`${nextMode === "yaml-to-json" ? "YAML to JSON" : "JSON to YAML"} selected.`)
  }

  function clearAll() {
    setInputText("")
    setMessage("Workspace cleared.")
  }

  function loadSample() {
    setMode("yaml-to-json")
    setInputText(sampleYaml)
    setMessage("Sample YAML loaded.")
  }

  const outputIsJson = mode === "yaml-to-json"
  const fileName = outputIsJson ? "converted.json" : "converted.yaml"
  const mimeType = outputIsJson ? "application/json" : "application/yaml"
  const downloadFile = useMemo(() => result.output.trim()
    ? { blob: new Blob([result.output], { type: mimeType + ";charset=utf-8" }), name: fileName }
    : null, [fileName, mimeType, result.output])

  return (
    <CodeEditorWorkspace
      header={
        <ToolActions gap={2} role="group" aria-label="Conversion direction">
          {modeOptions.map(({ key, label }) => (
            <Button
              key={key}
              aria-pressed={mode === key}
              variant={mode === key ? "primary" : "secondary"}
              onClick={() => switchMode(key)}
            >
              {label}
            </Button>
          ))}
        </ToolActions>
      }
      source={{
        field: {
          id: "yaml-json-input",
          label: outputIsJson ? "YAML input" : "JSON input",
          value: inputText,
          onChange: (value) => {
            setInputText(value)
            setMessage("Input updated.")
          },
          rows: 16,
          placeholder: outputIsJson ? "name: " + SITE_NAME : '{ "name": "' + SITE_NAME + '" }',
        },
        stats: [
          { label: "Characters", value: inputStats.characters },
          { label: "Lines", value: inputStats.lines },
          { label: "Bytes", value: inputStats.bytes },
        ],
        actions: (
          <ToolActions gap={2}>
            <ResetButton type="button" label="Clear" onClick={clearAll} />
            <Button variant="secondary" onClick={loadSample}>Load Sample</Button>
          </ToolActions>
        ),
      }}
      validation={{
        state: result.isValid ? "valid" : inputText.trim() ? "invalid" : "empty",
        label: result.isValid ? "Valid input" : "Check input",
        message: result.error ?? (message + " Output is " + outputStats.characters + " characters."),
      }}
      result={{
        title: outputIsJson ? "JSON Output" : "YAML Output",
        controls: (
          <Stack gap={2}>
            {outputIsJson ? (
              <ToolActions gap={2} role="group" aria-label="JSON indentation">
                {jsonIndentOptions.map(({ key, label }) => (
                  <Button
                    key={key}
                    aria-pressed={jsonIndent === key}
                    variant={jsonIndent === key ? "primary" : "secondary"}
                    onClick={() => setJsonIndent(key)}
                  >
                    {label}
                  </Button>
                ))}
              </ToolActions>
            ) : null}
            <Checkbox
              label="Sort object keys"
              checked={sortKeys}
              onChange={(event) => setSortKeys(event.currentTarget.checked)}
            />
          </Stack>
        ),
        field: {
          id: "yaml-json-output",
          label: "Result",
          value: result.output,
          rows: 13,
          placeholder: "Converted output will appear here...",
        },
        stats: [
          { label: "Objects", value: result.stats.objects },
          { label: "Arrays", value: result.stats.arrays },
          { label: "Keys", value: result.stats.keys },
        ],
        actions: (
          <ToolActions gap={2}>
            <CopyButton
              label="Copy Output"
              variant="primary"
              value={result.output}
              announce={false}
              onEmpty={() => setMessage("Create valid output before copying.")}
              onResult={(copied) => setMessage(copied
                ? "Converted output copied."
                : "Copy failed. Select the result and copy it manually.")}
            />
            <DownloadButton
              file={downloadFile}
              announce={false}
              onEmpty={() => setMessage("Create valid output before downloading.")}
              onResult={(started) => setMessage(started
                ? "Downloaded " + fileName + "."
                : "Could not start the download. Try again.")}
            />
          </ToolActions>
        ),
      }}
    />
  )
}

function convertData(value: string, mode: Mode, jsonIndent: JsonIndent, sortKeys: boolean) {
  if (!value.trim()) {
    return {
      isValid: false,
      output: "",
      error: "Paste input to begin.",
      stats: { objects: 0, arrays: 0, keys: 0 },
    }
  }

  try {
    const parsedValue = mode === "yaml-to-json" ? yaml.load(value) : JSON.parse(value)
    const normalizedValue = sortKeys ? sortObjectKeys(parsedValue) : parsedValue
    const indentation = jsonIndent === "min" ? 0 : jsonIndent === "tab" ? "\t" : Number(jsonIndent)
    const output =
      mode === "yaml-to-json"
        ? JSON.stringify(normalizedValue, null, indentation)
        : yaml.dump(normalizedValue, {
            lineWidth: 100,
            noRefs: true,
            sortKeys,
          })

    return {
      isValid: true,
      output,
      error: null,
      stats: getValueStats(normalizedValue),
    }
  } catch (error) {
    return {
      isValid: false,
      output: "",
      error: error instanceof Error ? error.message : "Could not convert this input.",
      stats: { objects: 0, arrays: 0, keys: 0 },
    }
  }
}

function sortObjectKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortObjectKeys)
  }

  if (value && typeof value === "object") {
    return Object.keys(value)
      .sort((leftKey, rightKey) => leftKey.localeCompare(rightKey))
      .reduce<Record<string, unknown>>((sortedObject, key) => {
        sortedObject[key] = sortObjectKeys((value as Record<string, unknown>)[key])
        return sortedObject
      }, {})
  }

  return value
}

function getValueStats(value: unknown) {
  if (Array.isArray(value)) {
    return value.reduce(
      (stats, item) => {
        const itemStats = getValueStats(item)
        return {
          objects: stats.objects + itemStats.objects,
          arrays: stats.arrays + itemStats.arrays,
          keys: stats.keys + itemStats.keys,
        }
      },
      { objects: 0, arrays: 1, keys: 0 },
    )
  }

  if (value && typeof value === "object") {
    return Object.values(value).reduce(
      (stats, item) => {
        const itemStats = getValueStats(item)
        return {
          objects: stats.objects + itemStats.objects,
          arrays: stats.arrays + itemStats.arrays,
          keys: stats.keys + itemStats.keys,
        }
      },
      { objects: 1, arrays: 0, keys: Object.keys(value).length },
    )
  }

  return { objects: 0, arrays: 0, keys: 0 }
}
