"use client"

import { useMemo, useState } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { CopyButton, ResetButton } from "@/components/tools/actions"
import { CodeEditorWorkspace } from "@/components/tools/code-editor"
import { ToolActions } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { getTextStats } from "@/lib/browser-actions"
import { SITE_URL } from "@/lib/site"

type TransformMode = "encode" | "decode" | "component" | "base64-encode" | "base64-decode"

const sampleText = `${SITE_URL}/search?q=web tools&category=developer notes`
const transformModes: Array<{ key: TransformMode; label: string }> = [
  { key: "encode", label: "Encode URL" },
  { key: "decode", label: "Decode URL" },
  { key: "component", label: "Encode Component" },
  { key: "base64-encode", label: "Base64 Encode" },
  { key: "base64-decode", label: "Base64 Decode" },
]

export function UrlEncoderDecoderTool() {
  const [inputText, setInputText] = useState(sampleText)
  const [mode, setMode] = useState<TransformMode>("encode")
  const [message, setMessage] = useState("Paste text or a URL to transform it locally.")

  const result = useMemo(() => transformText(inputText, mode), [inputText, mode])
  const queryParams = useMemo(() => getQueryParams(inputText), [inputText])
  const inputStats = useMemo(() => getTextStats(inputText), [inputText])
  const outputStats = useMemo(() => getTextStats(result.output), [result.output])

  function clearAll() {
    setInputText("")
    setMessage("Workspace cleared.")
  }

  function loadSample() {
    setInputText(sampleText)
    setMode("encode")
    setMessage("Sample URL loaded.")
  }

  return (
    <CodeEditorWorkspace
      source={{
        field: {
          id: "url-input",
          label: "Input",
          value: inputText,
          onChange: (value) => {
            setInputText(value)
            setMessage("Input updated.")
          },
          rows: 12,
          placeholder: "Paste a URL, text value, or Base64 string...",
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
        state: result.error ? "invalid" : result.output ? "valid" : "empty",
        label: result.error ? "Check input" : outputStats.characters + " chars",
        message: result.error ?? message,
      }}
      result={{
        title: "Output",
        controls: (
          <ToolActions gap={2} role="group" aria-label="Transform mode">
            {transformModes.map(({ key, label }) => (
              <Button
                key={key}
                aria-pressed={mode === key}
                variant={mode === key ? "primary" : "secondary"}
                onClick={() => {
                  setMode(key)
                  setMessage(label + " selected.")
                }}
              >
                {label}
              </Button>
            ))}
          </ToolActions>
        ),
        field: {
          id: "url-output",
          label: "Result",
          value: result.output,
          rows: 9,
          placeholder: "Transformed text will appear here...",
        },
        details: (
          <Stack gap={2}>
            <h3 id="url-query-parameters" className="text-mds-h4">Query Parameters</h3>
            {queryParams.length ? (
              <div
                role="region"
                aria-labelledby="url-query-parameters"
                tabIndex={0}
                className="max-h-52 overflow-auto rounded-mds-md border border-mds-border"
              >
                <dl className="divide-y divide-mds-border">
                  {queryParams.map(({ key, value }, index) => (
                    <div key={index} className="grid gap-mds-2 p-mds-3 text-mds-body-sm sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                      <dt className="wrap-anywhere font-mds-mono font-semibold">{key}</dt>
                      <dd className="wrap-anywhere font-mds-mono text-mds-muted-foreground">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : (
              <p className="rounded-mds-md border border-dashed border-mds-border p-mds-3 text-mds-body-sm text-mds-muted-foreground">
                Query parameters will appear when the input contains a URL query string.
              </p>
            )}
          </Stack>
        ),
        actions: (
          <ToolActions>
            <CopyButton
              label="Copy Result"
              variant="primary"
              value={result.output.trim() ? result.output : ""}
              announce={false}
              onEmpty={() => setMessage("Add input before copying.")}
              onResult={(copied) => setMessage(copied
                ? "Result copied."
                : "Copy failed. Select the result and copy it manually.")}
            />
          </ToolActions>
        ),
      }}
    />
  )
}

function transformText(value: string, mode: TransformMode) {
  if (!value.trim()) {
    return { output: "", error: null }
  }

  try {
    if (mode === "encode") {
      return { output: encodeURI(value), error: null }
    }

    if (mode === "decode") {
      return { output: decodeURI(value), error: null }
    }

    if (mode === "component") {
      return { output: encodeURIComponent(value), error: null }
    }

    if (mode === "base64-encode") {
      return { output: btoa(unescape(encodeURIComponent(value))), error: null }
    }

    return { output: decodeURIComponent(escape(atob(value.trim()))), error: null }
  } catch (error) {
    return {
      output: "",
      error: error instanceof Error ? error.message : "Could not transform this input.",
    }
  }
}

function getQueryParams(value: string) {
  const queryStart = value.indexOf("?")
  if (queryStart === -1) {
    return []
  }

  const queryString = value.slice(queryStart + 1).split("#")[0]
  const params = new URLSearchParams(queryString)

  return Array.from(params.entries()).map(([key, paramValue]) => ({
    key,
    value: paramValue,
  }))
}
