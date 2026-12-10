"use client"

import { useEffect, useRef, useState, type ChangeEvent } from "react"
import { FilePicker } from "@/components/form-controls"
import { ArrowRightIcon, FilePdfIcon, GripVerticalIcon, RotateCcwIcon, RotateCwIcon, TrashIcon } from "@/components/icons"
import { ActionButton, PanelHeader, ToolPanel } from "@/components/tool-page"
import { Alert, Skeleton } from "@/components/ui/feedback"
import { downloadBlob } from "@/lib/browser-actions"
import { usePdfThumbnails } from "./use-pdf-thumbnails"

type LoadedPdf = { id: number; file: File; pageCount: number }
type OrganizerPage = { number: number; rotation: number }

export function PdfPageOrganizerTool() {
  const [pdf, setPdf] = useState<LoadedPdf | null>(null)
  const [isReading, setIsReading] = useState(false)
  const [error, setError] = useState("")
  const loadOperation = useRef<AbortController | null>(null)
  const nextId = useRef(0)

  useEffect(() => () => loadOperation.current?.abort(), [])

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ""
    if (!file || loadOperation.current) return
    if (file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)) {
      setError("Choose a PDF file.")
      return
    }

    const operation = new AbortController()
    loadOperation.current = operation
    setIsReading(true)
    setError("")
    try {
      const [{ PDFDocument }, bytes] = await Promise.all([import("pdf-lib"), file.arrayBuffer()])
      if (operation.signal.aborted) return
      const document = await PDFDocument.load(bytes)
      if (operation.signal.aborted) return
      const pageCount = document.getPageCount()
      if (pageCount === 0) {
        setError("This PDF has no pages to organize.")
        return
      }
      setPdf({ id: nextId.current++, file, pageCount })
    } catch {
      if (!operation.signal.aborted) setError("This PDF could not be opened. Choose an unlocked, readable PDF.")
    } finally {
      loadOperation.current = null
      if (!operation.signal.aborted) setIsReading(false)
    }
  }

  return (
    <>
      <ToolPanel className="lg:col-span-2">
        <fieldset disabled={isReading}>
          <legend className="sr-only">Source PDF</legend>
          <FilePicker
            label="Choose PDF"
            description="Drop one PDF here or browse"
            accept="application/pdf,.pdf"
            onChange={handleFile}
            selectedFileName={pdf?.file.name}
            selectedFileSize={pdf?.file.size}
            onClear={() => {
              if (loadOperation.current) return
              setPdf(null)
              setError("")
            }}
            className="rounded-[1.4rem] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--accent-rust)] has-disabled:pointer-events-none has-disabled:opacity-50"
            compact
          />
        </fieldset>
        {isReading ? <p role="status" className="mt-3 text-sm">Opening PDF…</p> : null}
        {error ? <Alert data-mds-theme="light" tone="error" announce="assertive" className="mt-3">{error}</Alert> : null}
      </ToolPanel>
      {pdf ? <PageWorkspace key={pdf.id} pdf={pdf} /> : null}
    </>
  )
}

function originalPages(count: number): OrganizerPage[] {
  return Array.from({ length: count }, (_, index) => ({ number: index + 1, rotation: 0 }))
}

const pageActionClass = "inline-flex size-9 items-center justify-center rounded-lg border border-[var(--ink-900)]/10 bg-white transition hover:bg-[var(--page-cream)] disabled:opacity-35"

