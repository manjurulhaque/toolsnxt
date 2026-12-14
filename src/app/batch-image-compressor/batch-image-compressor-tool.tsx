"use client"

import { useEffect, useRef, useState } from "react"
import { ResetButton } from "@/components/tools/actions"
import { FilePicker } from "@/components/tools/files"
import { ToolActions, ToolDetails, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Alert, Progress } from "@/components/ui/feedback"
import { Slider } from "@/components/ui/selection-controls"
import { downloadBlob } from "@/lib/browser-actions"
import { formatBytes } from "@/lib/numbers"
import { compressImage } from "./compress-image"

type Result = Awaited<ReturnType<typeof compressImage>> & { url: string }
type ImageItem = { id: number; file: File; result?: Result; error?: string }
type Job = "compress" | "zip"

function percentSaved(original: number, output: number) {
  return original ? `${Number((((original - output) / original) * 100).toFixed(1))}%` : "0%"
}

export function BatchImageCompressorTool() {
  const [items, setItems] = useState<ImageItem[]>([])
  const [quality, setQuality] = useState(80)
  const [job, setJob] = useState<Job | null>(null)
  const [completed, setCompleted] = useState(0)
  const [zipError, setZipError] = useState("")
  const nextId = useRef(0)
  const operation = useRef<AbortController | null>(null)
  const previewUrls = useRef(new Set<string>())
  const pickerRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const urls = previewUrls.current
    return () => {
      operation.current?.abort()
      urls.forEach((url) => URL.revokeObjectURL(url))
      urls.clear()
    }
  }, [])

  function releasePreview(result?: Result) {
    if (!result) return
    URL.revokeObjectURL(result.url)
    previewUrls.current.delete(result.url)
  }

  function resetResults() {
    items.forEach(({ result }) => releasePreview(result))
    setItems(items.map(({ id, file }) => ({ id, file })))
    setCompleted(0)
    setZipError("")
  }

  async function compressBatch() {
    if (operation.current || !items.length) return
    const controller = new AbortController()
    operation.current = controller
    setJob("compress")
    resetResults()

    const processed: ImageItem[] = []
    try {
      for (const { id, file } of items) {
        if (controller.signal.aborted) break
        try {
          const output = await compressImage(file, quality / 100)
          if (controller.signal.aborted) break
          const url = URL.createObjectURL(output.blob)
          previewUrls.current.add(url)
          processed.push({ id, file, result: { ...output, url } })
        } catch {
          processed.push({ id, file, error: "Could not compress this file. Choose a readable JPG, PNG, or WebP image." })
        }
        if (!controller.signal.aborted) setCompleted(processed.length)
      }
      if (!controller.signal.aborted) setItems(processed)
    } finally {
      operation.current = null
      if (!controller.signal.aborted) setJob(null)
    }
  }

  const totals = items.reduce(
    (sum, { file, result }) => result
      ? { count: sum.count + 1, original: sum.original + file.size, output: sum.output + result.blob.size }
      : sum,
    { count: 0, original: 0, output: 0 },
  )

  async function downloadZip() {
    if (operation.current || !totals.count) return
    const controller = new AbortController()
    operation.current = controller
    setJob("zip")
    setZipError("")
    try {
      const { default: JSZip } = await import("jszip")
      if (controller.signal.aborted) return
      const zip = new JSZip()
      const names = new Set<string>()
      for (const { result } of items) {
        if (!result) continue
        const safeName = result.name.replace(/[\\/]/g, "_").trim()
        const dot = safeName.lastIndexOf(".")
        const stem = (dot > 0 ? safeName.slice(0, dot) : safeName).replace(/^\.+$/, "") || "image"
        const extension = dot > 0 && dot < safeName.length - 1 ? safeName.slice(dot) : ""
        let name = `${stem}${extension}`
        for (let suffix = 2; names.has(name.toLowerCase()); suffix++) {
          name = `${stem}-${suffix}${extension}`
        }
        names.add(name.toLowerCase())
        zip.file(name, result.blob)
      }
      const archive = await zip.generateAsync({ type: "blob" })
      if (!controller.signal.aborted) downloadBlob(archive, "compressed-images.zip")
    } catch {
      if (!controller.signal.aborted) setZipError("Could not create the ZIP. Individual downloads are still available.")
    } finally {
      operation.current = null
      if (!controller.signal.aborted) setJob(null)
    }
  }

  const failureCount = items.filter(({ error }) => error).length
  let status = totals.count || failureCount ? `${totals.count} ready to download. ${failureCount} failed.` : ""
  if (job === "compress") status = "Compressing images"
  if (job === "zip") status = "Preparing ZIP"

  return (
    <ToolWorkspace settings={(
      <ToolSettings title="Batch settings">
        <fieldset disabled={job !== null} className="grid min-w-0 gap-mds-4">
          <legend className="sr-only">Image selection and quality</legend>
          <FilePicker
            inputRef={pickerRef}
            label="Choose images"
            description="Drop JPG, PNG, or WebP files here or browse"
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            multiple
            disabled={job !== null}
            onFiles={(files) => {
              if (operation.current) return
              const added = files.map((file) => ({ id: nextId.current++, file }))
              setItems((current) => [...current, ...added])
              setZipError("")
            }}
          />
          <div className="grid gap-mds-2 rounded-mds-md bg-mds-background p-mds-3">
            <div className="flex flex-wrap justify-between gap-mds-2 text-mds-label">
              <label htmlFor="batch-quality">Image quality</label>
              <span className="tabular-nums" aria-hidden="true">{quality}%</span>
            </div>
            <Slider
              id="batch-quality"
              min={1}
              max={100}
              value={quality}
              aria-valuetext={`${quality}%`}
              aria-describedby="batch-quality-help"
              onChange={(event) => {
                setQuality(Number(event.currentTarget.value))
                if (completed) resetResults()
              }}
            />
            <p id="batch-quality-help" className="text-mds-caption text-mds-muted-foreground">
              Lower quality can save more space. PNGs become WebP when the result is smaller.
            </p>
          </div>
          <ToolActions gap={2}>
            <Button onClick={compressBatch} disabled={!items.length || job !== null}>
              {job === "compress" ? "Compressing…" : "Compress images"}
            </Button>
            <ResetButton type="button" label="Clear all" disabled={!items.length || job !== null}
              onClick={() => {
                items.forEach(({ result }) => releasePreview(result))
                setItems([])
                setCompleted(0)
                setZipError("")
                pickerRef.current?.focus()
              }}
            />
          </ToolActions>
        </fieldset>
        {job ? (
          <div className="grid gap-mds-2">
            {job === "compress" ? (
              <>
                <Progress max={items.length} value={completed} aria-label="Compression progress" />
                <p className="text-mds-body-sm text-mds-muted-foreground">{completed} of {items.length} processed</p>
              </>
            ) : (
              <>
                <Progress aria-label="ZIP preparation progress" />
                <p className="text-mds-body-sm text-mds-muted-foreground">Preparing ZIP…</p>
              </>
            )}
          </div>
        ) : null}
        <p role="status" className="sr-only">{status}</p>
      </ToolSettings>
    )}>
      <ToolResult
        title="Images"
        description={`${items.length} selected${totals.count ? ` · ${totals.count} ready` : ""}`}
        actions={totals.count > 0 ? (
          <Button onClick={downloadZip} disabled={job !== null}>
            {job === "zip" ? "Preparing ZIP…" : "Download ZIP"}
          </Button>
        ) : null}
        status={zipError ? <Alert tone="error" announce="assertive">{zipError}</Alert> : null}
        busy={job === "compress"}
      >
        {totals.count > 0 ? (
          <ToolDetails details={[
            { label: "Original", value: formatBytes(totals.original) },
            { label: "Output", value: formatBytes(totals.output) },
            { label: "Saved", value: percentSaved(totals.original, totals.output) },
          ]} />
        ) : null}
        {items.length ? (
          <ul ref={listRef} tabIndex={-1} aria-label="Selected images"
            className="divide-y divide-mds-border focus-visible:outline-2 focus-visible:outline-mds-focus-ring">
            {items.map(({ id, file, result, error }) => (
              <li key={id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
                {result ? (
                  // eslint-disable-next-line @next/next/no-img-element -- A local blob preview needs no optimization.
                  <img src={result.url} alt="" loading="lazy" className="size-12 rounded-lg bg-[var(--page-cream)] object-contain" />
                ) : null}
                <div className="min-w-0 flex-1 basis-32">
                  <p className="wrap-anywhere text-mds-label">{file.name}</p>
                  <p className="mt-1 text-mds-caption text-mds-muted-foreground">
                    {formatBytes(file.size)}
                    {result ? ` → ${formatBytes(result.blob.size)} · ${percentSaved(file.size, result.blob.size)} saved` : ""}
                  </p>
                  {result?.note ? <p className="mt-1 text-mds-caption text-mds-muted-foreground">{result.note}</p> : null}
                  {error ? <Alert tone="error" className="mt-mds-2">{error}</Alert> : null}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 text-sm font-semibold">
                  {result ? (
                    <a href={result.url} download={result.name} aria-label={`Download ${file.name}`} className="text-mds-primary hover:underline">
                      Download
                    </a>
                  ) : null}
                  <button
                    type="button"
                    disabled={job !== null}
                    aria-label={`Remove ${file.name}`}
                    className="text-mds-muted-foreground hover:underline disabled:opacity-45"
                    onClick={(event) => {
                      if (document.activeElement === event.currentTarget) {
                        if (items.length === 1) pickerRef.current?.focus()
                        else listRef.current?.focus({ preventScroll: true })
                      }
                      releasePreview(result)
                      setItems((current) => current.filter((item) => item.id !== id))
                      setZipError("")
                    }}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-mds-md bg-mds-background p-mds-4 text-mds-body-sm text-mds-muted-foreground">
            Add images to compare file sizes and download the results.
          </p>
        )}
      </ToolResult>
    </ToolWorkspace>
  )
}
