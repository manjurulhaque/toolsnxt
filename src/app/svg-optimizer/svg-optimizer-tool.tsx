"use client"

import { optimize } from "svgo/browser"
import type { Config } from "svgo/browser"
import { useMemo, useRef, useState, useSyncExternalStore } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { CopyButton, DownloadButton, ResetButton } from "@/components/tools/actions"
import { FilePicker } from "@/components/tools/files"
import { TextEditor } from "@/components/tools/text-processing"
import { ToolActions, ToolDetails, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/selection-controls"
import { Badge } from "@/components/ui/surface"
import { getTextStats } from "@/lib/browser-actions"

type OptimizeResult = {
  output: string
  error: string | null
}

const sampleSvg = `<svg width="240" height="160" viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg">
  <!-- Sample SVG for optimization -->
  <title>Web Tools Mark</title>
  <desc>A simple layered icon</desc>
  <rect id="background" x="12" y="12" width="216" height="136" rx="18" fill="#f5efe6"/>
  <circle id="accent" cx="82" cy="80" r="34" fill="#c76b3e"/>
  <path id="spark" d="M130 48 L174 80 L130 112 Z" fill="#212529"/>
  <path d="M75.000 80.000 C75.000 65.000 89.000 65.000 89.000 80.000 C89.000 95.000 75.000 95.000 75.000 80.000 Z" fill="#ffffff"/>
</svg>`

const subscribeToBrowser = () => () => {}

export function SvgOptimizerTool() {
  const [inputSvg, setInputSvg] = useState(sampleSvg)
  const [result, setResult] = useState<OptimizeResult>({ output: "", error: null })
  const [message, setMessage] = useState("Paste SVG markup or upload an SVG file to optimize it locally.")
  const [multipass, setMultipass] = useState(true)
  const [preserveIds, setPreserveIds] = useState(false)
  const [removeDimensions, setRemoveDimensions] = useState(false)
  const [prefixIds, setPrefixIds] = useState(false)
  const [fileError, setFileError] = useState("")
  const fileRequest = useRef(0)
  const browserReady = useSyncExternalStore(subscribeToBrowser, () => true, () => false)

  const inputStats = useMemo(() => getSvgStats(inputSvg, browserReady), [inputSvg, browserReady])
  const outputStats = useMemo(() => getSvgStats(result.output, browserReady), [result.output, browserReady])
  const previewSvg = result.output || inputSvg
  const previewIsSvg = result.output ? outputStats.isSvg : inputStats.isSvg
  const previewUrl = useMemo(() => previewIsSvg ? svgToDataUrl(previewSvg) : "", [previewSvg, previewIsSvg])
  const dataUri = useMemo(() => svgToDataUrl(result.output), [result.output])
  const downloadFile = useMemo(() => result.output.trim() ? {
    blob: new Blob([result.output], { type: "image/svg+xml;charset=utf-8" }),
    name: "optimized.svg",
  } : null, [result.output])
  const savings = useMemo(() => {
    if (!result.output || inputStats.bytes === 0) {
      return 0
    }

    return Math.max(0, ((inputStats.bytes - outputStats.bytes) / inputStats.bytes) * 100)
  }, [inputStats.bytes, outputStats.bytes, result.output])

  function updateSource(value: string, status: string) {
    fileRequest.current += 1
    setInputSvg(value)
    setResult({ output: "", error: null })
    setFileError("")
    setMessage(status)
  }

  async function handleFile(file: File) {
    const request = ++fileRequest.current
    setFileError("")
    if (file.type !== "image/svg+xml" && !file.name.toLowerCase().endsWith(".svg")) {
      setFileError("Choose an SVG file.")
      return
    }

    try {
      const text = await file.text()
      if (request === fileRequest.current) updateSource(text, `${file.name} loaded.`)
    } catch {
      if (request === fileRequest.current) setFileError("That SVG file could not be read.")
    }
  }

  function optimizeSvg() {
    if (!inputSvg.trim()) {
      setResult({ output: "", error: "Paste SVG markup before optimizing." })
      setMessage("Paste SVG markup before optimizing.")
      return
    }

    try {
      const plugins: NonNullable<Config["plugins"]> = [
        {
          name: "preset-default",
          params: {
            overrides: {
              cleanupIds: preserveIds ? false : undefined,
              removeViewBox: false,
            },
          },
        },
        "sortAttrs",
      ]

      if (removeDimensions) {
        plugins.push("removeDimensions")
      }

      if (prefixIds) {
        plugins.push({ name: "prefixIds", params: { prefix: "svg" } })
      }

      const optimized = optimize(inputSvg, {
        multipass,
        plugins,
      })

      setResult({ output: optimized.data, error: null })
      const nextOutputBytes = getTextStats(optimized.data).bytes
      const nextSavings =
        inputStats.bytes > 0 ? Math.max(0, ((inputStats.bytes - nextOutputBytes) / inputStats.bytes) * 100) : 0
      setMessage(`Optimized SVG with ${nextSavings.toFixed(1)}% estimated savings.`)
    } catch (error) {
      setResult({
        output: "",
        error: error instanceof Error ? error.message : "Could not optimize this SVG.",
      })
      setMessage("SVG optimization failed.")
    }
  }

  return (
    <ToolWorkspace settings={(
      <ToolSettings title="Source SVG">
        <TextEditor id="svg-input" label="SVG input" value={inputSvg} mono rows={16}
          onChange={(value) => updateSource(value, "SVG input updated.")}
          placeholder="<svg>...</svg>" invalid={Boolean(result.error)}
          describedBy={result.error ? "svg-input-error" : undefined}
          run={{ onSubmit: optimizeSvg }} />
        <FilePicker label="Choose SVG" description="Load an .svg file from your device." accept="image/svg+xml,.svg"
          error={fileError} onFiles={([file]) => handleFile(file)} />
        <ToolDetails details={svgDetails(inputStats)} />
        <ToolActions gap={2}>
          <ResetButton type="button" label="Clear" onClick={() => updateSource("", "Workspace cleared.")} />
          <Button variant="secondary" onClick={() => updateSource(sampleSvg, "Sample SVG loaded.")}>Load Sample</Button>
        </ToolActions>
      </ToolSettings>
    )}>
      <Stack gap={4}>
        <ToolResult title="Output" actions={<Badge>{result.error ? "Check input" : savings.toFixed(1) + "% saved"}</Badge>}>
          <Stack gap={3} className="@container">
            <fieldset className="min-w-0">
              <legend className="text-mds-label">Optimization options</legend>
              <div className="grid gap-x-mds-3 @md:grid-cols-2">
                <Checkbox label="Multipass optimization" checked={multipass} onChange={(event) => setMultipass(event.target.checked)} />
                <Checkbox label="Preserve IDs" checked={preserveIds} onChange={(event) => setPreserveIds(event.target.checked)} />
                <Checkbox label="Remove width and height" checked={removeDimensions} onChange={(event) => setRemoveDimensions(event.target.checked)} />
                <Checkbox label="Prefix IDs" checked={prefixIds} onChange={(event) => setPrefixIds(event.target.checked)} />
              </div>
            </fieldset>
            <ToolActions gap={2}>
              <Button onClick={optimizeSvg}>Optimize</Button>
            </ToolActions>
            <p role="status" id="svg-input-error"
              className={result.error ? "wrap-anywhere whitespace-pre-wrap text-mds-body-sm text-mds-destructive-text" : "wrap-anywhere text-mds-body-sm text-mds-muted-foreground"}>
              {result.error ?? message}
            </p>
            <TextEditor id="svg-output" label="Optimized SVG" value={result.output} mono rows={10}
              placeholder="Optimized SVG will appear here." />
            <ToolDetails details={svgDetails(outputStats)} />
            <ToolActions gap={2}>
              <CopyButton label="Copy SVG" value={result.output} announce={false}
                onResult={(copied) => setMessage(copied ? "Optimized SVG copied." : "Copy failed. Select the result and copy it manually.")} />
              <CopyButton label="Copy Data URI" value={dataUri} announce={false}
                onResult={(copied) => setMessage(copied ? "Data URI copied." : "Copy failed. Select the data URI and copy it manually.")} />
              <DownloadButton label="Download" file={downloadFile} announce={false}
                onResult={(started) => setMessage(started ? "Downloaded optimized.svg." : "Could not start the download. Try again.")} />
            </ToolActions>
          </Stack>
        </ToolResult>
        <ToolResult title="Rendered SVG" actions={<Badge>{previewUrl ? "Ready" : "No SVG"}</Badge>}>
          <Stack gap={3}>
            <div className="grid min-h-48 place-items-center rounded-mds-lg border border-mds-border bg-mds-background p-mds-4">
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- The data URL is rendered in an image context.
                <img src={previewUrl} alt="SVG preview" className="max-h-80 w-full max-w-full object-contain" />
              ) : (
                <p className="text-mds-body-sm text-mds-muted-foreground">SVG preview will appear here.</p>
              )}
            </div>
            <TextEditor id="svg-data-uri" label="Data URI" value={dataUri} mono rows={4}
              placeholder="Data URI will appear after optimization." />
          </Stack>
        </ToolResult>
      </Stack>
    </ToolWorkspace>
  )
}

function svgDetails(stats: ReturnType<typeof getSvgStats>) {
  return [
    { label: "Characters", value: String(stats.characters) },
    { label: "Elements", value: String(stats.elements) },
    { label: "Bytes", value: String(stats.bytes) },
  ]
}

function getSvgStats(value: string, browserReady: boolean) {
  const textStats = getTextStats(value)

  if (!value.trim() || !browserReady) {
    return { ...textStats, elements: 0, isSvg: false }
  }

  const document = new DOMParser().parseFromString(value, "image/svg+xml")
  const parserError = document.querySelector("parsererror")

  if (parserError) {
    return { ...textStats, elements: 0, isSvg: false }
  }

  return { ...textStats, elements: document.querySelectorAll("*").length, isSvg: document.documentElement.localName === "svg" }
}

function svgToDataUrl(value: string) {
  if (!value.trim() || !value.includes("<svg")) {
    return ""
  }

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(value)}`
}