function PageWorkspace({ pdf }: { pdf: LoadedPdf }) {
  const [pages, setPages] = useState(() => originalPages(pdf.pageCount))
  const [dragged, setDragged] = useState<number | null>(null)
  const [dropTarget, setDropTarget] = useState<number | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState("")
  const [saveError, setSaveError] = useState("")
  const exportOperation = useRef<AbortController | null>(null)
  const { thumbnails, unavailable } = usePdfThumbnails(pdf.file)

  useEffect(() => () => exportOperation.current?.abort(), [])

  const edited = pages.length !== pdf.pageCount || pages.some((page, index) => page.number !== index + 1 || page.rotation !== 0)

  function movePage(source: number, target: number) {
    const from = pages.findIndex((page) => page.number === source)
    const to = pages.findIndex((page) => page.number === target)
    if (from < 0 || to < 0 || from === to || exportOperation.current) return
    const next = [...pages]
    const [page] = next.splice(from, 1)
    next.splice(to, 0, page)
    setPages(next)
    setMessage(`Original page ${source} moved to position ${to + 1}.`)
  }

  function rotatePage(number: number, degrees: number) {
    setPages(pages.map((page) => page.number === number
      ? { ...page, rotation: (page.rotation + degrees + 360) % 360 }
      : page))
    setMessage(`Original page ${number} rotated ${degrees > 0 ? "clockwise" : "counterclockwise"}.`)
  }

  function clearDrag() {
    setDragged(null)
    setDropTarget(null)
  }

  async function exportPdf() {
    if (exportOperation.current) return
    const operation = new AbortController()
    exportOperation.current = operation
    clearDrag()
    setIsSaving(true)
    setSaveError("")
    setMessage("Preparing PDF download.")
    try {
      const [{ PDFDocument, degrees }, bytes] = await Promise.all([import("pdf-lib"), pdf.file.arrayBuffer()])
      if (operation.signal.aborted) return
      const source = await PDFDocument.load(bytes)
      const output = await PDFDocument.create()
      const copies = await output.copyPages(source, pages.map((page) => page.number - 1))
      copies.forEach((page, index) => {
        const rotation = pages[index].rotation
        if (rotation) page.setRotation(degrees((page.getRotation().angle + rotation + 360) % 360))
        output.addPage(page)
      })
      const saved = await output.save()
      if (operation.signal.aborted) return
      const name = pdf.file.name.replace(/\.pdf$/i, "") || "document"
      downloadBlob(new Blob([new Uint8Array(saved)], { type: "application/pdf" }), `${name}-organized.pdf`)
      setMessage(`Downloaded a PDF with ${pages.length} ${pages.length === 1 ? "page" : "pages"}.`)
    } catch {
      if (!operation.signal.aborted) {
        setMessage("")
        setSaveError("Could not create the edited PDF. Your page edits are still available.")
      }
    } finally {
      exportOperation.current = null
      if (!operation.signal.aborted) setIsSaving(false)
    }
  }

  return (
    <ToolPanel className="lg:col-span-2">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PanelHeader eyebrow="Page order" title="Organize pages" badge={`${pages.length} of ${pdf.pageCount} pages`} />
        <div className="flex flex-wrap gap-2">
          <ActionButton variant="secondary" disabled={!edited || isSaving} onClick={() => {
            setPages(originalPages(pdf.pageCount))
            clearDrag()
            setMessage("Original pages, order, and rotation restored.")
            setSaveError("")
          }}>
            Reset pages
          </ActionButton>
          <ActionButton disabled={isSaving} onClick={exportPdf}>
            {isSaving ? "Preparing PDF…" : "Download PDF"}
          </ActionButton>
        </div>
      </div>
      <p className="mt-3 text-sm text-[var(--ink-700)]">
        Drag a thumbnail onto its new position, or use the arrow buttons. The order shown below is the download order.
      </p>
      <p role="status" aria-atomic="true" className="sr-only">{message}</p>
      {saveError ? <Alert data-mds-theme="light" tone="error" announce="assertive" className="mt-3">{saveError}</Alert> : null}
      {unavailable ? <p className="mt-3 text-sm text-[var(--ink-700)]">Previews are unavailable. You can still organize pages by number.</p> : null}
      <ol className="mt-5 grid grid-cols-1 gap-3 min-[440px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {pages.map(({ number, rotation }, index) => {
          const thumbnail = thumbnails[number]
          const loadingPreview = thumbnail === undefined && !unavailable
          return (
            <li
              key={number}
              className={`min-w-0 rounded-2xl border p-3 transition ${dropTarget === number
                ? "border-[var(--accent-rust)] bg-[var(--accent-rust)]/10 ring-2 ring-[var(--accent-rust)]"
                : "border-[var(--ink-900)]/10 bg-[var(--page-cream)]"} ${dragged === number ? "opacity-55" : ""}`}
              onDragOver={(event) => {
                if (dragged === null || dragged === number || isSaving) return
                event.preventDefault()
                event.dataTransfer.dropEffect = "move"
                setDropTarget(number)
              }}
              onDragLeave={(event) => {
                if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return
                setDropTarget((current) => current === number ? null : current)
              }}
              onDrop={(event) => {
                if (dragged === null) return
                event.preventDefault()
                movePage(dragged, number)
                clearDrag()
              }}
            >
              <div
                draggable={!isSaving}
                aria-busy={loadingPreview || undefined}
                onDragStart={(event) => {
                  if (isSaving) {
                    event.preventDefault()
                    return
                  }
                  event.dataTransfer.effectAllowed = "move"
                  event.dataTransfer.setData("text/plain", String(number))
                  setDragged(number)
                }}
                onDragEnd={clearDrag}
                className="relative grid aspect-square cursor-grab touch-pan-y place-items-center overflow-hidden rounded-xl bg-white active:cursor-grabbing"
              >
                {thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element -- The preview is a local blob.
                  <img
                    src={thumbnail}
                    alt={`Preview of original page ${number}`}
                    draggable={false}
                    loading="lazy"
                    className="pointer-events-none absolute size-[88%] object-contain"
                    style={{ transform: `rotate(${rotation}deg)` }}
                  />
                ) : (
                  <div className="grid justify-items-center gap-2 p-3 text-center text-xs text-[var(--ink-700)]">
                    {loadingPreview ? (
                      <Skeleton data-mds-theme="light" className="h-16 w-12" />
                    ) : <FilePdfIcon aria-hidden="true" className="size-8" />}
                    <span>{loadingPreview ? "Loading preview…" : "Preview unavailable"}</span>
                  </div>
                )}
                <span className="absolute top-2 right-2 rounded-md bg-[var(--page-cream)] p-1 text-[var(--ink-700)]">
                  <GripVerticalIcon />
                </span>
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <p className="text-sm font-semibold">Page {index + 1}</p>
                <p className="text-xs text-[var(--ink-700)]">Original {number}</p>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                <button type="button" className={pageActionClass} disabled={isSaving || index === 0}
                  aria-label={`Move original page ${number} earlier`} title="Move earlier"
                  onClick={() => movePage(number, pages[index - 1].number)}>
                  <ArrowRightIcon className="size-4 rotate-180" />
                </button>
                <button type="button" className={pageActionClass} disabled={isSaving || index === pages.length - 1}
                  aria-label={`Move original page ${number} later`} title="Move later"
                  onClick={() => movePage(number, pages[index + 1].number)}>
                  <ArrowRightIcon />
                </button>
                <button type="button" className={pageActionClass} disabled={isSaving}
                  aria-label={`Rotate original page ${number} counterclockwise`} title="Rotate counterclockwise"
                  onClick={() => rotatePage(number, -90)}>
                  <RotateCcwIcon />
                </button>
                <button type="button" className={pageActionClass} disabled={isSaving}
                  aria-label={`Rotate original page ${number} clockwise`} title="Rotate clockwise"
                  onClick={() => rotatePage(number, 90)}>
                  <RotateCwIcon />
                </button>
                <button type="button" className={`${pageActionClass} text-[var(--accent-rust)]`} disabled={isSaving || pages.length === 1}
                  aria-label={`Remove original page ${number}`} title={pages.length === 1 ? "Keep at least one page" : "Remove page"}
                  onClick={() => {
                    setPages(pages.filter((page) => page.number !== number))
                    setMessage(`Original page ${number} removed.`)
                  }}>
                  <TrashIcon />
                </button>
              </div>
            </li>
          )
        })}
      </ol>
    </ToolPanel>
  )
}
