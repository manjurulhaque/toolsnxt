"use client"

import { PDFDocument } from "pdf-lib"
import { useMemo, useRef, useState } from "react"
import { DownloadIcon } from "@/components/icons"
import { ResetButton } from "@/components/tools/actions"
import { FilePicker } from "@/components/tools/files"
import { ToolActions, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/surface"
import { requestBlobDownload } from "@/lib/browser-actions"
import { formatBytes } from "@/lib/numbers"

type PdfItem = {
  id: string
  file: File
  pageCount: number | null
}

export function PdfMergeTool() {
  const [files, setFiles] = useState<PdfItem[]>([])
  const [job, setJob] = useState<"reading" | "merging" | null>(null)
  const [fileError, setFileError] = useState("")
  const [message, setMessage] = useState("Select two or more PDF files to combine them locally.")
  const operation = useRef(false)
  const picker = useRef<HTMLInputElement>(null)
  const order = useRef<HTMLOListElement>(null)
  const isWorking = job !== null

  const totalSize = useMemo(
    () => files.reduce((sum, item) => sum + item.file.size, 0),
    [files],
  )

  const totalPages = useMemo(() => {
    const knownPages = files.map((item) => item.pageCount).filter((count) => count !== null)
    if (knownPages.length !== files.length) {
      return null
    }

    return knownPages.reduce((sum, count) => sum + count, 0)
  }, [files])

  async function handleFiles(incoming: File[]) {
    if (operation.current) return
    const selectedFiles = incoming.filter(
      (file) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"),
    )

    if (selectedFiles.length === 0) {
      setFileError("Choose at least one PDF file.")
      setMessage("Choose at least one PDF file.")
      return
    }

    operation.current = true
    setFileError("")
    setJob("reading")
    setMessage("Reading PDF details...")

    try {
      const nextFiles = await Promise.all(
        selectedFiles.map(async (file) => ({
          id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
          file,
          pageCount: await readPageCount(file),
        })),
      )

      setFiles((currentFiles) => [...currentFiles, ...nextFiles])
      setMessage(`${selectedFiles.length} PDF${selectedFiles.length === 1 ? "" : "s"} added.`)
    } catch (error) {
      console.error("PDF selection failed", error)
      setMessage("One of those files could not be read as a PDF.")
    } finally {
      operation.current = false
      setJob(null)
    }
  }

  function moveFile(index: number, direction: -1 | 1) {
    const nextIndex = index + direction
    if (operation.current || nextIndex < 0 || nextIndex >= files.length) return
    const reorderedFiles = [...files]
    const [file] = reorderedFiles.splice(index, 1)
    reorderedFiles.splice(nextIndex, 0, file)
    setFiles(reorderedFiles)
    setMessage(`Moved ${file.file.name} to position ${nextIndex + 1} of ${files.length}.`)
  }

  function clearFiles() {
    setFiles([])
    setFileError("")
    setMessage("Selection cleared.")
    picker.current?.focus()
  }

  async function mergePdfs() {
    if (operation.current) return
    if (files.length < 2) {
      setMessage("Add at least two PDFs before merging.")
      return
    }

    operation.current = true
    setJob("merging")
    setMessage("Merging PDFs...")

    try {
      const mergedPdf = await PDFDocument.create()

      for (const item of files) {
        const sourceBytes = await item.file.arrayBuffer()
        const sourcePdf = await PDFDocument.load(sourceBytes, { ignoreEncryption: true })
        const copiedPages = await mergedPdf.copyPages(sourcePdf, sourcePdf.getPageIndices())
        copiedPages.forEach((page) => mergedPdf.addPage(page))
      }

      const mergedBytes = await mergedPdf.save()
      const mergedBuffer = mergedBytes.buffer.slice(
        mergedBytes.byteOffset,
        mergedBytes.byteOffset + mergedBytes.byteLength,
      ) as ArrayBuffer
      const blob = new Blob([mergedBuffer], { type: "application/pdf" })
      requestBlobDownload(blob, "merged.pdf")

      setMessage(`Merged ${files.length} PDFs${totalPages ? ` into ${totalPages} pages` : ""}.`)
    } catch (error) {
      console.error("PDF merge failed", error)
      setMessage("Something went wrong while merging. Password-protected PDFs may not be supported.")
    } finally {
      operation.current = false
      setJob(null)
    }
  }

  return (
    <ToolWorkspace settings={(
      <ToolSettings title="Merge settings">
        <FilePicker
          inputRef={picker}
          label="Choose PDFs"
          description="Select or drop two or more PDF files."
          accept="application/pdf,.pdf"
          multiple
          disabled={isWorking}
          error={fileError}
          onFiles={handleFiles}
        />
        <ToolActions gap={2}>
          <Button onClick={mergePdfs} disabled={files.length < 2 || isWorking}
            loading={job === "merging"} icon={<DownloadIcon />}>
            {job === "merging" ? "Merging PDFs..." : "Download Merged PDF"}
          </Button>
          <ResetButton label="Clear" type="button" onClick={clearFiles}
            disabled={isWorking || (!files.length && !fileError)} />
        </ToolActions>
        <p role="status" className="wrap-anywhere text-mds-body-sm text-mds-muted-foreground">{message}</p>
      </ToolSettings>
    )}>
      <ToolResult
        title="Selected PDFs"
        description="Files merge in the order shown."
        actions={<Badge>{files.length} files / {formatBytes(totalSize)}</Badge>}
        busy={isWorking}
      >
        {files.length ? (
          <ol ref={order} tabIndex={-1} aria-label="PDF merge order" role="list"
            className="space-y-mds-2 focus-visible:outline-2 focus-visible:outline-mds-focus-ring">
            {files.map((item, index) => (
              <li key={item.id} className="space-y-mds-2 rounded-mds-md border border-mds-border bg-mds-background p-mds-3">
                <div>
                  <p className="wrap-anywhere text-mds-label">{index + 1}. {item.file.name}</p>
                  <p className="text-mds-caption text-mds-muted-foreground">
                    {formatBytes(item.file.size)}
                    {item.pageCount === null
                      ? " / Page count unavailable"
                      : " / " + item.pageCount + (item.pageCount === 1 ? " page" : " pages")}
                  </p>
                </div>
                <ToolActions gap={2}>
                  <Button variant="secondary" size="small" disabled={index === 0 || isWorking}
                    aria-label={"Move " + item.file.name + " up"} onClick={(event) => {
                      if (index === 1 && document.activeElement === event.currentTarget) order.current?.focus({ preventScroll: true })
                      moveFile(index, -1)
                    }}>
                    Up
                  </Button>
                  <Button variant="secondary" size="small" disabled={index === files.length - 1 || isWorking}
                    aria-label={"Move " + item.file.name + " down"} onClick={(event) => {
                      if (index === files.length - 2 && document.activeElement === event.currentTarget) order.current?.focus({ preventScroll: true })
                      moveFile(index, 1)
                    }}>
                    Down
                  </Button>
                  <Button variant="secondary" size="small" disabled={isWorking}
                    aria-label={"Remove " + item.file.name} onClick={(event) => {
                      if (document.activeElement === event.currentTarget) {
                        if (files.length === 1) picker.current?.focus()
                        else order.current?.focus({ preventScroll: true })
                      }
                      setFiles((current) => current.filter(({ id }) => id !== item.id))
                      setMessage("Removed " + item.file.name + ".")
                    }}>
                    Remove
                  </Button>
                </ToolActions>
              </li>
            ))}
          </ol>
        ) : (
          <p className="rounded-mds-md border border-dashed border-mds-input bg-mds-background p-mds-4 text-mds-body-sm text-mds-muted-foreground">
            Your selected PDFs will appear here in the order they will be merged.
          </p>
        )}
      </ToolResult>
    </ToolWorkspace>
  )
}

async function readPageCount(file: File) {
  try {
    const bytes = await file.arrayBuffer()
    const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true })
    return pdf.getPageCount()
  } catch {
    return null
  }
}
