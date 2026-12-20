"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowRightIcon, FilePdfIcon, GripVerticalIcon, RotateCcwIcon, RotateCwIcon, TrashIcon } from "@/components/icons"
import { FileProcessingWorkspace } from "@/components/tools/file-processing"
import { ErrorState } from "@/components/tools/states"
import { ToolActions, ToolResult } from "@/components/tools/workspace"
import { Button, IconButton } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/feedback"
import { Badge } from "@/components/ui/surface"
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

  async function handleFile(file: File) {
    if (loadOperation.current) return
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
    <FileProcessingWorkspace
      sourceTitle="Source PDF"
      pickerLabel="Choose PDF"
      description="Drop one PDF here or browse"
      accept="application/pdf,.pdf"
      onFile={handleFile}
      selectedFile={pdf ? { id: String(pdf.id), file: pdf.file } : undefined}
      onClear={() => {
        if (loadOperation.current) return
        setPdf(null)
        setError("")
      }}
      openingLabel={isReading ? "Opening PDF…" : undefined}
      error={error}
    >
      {pdf ? <PageWorkspace key={pdf.id} pdf={pdf} /> : null}
    </FileProcessingWorkspace>
  )
}

function originalPages(count: number): OrganizerPage[] {
  return Array.from({ length: count }, (_, index) => ({ number: index + 1, rotation: 0 }))
}

function PageWorkspace({ pdf }: { pdf: LoadedPdf }) {
  const [pages, setPages] = useState(() => originalPages(pdf.pageCount))
  const [dragged, setDragged] = useState<number | null>(null)
  const [dropTarget, setDropTarget] = useState<number | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState("")
  const [saveError, setSaveError] = useState("")
  const exportOperation = useRef<AbortController | null>(null)
  const orderList = useRef<HTMLOListElement>(null)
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
    <ToolResult
      title="Organize pages"
      description="Drag a thumbnail onto its new position, or use the arrow buttons. The order shown below is the download order."
      busy={isSaving}
      actions={(
        <ToolActions gap={2}>
          <Badge>{pages.length} of {pdf.pageCount} pages</Badge>
          <Button variant="secondary" disabled={!edited || isSaving} onClick={() => {
            setPages(originalPages(pdf.pageCount))
            clearDrag()
            setMessage("Original pages, order, and rotation restored.")
            setSaveError("")
          }}>
            Reset pages
          </Button>
          <Button loading={isSaving} onClick={exportPdf}>Download PDF</Button>
        </ToolActions>
      )}
      status={(
        <>
          <p role="status" aria-atomic="true" className="sr-only">{message}</p>
          {saveError ? <ErrorState title={saveError} /> : null}
          {unavailable ? <p className="text-mds-body-sm text-mds-muted-foreground">Previews are unavailable. You can still organize pages by number.</p> : null}
        </>
      )}
    >
      <ol ref={orderList} tabIndex={-1} aria-label="PDF page order" className="grid grid-cols-1 gap-mds-3 min-[440px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
        {pages.map(({ number, rotation }, index) => {
          const thumbnail = thumbnails[number]
          const loadingPreview = thumbnail === undefined && !unavailable
          return (
            <li
              key={number}
              className={`min-w-0 rounded-mds-lg border p-mds-3 transition-colors ${dropTarget === number
                ? "border-mds-focus-ring bg-mds-accent ring-2 ring-mds-focus-ring"
                : "border-mds-border bg-mds-background"} ${dragged === number ? "opacity-55" : ""}`}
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
                className="relative grid aspect-square cursor-grab touch-pan-y place-items-center overflow-hidden rounded-mds-md bg-white active:cursor-grabbing aria-disabled:cursor-default"
                aria-disabled={isSaving || undefined}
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
                  <div className="grid justify-items-center gap-mds-2 rounded-mds-sm bg-mds-surface p-mds-3 text-center text-mds-caption text-mds-muted-foreground">
                    {loadingPreview ? (
                      <Skeleton className="h-16 w-12" />
                    ) : <FilePdfIcon aria-hidden="true" className="size-8" />}
                    <span>{loadingPreview ? "Loading preview…" : "Preview unavailable"}</span>
                  </div>
                )}
                <span className="absolute top-mds-2 right-mds-2 rounded-mds-sm bg-mds-secondary p-mds-1 text-mds-secondary-foreground">
                  <GripVerticalIcon />
                </span>
              </div>
              <div className="mt-mds-3 flex flex-wrap items-baseline justify-between gap-mds-2">
                <p className="text-mds-label">Page {index + 1}</p>
                <p className="text-mds-caption text-mds-muted-foreground">Original {number}</p>
              </div>
              <ToolActions className="mt-mds-2" gap={1}>
                <IconButton disabled={isSaving || index === 0}
                  aria-label={`Move original page ${number} earlier`} title="Move earlier"
                  onClick={() => movePage(number, pages[index - 1].number)}
                  icon={<ArrowRightIcon className="rotate-180" />} />
                <IconButton disabled={isSaving || index === pages.length - 1}
                  aria-label={`Move original page ${number} later`} title="Move later"
                  onClick={() => movePage(number, pages[index + 1].number)}
                  icon={<ArrowRightIcon />} />
                <IconButton disabled={isSaving}
                  aria-label={`Rotate original page ${number} counterclockwise`} title="Rotate counterclockwise"
                  onClick={() => rotatePage(number, -90)}
                  icon={<RotateCcwIcon />} />
                <IconButton disabled={isSaving}
                  aria-label={`Rotate original page ${number} clockwise`} title="Rotate clockwise"
                  onClick={() => rotatePage(number, 90)}
                  icon={<RotateCwIcon />} />
                <IconButton className="enabled:text-mds-destructive-text" disabled={isSaving || pages.length === 1}
                  aria-label={`Remove original page ${number}`} title={pages.length === 1 ? "Keep at least one page" : "Remove page"}
                  onClick={(event) => {
                    if (document.activeElement === event.currentTarget) orderList.current?.focus({ preventScroll: true })
                    setPages(pages.filter((page) => page.number !== number))
                    setMessage(`Original page ${number} removed.`)
                  }}
                  icon={<TrashIcon />} />
              </ToolActions>
            </li>
          )
        })}
      </ol>
    </ToolResult>
  )
}
