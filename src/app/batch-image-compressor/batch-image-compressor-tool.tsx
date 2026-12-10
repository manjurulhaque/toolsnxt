"use client"

import { useEffect, useRef, useState } from "react"
import { FilePicker } from "@/components/form-controls"
import { ActionButton, SummaryTile, ToolPanel } from "@/components/tool-page"
import { Alert, Progress } from "@/components/ui/feedback"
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
    <>
      <ToolPanel>
        <fieldset disabled={job !== null} className="grid gap-5">
          <legend className="sr-only">Batch settings</legend>
          <FilePicker
            label="Choose images"
            description="Drop JPG, PNG, or WebP files here or browse"
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            multiple
            className="rounded-[1.4rem] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--accent-rust)] has-disabled:pointer-events-none has-disabled:opacity-50"
            onChange={(event) => {
              if (operation.current) return
              const added = Array.from(event.currentTarget.files ?? [], (file) => ({ id: nextId.current++, file }))
              event.currentTarget.value = ""
              if (added.length) {
                setItems((current) => [...current, ...added])
                setZipError("")
              }
            }}
          />
          <label className="grid gap-2 rounded-[1.2rem] bg-[var(--page-cream)] p-4">
            <span className="flex justify-between gap-3 text-sm font-semibold">
              <span>Image quality</span>
              <span className="tabular-nums">{quality}%</span>
            </span>
            <input
              type="range"
              min={1}
              max={100}
              value={quality}
              aria-valuetext={`${quality}%`}
              aria-describedby="batch-quality-help"
              onChange={(event) => {
                setQuality(Number(event.currentTarget.value))
                if (completed) resetResults()
              }}
              className="w-full accent-[var(--accent-rust)]"
            />
            <span id="batch-quality-help" className="text-xs text-[var(--ink-700)]">
              Lower quality can save more space. PNGs become WebP when the result is smaller.
            </span>
          </label>
          <div className="flex flex-wrap gap-2">
            <ActionButton onClick={compressBatch} disabled={!items.length || job !== null}>
              {job === "compress" ? "Compressing…" : "Compress images"}
            </ActionButton>
            <ActionButton variant="secondary" disabled={!items.length || job !== null} onClick={() => {
              items.forEach(({ result }) => releasePreview(result))
              setItems([])
              setCompleted(0)
              setZipError("")
            }}>
              Clear all
            </ActionButton>
          </div>
        </fieldset>
        {job ? (
          <div data-mds-theme="light" className="mt-4 grid gap-2 bg-transparent">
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
      </ToolPanel>

      <ToolPanel className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold">Images</h2>
            <p className="mt-1 text-sm text-[var(--ink-700)]">{items.length} selected{totals.count ? ` · ${totals.count} ready` : ""}</p>
          </div>
          {totals.count > 0 ? (
            <ActionButton onClick={downloadZip} disabled={job !== null}>
              {job === "zip" ? "Preparing ZIP…" : "Download ZIP"}
            </ActionButton>
          ) : null}
        </div>
        {zipError ? <Alert data-mds-theme="light" tone="error" announce="assertive" className="mt-3">{zipError}</Alert> : null}
        {totals.count > 0 ? (
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            <SummaryTile label="Original" value={formatBytes(totals.original)} />
            <SummaryTile label="Output" value={formatBytes(totals.output)} />
            <SummaryTile label="Saved" value={percentSaved(totals.original, totals.output)} />
          </div>
        ) : null}
        {items.length ? (
          <ul className="mt-4 divide-y divide-[var(--ink-900)]/10">
            {items.map(({ id, file, result, error }) => (
              <li key={id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
                {result ? (
                  // eslint-disable-next-line @next/next/no-img-element -- A local blob preview needs no optimization.
                  <img src={result.url} alt="" loading="lazy" className="size-12 rounded-lg bg-[var(--page-cream)] object-contain" />
                ) : null}
                <div className="min-w-0 flex-1 basis-32">
                  <p className="wrap-anywhere text-sm font-semibold">{file.name}</p>
                  <p className="mt-1 text-xs text-[var(--ink-700)]">
                    {formatBytes(file.size)}
                    {result ? ` → ${formatBytes(result.blob.size)} · ${percentSaved(file.size, result.blob.size)} saved` : ""}
                  </p>
                  {result?.note ? <p className="mt-1 text-xs text-[var(--ink-700)]">{result.note}</p> : null}
                  {error ? <Alert data-mds-theme="light" tone="error" className="mt-2">{error}</Alert> : null}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 text-sm font-semibold">
                  {result ? (
                    <a href={result.url} download={result.name} aria-label={`Download ${file.name}`} className="text-[var(--accent-rust)] hover:underline">
                      Download
                    </a>
                  ) : null}
                  <button
                    type="button"
                    disabled={job !== null}
                    aria-label={`Remove ${file.name}`}
                    className="text-[var(--ink-700)] hover:underline disabled:opacity-45"
                    onClick={() => {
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
          <p className="mt-4 rounded-[1.2rem] bg-[var(--page-cream)] p-4 text-sm text-[var(--ink-700)]">
            Add images to compare file sizes and download the results.
          </p>
        )}
      </ToolPanel>
    </>
  )
}
