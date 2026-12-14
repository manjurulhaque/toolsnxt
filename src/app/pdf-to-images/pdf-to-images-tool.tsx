"use client"

import { useEffect, useRef, useState } from "react"
import type { PDFDocumentProxy } from "pdfjs-dist"
import { Stack } from "@/components/layout/layout-primitives"
import { ResetButton } from "@/components/tools/actions"
import { FileList, FilePicker } from "@/components/tools/files"
import { ToolActions, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { FormField, Input, Select } from "@/components/ui/field"
import { Slider } from "@/components/ui/selection-controls"
import { Badge } from "@/components/ui/surface"
import { requestBlobDownload } from "@/lib/browser-actions"
import { formatBytes } from "@/lib/numbers"
import { openPdfForRendering } from "@/lib/pdf-rendering"

type LoadedPdf = {
  file: File
  pageCount: number
}

type ImageFormat = "png" | "jpeg"

type RenderedImage = {
  pageNumber: number
  url: string
  blob: Blob
  width: number
  height: number
  fileName: string
}

export function PdfToImagesTool() {
  const [pdfFile, setPdfFile] = useState<LoadedPdf | null>(null)
  const [format, setFormat] = useState<ImageFormat>("png")
  const [quality, setQuality] = useState(0.9)
  const [scale, setScale] = useState(2)
  const [startPage, setStartPage] = useState(1)
  const [endPage, setEndPage] = useState(1)
  const [images, setImages] = useState<RenderedImage[]>([])
  const [job, setJob] = useState<"reading" | "rendering" | null>(null)
  const [fileError, setFileError] = useState("")
  const [message, setMessage] = useState("Select a PDF file to convert pages into images locally.")
  const picker = useRef<HTMLInputElement>(null)
  const rangeStart = useRef<HTMLInputElement>(null)
  const operation = useRef(false)
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])
  useEffect(() => () => {
    images.forEach((image) => URL.revokeObjectURL(image.url))
  }, [images])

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
    setJob("reading")
    setFileError("")
    setMessage("Reading PDF details...")
    setImages([])

    try {
      const pageCount = await withPdf(file, async (pdf) => pdf.numPages)
      if (!mounted.current) return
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
      if (!mounted.current) return
      console.error("PDF load failed", error)
      setPdfFile(null)
      const errorMessage = "That PDF could not be read. Password-protected PDFs may not be supported."
      setFileError(errorMessage)
      setMessage(errorMessage)
    } finally {
      operation.current = false
      if (mounted.current) setJob(null)
    }
  }

  function clearFile() {
    setPdfFile(null)
    setStartPage(1)
    setEndPage(1)
    setImages([])
    setFileError("")
    setMessage("Selection cleared.")
    picker.current?.focus()
  }

  async function renderImages() {
    if (operation.current) return
    if (!pdfFile) {
      setMessage("Choose a PDF before converting.")
      return
    }

    if (rangeError) {
      rangeStart.current?.focus()
      return
    }

    operation.current = true
    setJob("rendering")
    setImages([])
    setMessage(`Rendering ${end - start + 1} page${end === start ? "" : "s"}...`)

    const nextImages: RenderedImage[] = []
    let published = false
    try {
      await withPdf(pdfFile.file, async (pdf) => {
        for (let pageNumber = start; pageNumber <= end && mounted.current; pageNumber += 1) {
          const page = await pdf.getPage(pageNumber)
          const viewport = page.getViewport({ scale })
          const canvas = document.createElement("canvas")
          const context = canvas.getContext("2d")

          if (!context) {
            throw new Error("Canvas is unavailable")
          }

          canvas.width = Math.ceil(viewport.width)
          canvas.height = Math.ceil(viewport.height)

          if (format === "jpeg") {
            context.fillStyle = "#ffffff"
            context.fillRect(0, 0, canvas.width, canvas.height)
          }

          await page.render({ canvas, canvasContext: context, viewport }).promise

          const blob = await canvasToBlob(canvas, format, quality)
          if (!mounted.current) return
          const extension = format === "jpeg" ? "jpg" : "png"
          const fileName = `${stripExtension(pdfFile.file.name)}-page-${String(pageNumber).padStart(2, "0")}.${extension}`

          nextImages.push({
            pageNumber,
            url: URL.createObjectURL(blob),
            blob,
            width: canvas.width,
            height: canvas.height,
            fileName,
          })
        }
      })

      if (!mounted.current) return
      setImages(nextImages)
      published = true
      setMessage(`Rendered ${nextImages.length} image${nextImages.length === 1 ? "" : "s"}.`)
    } catch (error) {
      if (!mounted.current) return
      console.error("PDF render failed", error)
      setMessage("Something went wrong while rendering the PDF pages.")
    } finally {
      if (!published) nextImages.forEach((image) => URL.revokeObjectURL(image.url))
      operation.current = false
      if (mounted.current) setJob(null)
    }
  }

  function downloadImage(image: RenderedImage) {
    try {
      requestBlobDownload(image.blob, image.fileName)
    } catch {
      if (mounted.current) setMessage("Could not start the image download. Try again.")
    }
  }

  function downloadAllImages() {
    if (images.length === 0) {
      setMessage("Render pages before downloading.")
      return
    }

    images.forEach((image, index) => {
      window.setTimeout(() => downloadImage(image), index * 180)
    })
    setMessage(`Started ${images.length} image download${images.length === 1 ? "" : "s"}.`)
  }

  return (
    <Stack gap={4}>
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
            <Button disabled={!pdfFile || isWorking} loading={job === "rendering"} onClick={renderImages}>
              {job === "rendering" ? "Rendering..." : "Render Images"}
            </Button>
            <ResetButton type="button" label="Clear" onClick={clearFile}
              disabled={isWorking || (!pdfFile && !fileError)} />
          </ToolActions>
          <p role="status" className={message === fileError ? "sr-only" : "wrap-anywhere text-mds-body-sm text-mds-muted-foreground"}>
            {message}
          </p>
        </ToolSettings>
      )}>
        <ToolResult title="Render settings" busy={isWorking}
          actions={<Badge>{pdfFile ? pageCount + (pageCount === 1 ? " page" : " pages") : "No file"}</Badge>}>
          {pdfFile ? (
            <div className="space-y-mds-4 @container">
              <div className="grid gap-mds-3 @sm:grid-cols-2">
                <FormField id="pdf-image-start" label="Start page" describedBy="pdf-image-range"
                  renderControl={(attributes) => (
                    <Input {...attributes} ref={rangeStart} type="number" min={1} max={pageCount} value={startPage}
                      aria-invalid={rangeError ? true : undefined} disabled={isWorking}
                      onChange={(event) => setStartPage(Number(event.target.value))} />
                  )} />
                <FormField id="pdf-image-end" label="End page" describedBy="pdf-image-range"
                  renderControl={(attributes) => (
                    <Input {...attributes} type="number" min={1} max={pageCount} value={endPage}
                      aria-invalid={rangeError ? true : undefined} disabled={isWorking}
                      onChange={(event) => setEndPage(Number(event.target.value))} />
                  )} />
              </div>
              <p id="pdf-image-range" aria-live="polite"
                className={rangeError ? "text-mds-body-sm text-mds-destructive-text" : "text-mds-body-sm text-mds-muted-foreground"}>
                {rangeError || selectedPageCount + (selectedPageCount === 1 ? " selected page" : " selected pages")}
              </p>
              <div className="grid gap-mds-3 @sm:grid-cols-2">
                <FormField id="pdf-image-format" label="Format" renderControl={(attributes) => (
                  <Select {...attributes} value={format} disabled={isWorking}
                    onChange={(event) => setFormat(event.target.value as ImageFormat)}>
                    <option value="png">PNG</option>
                    <option value="jpeg">JPEG</option>
                  </Select>
                )} />
                <FormField id="pdf-image-scale" label="Scale" renderControl={(attributes) => (
                  <Select {...attributes} value={scale} disabled={isWorking}
                    onChange={(event) => setScale(Number(event.target.value))}>
                    <option value="1">1x</option>
                    <option value="1.5">1.5x</option>
                    <option value="2">2x</option>
                    <option value="3">3x</option>
                  </Select>
                )} />
              </div>
              {format === "jpeg" ? (
                <FormField id="pdf-image-quality"
                  label={<>JPEG quality <span aria-hidden="true">{Math.round(quality * 100)}%</span></>}
                  renderControl={(attributes) => (
                    <Slider {...attributes} min={0.55} max={1} step={0.01} value={quality} disabled={isWorking}
                      aria-valuetext={Math.round(quality * 100) + "%"}
                      onChange={(event) => setQuality(Number(event.target.value))} />
                  )} />
              ) : null}
            </div>
          ) : (
            <p className="rounded-mds-md border border-dashed border-mds-input bg-mds-background p-mds-4 text-mds-body-sm text-mds-muted-foreground">
              Choose a PDF to see render settings.
            </p>
          )}
        </ToolResult>
      </ToolWorkspace>
      {images.length > 0 ? (
        <ToolResult title="Images" description={images.length + (images.length === 1 ? " image" : " images")}
          actions={<Button variant="secondary" onClick={downloadAllImages}>Download All Images</Button>}>
          <div className="grid gap-mds-4 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((image) => (
              <article key={image.url} className="min-w-0 overflow-hidden rounded-mds-lg border border-mds-border bg-mds-surface">
                <div className="aspect-[4/3] bg-mds-background">
                  {/* eslint-disable-next-line @next/next/no-img-element -- Local blob previews need no optimization. */}
                  <img src={image.url} alt={"Page " + image.pageNumber} className="h-full w-full object-contain" />
                </div>
                <div className="space-y-mds-2 p-mds-4">
                  <p className="wrap-anywhere text-mds-label">{image.fileName}</p>
                  <p className="text-mds-caption text-mds-muted-foreground">
                    {image.width} ? {image.height} / {formatBytes(image.blob.size)}
                  </p>
                  <Button size="small" aria-label={"Download page " + image.pageNumber} onClick={() => downloadImage(image)}>
                    Download
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </ToolResult>
      ) : null}
    </Stack>
  )
}

async function withPdf<T>(file: File, run: (pdf: PDFDocumentProxy) => Promise<T>) {
  const task = await openPdfForRendering(file)
  try {
    return await run(await task.promise)
  } finally {
    await task.destroy().catch(() => {})
  }
}

function canvasToBlob(canvas: HTMLCanvasElement, format: ImageFormat, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob)
        } else {
          reject(new Error("Image export failed"))
        }
      },
      format === "jpeg" ? "image/jpeg" : "image/png",
      format === "jpeg" ? quality : undefined,
    )
  })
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
