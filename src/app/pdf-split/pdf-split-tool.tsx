"use client"

import { PDFDocument } from "pdf-lib"
import { useRef, useState } from "react"
import { DownloadIcon } from "@/components/icons"
import { ResetButton } from "@/components/tools/actions"
import { FileList, FilePicker } from "@/components/tools/files"
import { ToolActions, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { FormField, Input } from "@/components/ui/field"
import { Badge } from "@/components/ui/surface"
import { requestBlobDownload } from "@/lib/browser-actions"

type LoadedPdf = {
  file: File
  pageCount: number
}

type SplitMode = "range" | "pages"

export function PdfSplitTool() {
  const [pdfFile, setPdfFile] = useState<LoadedPdf | null>(null)
  const [mode, setMode] = useState<SplitMode>("range")
  const [startPage, setStartPage] = useState(1)
  const [endPage, setEndPage] = useState(1)
  const [job, setJob] = useState<"reading" | "splitting" | null>(null)
  const [fileError, setFileError] = useState("")
  const [message, setMessage] = useState("Select a PDF file to split or extract pages locally.")
  const operation = useRef(false)
  const picker = useRef<HTMLInputElement>(null)
  const rangeStart = useRef<HTMLInputElement>(null)

  const isWorking = job !== null
  const pageCount = pdfFile?.pageCount ?? 0
  const start = clampPage(startPage, pageCount)
  const end = clampPage(endPage, pageCount)
  const selectedPageCount = pdfFile ? Math.max(0, end - start + 1) : 0
  const rangeError = pdfFile && start > end ? "Start page must be before or equal to end page." : ""

  async function handleFile(file: File) {
    if (operation.current) return
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setFileError("Choose a PDF file.")
      setMessage("Choose a PDF file.")
      return
    }

    operation.current = true
    setFileError("")
    setJob("reading")
    setMessage("Reading PDF details...")

    try {
      const bytes = await file.arrayBuffer()
      const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true })
      const pageCount = pdf.getPageCount()
      if (pageCount === 0) {
        setPdfFile(null)
        setFileError("This PDF contains no pages.")
        setMessage("This PDF contains no pages.")
        return
      }

      setPdfFile({ file, pageCount })
      setStartPage(1)
      setEndPage(pageCount)
      setMessage(`${file.name} loaded with ${pageCount} page${pageCount === 1 ? "" : "s"}.`)
    } catch (error) {
      console.error("PDF load failed", error)
      setPdfFile(null)
      setFileError("That PDF could not be read. Password-protected PDFs may not be supported.")
      setMessage("That PDF could not be read. Password-protected PDFs may not be supported.")
    } finally {
      operation.current = false
      setJob(null)
    }
  }

  function clearFile() {
    setPdfFile(null)
    setFileError("")
    setStartPage(1)
    setEndPage(1)
    setMessage("Selection cleared.")
    picker.current?.focus()
  }

  async function downloadRange() {
    if (operation.current) return
    if (!pdfFile) {
      setMessage("Choose a PDF before splitting.")
      return
    }

    if (rangeError) {
      rangeStart.current?.focus()
      return
    }

    operation.current = true
    setJob("splitting")
    setMessage("Extracting selected pages...")

    try {
      const sourcePdf = await PDFDocument.load(await pdfFile.file.arrayBuffer(), {
        ignoreEncryption: true,
      })
      const outputPdf = await PDFDocument.create()
      const pageIndexes = Array.from({ length: end - start + 1 }, (_, index) => start + index - 1)
      const copiedPages = await outputPdf.copyPages(sourcePdf, pageIndexes)
      copiedPages.forEach((page) => outputPdf.addPage(page))

      await downloadPdf(outputPdf, `${stripExtension(pdfFile.file.name)}-pages-${start}-${end}.pdf`)
      setMessage(`Downloaded ${selectedPageCount} selected page${selectedPageCount === 1 ? "" : "s"}.`)
    } catch (error) {
      console.error("PDF range split failed", error)
      setMessage("Something went wrong while extracting those pages.")
    } finally {
      operation.current = false
      setJob(null)
    }
  }

  async function downloadEveryPage() {
    if (operation.current) return
    if (!pdfFile) {
      setMessage("Choose a PDF before splitting.")
      return
    }

    operation.current = true
    setJob("splitting")
    setMessage("Splitting PDF into individual pages...")

    try {
      const sourcePdf = await PDFDocument.load(await pdfFile.file.arrayBuffer(), {
        ignoreEncryption: true,
      })

      for (let pageIndex = 0; pageIndex < sourcePdf.getPageCount(); pageIndex += 1) {
        const outputPdf = await PDFDocument.create()
        const [page] = await outputPdf.copyPages(sourcePdf, [pageIndex])
        outputPdf.addPage(page)
        await downloadPdf(
          outputPdf,
          `${stripExtension(pdfFile.file.name)}-page-${String(pageIndex + 1).padStart(2, "0")}.pdf`,
        )
      }

      setMessage(`Downloaded ${sourcePdf.getPageCount()} individual page PDFs.`)
    } catch (error) {
      console.error("PDF page split failed", error)
      setMessage("Something went wrong while splitting the PDF into pages.")
    } finally {
      operation.current = false
      setJob(null)
    }
  }

  return (
    <ToolWorkspace settings={(
      <ToolSettings title="Source PDF">
        <FilePicker
          inputRef={picker}
          label="Choose PDF"
          description="Select or drop one PDF document."
          accept="application/pdf,.pdf"
          disabled={isWorking}
          error={fileError}
          onFiles={([file]) => handleFile(file)}
        />
        {pdfFile ? (
          <FileList label="Selected PDF" items={[{ id: pdfFile.file.name, file: pdfFile.file }]}
            onRemove={clearFile} disabled={isWorking} />
        ) : null}
        <ToolActions gap={2}>
          <Button disabled={!pdfFile || isWorking} loading={job === "splitting"} icon={<DownloadIcon />}
            onClick={mode === "range" ? downloadRange : downloadEveryPage}>
            {job === "splitting" ? "Splitting PDF..." : mode === "range" ? "Download Range" : "Download Pages"}
          </Button>
          <ResetButton type="button" label="Clear" onClick={clearFile} disabled={isWorking || (!pdfFile && !fileError)} />
        </ToolActions>
        <p role="status" className={message === fileError ? "sr-only" : "wrap-anywhere text-mds-body-sm text-mds-muted-foreground"}>
          {message}
        </p>
      </ToolSettings>
    )}>
      <ToolResult title="Output" busy={isWorking}
        actions={<Badge>{pdfFile ? pageCount + (pageCount === 1 ? " page" : " pages") : "No file"}</Badge>}>
        <div className="space-y-mds-4 @container">
          <ToolActions role="group" aria-label="Split mode" gap={2}>
            <Button size="small" variant={mode === "range" ? "primary" : "secondary"}
              aria-pressed={mode === "range"} disabled={isWorking} onClick={() => setMode("range")}>
              Page range
            </Button>
            <Button size="small" variant={mode === "pages" ? "primary" : "secondary"}
              aria-pressed={mode === "pages"} disabled={isWorking} onClick={() => setMode("pages")}>
              Every page
            </Button>
          </ToolActions>
          {!pdfFile ? (
            <p className="rounded-mds-md border border-dashed border-mds-input bg-mds-background p-mds-4 text-mds-body-sm text-mds-muted-foreground">
              Choose a PDF to see split options.
            </p>
          ) : mode === "range" ? (
            <>
              <div className="grid gap-mds-3 @sm:grid-cols-2">
                <FormField id="pdf-split-start" label="Start page" describedBy="pdf-split-range-feedback"
                  renderControl={(attributes) => (
                    <Input {...attributes} ref={rangeStart} type="number" min={1} max={pageCount} value={startPage}
                      aria-invalid={rangeError ? true : undefined} disabled={isWorking}
                      onChange={(event) => setStartPage(Number(event.target.value))} />
                  )} />
                <FormField id="pdf-split-end" label="End page" describedBy="pdf-split-range-feedback"
                  renderControl={(attributes) => (
                    <Input {...attributes} type="number" min={1} max={pageCount} value={endPage}
                      aria-invalid={rangeError ? true : undefined} disabled={isWorking}
                      onChange={(event) => setEndPage(Number(event.target.value))} />
                  )} />
              </div>
              <p id="pdf-split-range-feedback" aria-live="polite"
                className={rangeError ? "text-mds-body-sm text-mds-destructive-text" : "text-mds-body-sm text-mds-muted-foreground"}>
                {rangeError || "Output will contain " + selectedPageCount + (selectedPageCount === 1 ? " page." : " pages.")}
              </p>
            </>
          ) : (
            <p className="text-mds-body-sm text-mds-muted-foreground">
              This creates one PDF per page. Your browser may ask for permission to download multiple files.
            </p>
          )}
        </div>
      </ToolResult>
    </ToolWorkspace>
  )
}

async function downloadPdf(pdf: PDFDocument, fileName: string) {
  const bytes = await pdf.save()
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer
  const blob = new Blob([buffer], { type: "application/pdf" })
  requestBlobDownload(blob, fileName)
}

function clampPage(page: number, pageCount: number) {
  if (!Number.isFinite(page)) {
    return 1
  }

  return Math.min(Math.max(Math.trunc(page), 1), pageCount)
}

function stripExtension(fileName: string) {
  return fileName.replace(/\.[^.]+$/, "")
}
