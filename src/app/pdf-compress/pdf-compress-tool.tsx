"use client"

import { PDFDocument, ParseSpeeds } from "pdf-lib"
import { useRef, useState } from "react"
import { DownloadIcon } from "@/components/icons"
import { ResetButton } from "@/components/tools/actions"
import { FileList, FilePicker } from "@/components/tools/files"
import { ToolActions, ToolDetails, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/surface"
import { requestBlobDownload } from "@/lib/browser-actions"
import { formatBytes } from "@/lib/numbers"
import { SITE_NAME } from "@/lib/site"

type LoadedPdf = {
  file: File
  pageCount: number
}

type CompressionMode = "balanced" | "smallest"

type CompressionResult = {
  originalSize: number
  compressedSize: number
}

export function PdfCompressTool() {
  const [pdfFile, setPdfFile] = useState<LoadedPdf | null>(null)
  const [mode, setMode] = useState<CompressionMode>("balanced")
  const [job, setJob] = useState<"reading" | "compressing" | null>(null)
  const [fileError, setFileError] = useState("")
  const [message, setMessage] = useState("Select a PDF file to optimize it locally.")
  const [result, setResult] = useState<CompressionResult | null>(null)

  const operation = useRef(false)
  const picker = useRef<HTMLInputElement>(null)
  const isWorking = job !== null
  const savings = result?.originalSize
    ? Math.max(0, ((result.originalSize - result.compressedSize) / result.originalSize) * 100)
    : 0

  async function handleFile(file: File) {
    if (operation.current) return
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setFileError("Choose a PDF file.")
      setMessage("Choose a PDF file.")
      return
    }

    operation.current = true
    setJob("reading")
    setFileError("")
    setResult(null)
    setMessage("Reading PDF details...")

    try {
      const pdf = await PDFDocument.load(await file.arrayBuffer(), {
        ignoreEncryption: true,
        parseSpeed: ParseSpeeds.Fastest,
        updateMetadata: false,
      })
      const pageCount = pdf.getPageCount()

      setPdfFile({ file, pageCount })
      setMessage(`${file.name} loaded with ${pageCount} page${pageCount === 1 ? "" : "s"}.`)
    } catch (error) {
      console.error("PDF load failed", error)
      setPdfFile(null)
      const errorMessage = "That PDF could not be read. Password-protected PDFs may not be supported."
      setFileError(errorMessage)
      setMessage(errorMessage)
    } finally {
      operation.current = false
      setJob(null)
    }
  }

  function clearFile() {
    setPdfFile(null)
    setResult(null)
    setFileError("")
    setMessage("Selection cleared.")
    picker.current?.focus()
  }

  async function compressPdf() {
    if (operation.current) return
    if (!pdfFile) {
      setMessage("Choose a PDF before compressing.")
      return
    }

    operation.current = true
    setJob("compressing")
    setResult(null)
    setMessage("Optimizing PDF structure...")

    try {
      const pdf = await PDFDocument.load(await pdfFile.file.arrayBuffer(), {
        ignoreEncryption: true,
        parseSpeed: ParseSpeeds.Fastest,
        updateMetadata: false,
      })

      if (mode === "smallest") {
        stripDocumentInfo(pdf)
      } else {
        pdf.setProducer(SITE_NAME)
        pdf.setModificationDate(new Date())
      }

      const compressedBytes = await pdf.save({
        addDefaultPage: false,
        objectsPerTick: 80,
        updateFieldAppearances: false,
        useObjectStreams: true,
      })
      const compressedBuffer = toArrayBuffer(compressedBytes)
      const compressedSize = compressedBuffer.byteLength
      const originalSize = pdfFile.file.size

      requestBlobDownload(
        new Blob([compressedBuffer], { type: "application/pdf" }),
        `${stripExtension(pdfFile.file.name)}-compressed.pdf`,
      )

      setResult({ originalSize, compressedSize })
      const savedBytes = originalSize - compressedSize
      const savedPercent = originalSize === 0 ? 0 : (savedBytes / originalSize) * 100

      if (savedBytes > 0) {
        setMessage(`Compressed PDF saved ${formatBytes(savedBytes)} (${savedPercent.toFixed(1)}%).`)
      } else {
        setMessage("Downloaded an optimized copy, but this PDF was already tightly compressed.")
      }
    } catch (error) {
      console.error("PDF compression failed", error)
      setMessage("Something went wrong while compressing the PDF.")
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
          <Button disabled={!pdfFile || isWorking} loading={job === "compressing"}
            icon={<DownloadIcon />} onClick={compressPdf}>
            {job === "compressing" ? "Optimizing PDF..." : "Download Compressed PDF"}
          </Button>
          <ResetButton type="button" label="Clear" onClick={clearFile}
            disabled={isWorking || (!pdfFile && !fileError)} />
        </ToolActions>
        <p role="status" className={message === fileError ? "sr-only" : "wrap-anywhere text-mds-body-sm text-mds-muted-foreground"}>
          {message}
        </p>
      </ToolSettings>
    )}>
      <ToolResult title="Output" busy={isWorking}
        actions={<Badge>{pdfFile ? pdfFile.pageCount + (pdfFile.pageCount === 1 ? " page" : " pages") : "No file"}</Badge>}>
        <div className="space-y-mds-4">
          <ToolActions role="group" aria-label="Compression mode" gap={2}>
            <Button size="small" variant={mode === "balanced" ? "primary" : "secondary"}
              aria-pressed={mode === "balanced"} disabled={isWorking} onClick={() => setMode("balanced")}>
              Balanced
            </Button>
            <Button size="small" variant={mode === "smallest" ? "primary" : "secondary"}
              aria-pressed={mode === "smallest"} disabled={isWorking} onClick={() => setMode("smallest")}>
              Smallest
            </Button>
          </ToolActions>
          {pdfFile ? (
            <>
              <ToolDetails details={[
                { label: "Original", value: formatBytes(pdfFile.file.size) },
                { label: "Compressed", value: result ? formatBytes(result.compressedSize) : "?" },
                { label: "Saved", value: result ? savings.toFixed(1) + "%" : "?" },
              ]} />
              <p className="text-mds-body-sm text-mds-muted-foreground">
                {mode === "balanced"
                  ? "Balanced keeps document info and rewrites the file with compact object streams."
                  : "Smallest also clears common document metadata before writing the optimized copy."}
              </p>
            </>
          ) : (
            <p className="rounded-mds-md border border-dashed border-mds-input bg-mds-background p-mds-4 text-mds-body-sm text-mds-muted-foreground">
              Choose a PDF to see compression settings.
            </p>
          )}
        </div>
      </ToolResult>
    </ToolWorkspace>
  )
}

function stripDocumentInfo(pdf: PDFDocument) {
  pdf.setTitle("")
  pdf.setAuthor("")
  pdf.setSubject("")
  pdf.setKeywords([])
  pdf.setCreator("")
  pdf.setProducer(SITE_NAME)
  pdf.setCreationDate(new Date(0))
  pdf.setModificationDate(new Date())
}

function toArrayBuffer(bytes: Uint8Array) {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer
}

function stripExtension(fileName: string) {
  return fileName.replace(/\.[^.]+$/, "")
}
