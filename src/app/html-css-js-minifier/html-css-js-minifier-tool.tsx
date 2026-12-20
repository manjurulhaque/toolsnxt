"use client"

import { minify as minifyCss } from "csso"
import { useMemo, useRef, useState } from "react"
import { minify as minifyJs } from "terser"
import { CopyButton, DownloadButton, ResetButton } from "@/components/tools/actions"
import { CodeEditorWorkspace } from "@/components/tools/code-editor"
import { ToolActions } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { getTextStats } from "@/lib/browser-actions"
import { SITE_NAME } from "@/lib/site"

type Mode = "html" | "css" | "js"

type MinifyResult = {
  output: string
  error: string | null
  warnings: string[]
}

const emptyResult: MinifyResult = { output: "", error: null, warnings: [] }

const samples: Record<Mode, string> = {
  html: `<main class="page">
  <section>
    <h1>${SITE_NAME}</h1>
    <p>Fast browser utilities for everyday work.</p>
    <script>
      const label = "Minify me";
      console.log(label);
    </script>
  </section>
</main>`,
  css: `.card {
  border: 1px solid rgba(33, 37, 41, 0.12);
  background: #ffffff;
  padding: 24px;
}

.card:hover {
  transform: translateY(-2px);
}`,
  js: `function greetUser(name) {
  const fallback = "friend";
  const displayName = name || fallback;
  console.log("Hello, " + displayName + "!");
}

greetUser("${SITE_NAME}");`,
}

const modeOptions: Array<{ key: Mode; label: string }> = [
  { key: "html", label: "HTML" },
  { key: "css", label: "CSS" },
  { key: "js", label: "JS" },
]

