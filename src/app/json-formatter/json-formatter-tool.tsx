"use client"

import { useMemo, useState } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { SiteBreadcrumbs } from "@/components/site-breadcrumbs"
import { CopyButton, ResetButton } from "@/components/tools/actions"
import { CodeEditorWorkspace } from "@/components/tools/code-editor"
import { ToolActions, ToolHeader } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/selection-controls"
import { Badge } from "@/components/ui/surface"
import { getTextStats } from "@/lib/browser-actions"
import { SITE_NAME } from "@/lib/site"

type IndentMode = "2" | "4" | "tab" | "min"

const sampleJson = `{
  "project": "${SITE_NAME}",
  "local": true,
  "tools": [
    {
      "name": "JSON Formatter",
      "category": "Developer"
    },
    {
      "name": "Case Converter",
      "category": "Text"
    }
  ],
  "stats": {
    "fast": true,
    "filesUploaded": 0
  }
}`

const indentModes: Array<{ key: IndentMode; label: string }> = [
  { key: "2", label: "2 spaces" },
  { key: "4", label: "4 spaces" },
  { key: "tab", label: "Tabs" },
  { key: "min", label: "Minify" },
]

export function JsonFormatterTool() {
  const [inputJson, setInputJson] = useState(sampleJson)
  const [indentMode, setIndentMode] = useState<IndentMode>("2")
  const [sortKeys, setSortKeys] = useState(false)
  const [message, setMessage] = useState("Paste JSON to validate and format it locally.")

  const result = useMemo(
    () => formatJson(inputJson, indentMode, sortKeys),
    [inputJson, indentMode, sortKeys],
  )
  const inputStats = useMemo(() => getJsonTextStats(inputJson), [inputJson])
  const outputStats = useMemo(() => getJsonTextStats(result.output), [result.output])

  function clearAll() {
    setInputJson("")
    setMessage("Workspace cleared.")
  }

  function loadSample() {
    setInputJson(sampleJson)
    setMessage("Sample JSON loaded.")
  }

  return (
    <CodeEditorWorkspace
      header={
        <Stack gap={2}>
          <SiteBreadcrumbs section="Developer tool" title="JSON Formatter" />
          <ToolHeader
            title="JSON Formatter"
            description="Validate, pretty-print, minify, and optionally sort pasted JSON in your browser before using it in code, documentation, API debugging, tests, or configuration files. Formatting changes whitespace and layout, while valid JSON values remain represented by the same data."
            actions={<Badge tone="success">100% In-Browser</Badge>}
          />
        </Stack>
      }
      source={{
        field: {
          id: "json-input",
          label: "JSON input",
          value: inputJson,
          placeholder: '{ "hello": "world" }',
          rows: 16,
          onChange: (value) => {
            setInputJson(value)
            setMessage("JSON updated.")
          },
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
      result={{
        title: "Formatted Output",
        field: {
          id: "json-output",
          label: "Result",
          value: result.output,
          placeholder: "Formatted JSON will appear here...",
          rows: 13,
        },
        controls: (
          <Stack gap={2}>
            <ToolActions role="group" aria-label="Output formatting" gap={2}>
              {indentModes.map(({ key, label }) => (
                <Button
                  key={key}
                  variant={indentMode === key ? "primary" : "secondary"}
                  aria-pressed={indentMode === key}
                  onClick={() => setIndentMode(key)}
                >
                  {label}
                </Button>
              ))}
            </ToolActions>
            <Checkbox label="Sort object keys" checked={sortKeys} onChange={(event) => setSortKeys(event.currentTarget.checked)} />
          </Stack>
        ),
        stats: [
          { label: "Objects", value: result.stats.objects },
          { label: "Arrays", value: result.stats.arrays },
          { label: "Keys", value: result.stats.keys },
        ],
        actions: (
          <CopyButton
            label="Copy JSON"
            variant="primary"
            value={result.output}
            announce={false}
            onEmpty={() => setMessage("Add valid JSON before copying.")}
            onResult={(copied) => setMessage(copied ? "Formatted JSON copied." : "Copy failed. Select the result and copy it manually.")}
          />
        ),
      }}
      validation={{
        state: result.isValid ? "valid" : inputJson.trim() ? "invalid" : "empty",
        label: result.isValid ? "Valid JSON" : "Invalid JSON",
        message: result.error ?? `${message} Output is ${outputStats.characters} characters.`,
      }}
    />
  )
}

function formatJson(value: string, indentMode: IndentMode, sortKeys: boolean) {
  if (!value.trim()) {
    return {
      isValid: false,
      output: "",
      error: "Paste JSON to begin.",
      stats: { objects: 0, arrays: 0, keys: 0 },
    }
  }

  try {
    const parsedJson: unknown = JSON.parse(value)
    const normalizedJson = sortKeys ? sortJsonKeys(parsedJson) : parsedJson
    const indentation = indentMode === "min" ? 0 : indentMode === "tab" ? "\t" : Number(indentMode)

    return {
      isValid: true,
      output: JSON.stringify(normalizedJson, null, indentation),
      error: null,
      stats: getJsonValueStats(normalizedJson),
    }
  } catch (error) {
    return {
      isValid: false,
      output: "",
      error: error instanceof Error ? error.message : "Invalid JSON.",
      stats: { objects: 0, arrays: 0, keys: 0 },
    }
  }
}

function sortJsonKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortJsonKeys)
  }

  if (value && typeof value === "object") {
    return Object.keys(value)
      .sort((leftKey, rightKey) => leftKey.localeCompare(rightKey))
      .reduce<Record<string, unknown>>((sortedObject, key) => {
        sortedObject[key] = sortJsonKeys((value as Record<string, unknown>)[key])
        return sortedObject
      }, {})
  }

  return value
}

function getJsonValueStats(value: unknown) {
  if (Array.isArray(value)) {
    return value.reduce(
      (stats, item) => {
        const itemStats = getJsonValueStats(item)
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
        const itemStats = getJsonValueStats(item)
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

const getJsonTextStats = getTextStats