export function HtmlCssJsMinifierTool() {
  const [mode, setMode] = useState<Mode>("html")
  const [inputText, setInputText] = useState(samples.html)
  const [result, setResult] = useState(emptyResult)
  const [message, setMessage] = useState("Paste HTML, CSS, or JavaScript to minify it locally.")
  const [isWorking, setIsWorking] = useState(false)
  const activeRun = useRef<symbol | null>(null)

  const inputStats = useMemo(() => getTextStats(inputText), [inputText])
  const outputStats = useMemo(() => getTextStats(result.output), [result.output])
  const savings = useMemo(() => {
    if (!result.output || inputStats.bytes === 0) {
      return 0
    }

    return Math.max(0, ((inputStats.bytes - outputStats.bytes) / inputStats.bytes) * 100)
  }, [inputStats.bytes, outputStats.bytes, result.output])

  const modeLabel = getModeLabel(mode)
  const fileName = "minified." + mode
  const mimeType = mode === "js" ? "text/javascript" : "text/" + mode
  const downloadFile = useMemo(() => result.output.trim()
    ? { blob: new Blob([result.output], { type: mimeType + ";charset=utf-8" }), name: fileName }
    : null, [fileName, mimeType, result.output])

  function updateSource(value: string, status: string) {
    activeRun.current = null
    setIsWorking(false)
    setInputText(value)
    setResult(emptyResult)
    setMessage(status)
  }

  function switchMode(nextMode: Mode) {
    setMode(nextMode)
    updateSource(samples[nextMode], getModeLabel(nextMode) + " sample loaded.")
  }

  async function minifyInput() {
    if (activeRun.current) return
    if (!inputText.trim()) {
      setResult({ ...emptyResult, error: "Paste code before minifying." })
      return
    }

    const run = Symbol()
    activeRun.current = run
    setIsWorking(true)
    setResult(emptyResult)
    setMessage("Minifying...")
    try {
      const nextResult = await minifyCode(inputText, mode)
      if (activeRun.current !== run) return
      setResult(nextResult)
      const nextOutputBytes = getTextStats(nextResult.output).bytes
      const nextSavings =
        nextResult.output && inputStats.bytes > 0
          ? Math.max(0, ((inputStats.bytes - nextOutputBytes) / inputStats.bytes) * 100)
          : 0
      setMessage(nextResult.error
        ? "Minification failed."
        : "Minified " + modeLabel + " with " + nextSavings.toFixed(1) + "% estimated savings.")
    } catch (error) {
      if (activeRun.current === run) {
        setResult({ ...emptyResult, error: error instanceof Error ? error.message : "Could not minify this input." })
      }
    } finally {
      if (activeRun.current === run) {
        activeRun.current = null
        setIsWorking(false)
      }
    }
  }

  return (
    <CodeEditorWorkspace
      header={
        <ToolActions gap={2} role="group" aria-label="Code language">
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
          id: "minifier-input",
          label: modeLabel + " input",
          value: inputText,
          onChange: (value) => updateSource(value, "Input updated."),
          run: { onSubmit: minifyInput, pending: isWorking },
          rows: 16,
          placeholder: "Paste " + modeLabel + " here...",
        },
        stats: [
          { label: "Characters", value: inputStats.characters },
          { label: "Lines", value: inputStats.lines },
          { label: "Bytes", value: inputStats.bytes },
        ],
        actions: (
          <ToolActions gap={2}>
            <ResetButton type="button" label="Clear" onClick={() => updateSource("", "Workspace cleared.")} />
            <Button variant="secondary" onClick={() => updateSource(samples[mode], modeLabel + " sample loaded.")}>
              Load Sample
            </Button>
          </ToolActions>
        ),
      }}
      validation={{
        state: result.error ? "invalid" : result.output ? "valid" : "empty",
        label: result.error ? "Check input" : savings.toFixed(1) + "% saved",
        message: result.error ?? (result.warnings.join(" ") || message),
      }}
      result={{
        title: "Minified Output",
        controls: (
          <ToolActions>
            <Button onClick={minifyInput} loading={isWorking}>{isWorking ? "Minifying..." : "Minify"}</Button>
          </ToolActions>
        ),
        field: {
          id: "minifier-output",
          label: "Result",
          value: result.output,
          rows: 13,
          placeholder: "Minified output will appear here...",
        },
        stats: [
          { label: "Characters", value: outputStats.characters },
          { label: "Lines", value: outputStats.lines },
          { label: "Bytes", value: outputStats.bytes },
        ],
        actions: (
          <ToolActions gap={2}>
            <CopyButton
              label="Copy Output"
              value={result.output}
              announce={false}
              disabled={isWorking}
              onEmpty={() => setMessage("Minify valid code before copying.")}
              onResult={(copied) => setMessage(copied
                ? "Minified output copied."
                : "Copy failed. Select the result and copy it manually.")}
            />
            <DownloadButton
              file={downloadFile}
              announce={false}
              disabled={isWorking}
              onEmpty={() => setMessage("Minify valid code before downloading.")}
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

async function minifyCode(value: string, mode: Mode): Promise<MinifyResult> {
  if (mode === "html") {
    const { minify: minifyHtml } = await import(
      "html-minifier-terser/dist/htmlminifier.esm.bundle"
    )
    const output = await minifyHtml(value, {
      collapseBooleanAttributes: true,
      collapseWhitespace: true,
      decodeEntities: true,
      minifyCSS: true,
      minifyJS: true,
      removeAttributeQuotes: true,
      removeComments: true,
      removeEmptyAttributes: true,
      removeOptionalTags: false,
      sortAttributes: true,
      sortClassName: true,
    })

    return { output, error: null, warnings: [] }
  }

  if (mode === "css") {
    const result = minifyCss(value, { restructure: true })
    return { output: result.css, error: null, warnings: [] }
  }

  const result = await minifyJs(value, {
    compress: true,
    format: {
      comments: false,
    },
    mangle: true,
  })

  return {
    output: result.code ?? "",
    error: result.code ? null : "JavaScript minifier did not return output.",
    warnings: [],
  }
}

function getModeLabel(mode: Mode) {
  if (mode === "html") {
    return "HTML"
  }

  if (mode === "css") {
    return "CSS"
  }

  return "JavaScript"
}
