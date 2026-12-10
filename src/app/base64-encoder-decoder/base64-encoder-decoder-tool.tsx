"use client"

import { ChangeEvent, useMemo, useRef, useState } from "react"
import { FilePicker, SegmentedControl, TextAreaField } from "@/components/form-controls"
import { ActionButton, InfoBox, PanelHeader, SummaryTile, ToolIntro, ToolPanel } from "@/components/tool-page"
import { copyToClipboard, downloadBlob, getTextStats } from "@/lib/browser-actions"

type Mode = "encode" | "decode"
type OutputMode = "plain" | "data-url"
type UploadedFile = { name: string; type: string }

const sampleText = "Fast browser utilities"

const modeOptions: Array<{ key: Mode; label: string }> = [
  { key: "encode", label: "Encode" },
  { key: "decode", label: "Decode" },
]

const outputOptions: Array<{ key: OutputMode; label: string }> = [
  { key: "plain", label: "Plain" },
  { key: "data-url", label: "Data URL" },
]

export function Base64EncoderDecoderTool() {
  const [mode, setMode] = useState<Mode>("encode")
  const [inputText, setInputText] = useState(sampleText)
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null)
  const fileRead = useRef(0)
  const [outputMode, setOutputMode] = useState<OutputMode>("plain")
  const [message, setMessage] = useState("Encode text, decode Base64, or convert a file locally.")

  const result = useMemo(
    () => transformBase64(inputText, mode, outputMode, uploadedFile?.type),
    [inputText, mode, outputMode, uploadedFile],
  )
  const inputStats = useMemo(() => getTextStats(inputText), [inputText])
  const outputStats = useMemo(() => getTextStats(result.output), [result.output])

  function handleTextChange(value: string) {
    setTextInput(value)
    setMessage("Input updated.")
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    if (!file) {
      setMessage("Choose a file.")
      return
    }

    const request = ++fileRead.current
    event.target.value = ""
    try {
      const base64 = await fileToBase64(file)
      if (request !== fileRead.current) return
      setMode("encode")
      setInputText(base64)
      setUploadedFile({ name: file.name, type: file.type || "application/octet-stream" })
      setOutputMode("plain")
      setMessage(`${file.name} converted to Base64.`)
    } catch (error) {
      if (request !== fileRead.current) return
      console.error("Base64 file conversion failed", error)
      setMessage("That file could not be converted.")
    }
  }

  function setTextInput(value: string) {
    fileRead.current += 1
    setInputText(value)
    setUploadedFile(null)
  }

  async function copyOutput() {
    if (!result.output) {
      setMessage("Add input before copying.")
      return
    }

    try {
      await copyToClipboard(result.output)
      setMessage("Result copied.")
    } catch {
      setMessage("Copy failed. Select the result and copy it manually.")
    }
  }

  function swapResultToInput() {
    if (!result.output || result.error) {
      setMessage("Create a valid result before swapping.")
      return
    }

    setTextInput(result.output)
    setMode(mode === "encode" ? "decode" : "encode")
    setOutputMode("plain")
    setMessage("Result moved to input.")
  }

  function clearAll() {
    setTextInput("")
    setMessage("Workspace cleared.")
  }

  function loadSample() {
    setMode("encode")
    setTextInput(sampleText)
    setOutputMode("plain")
    setMessage("Sample text loaded.")
  }

  function downloadDecodedFile() {
    const decoded = decodeBase64ToBytes(inputText)

    if (!decoded) {
      setMessage("Paste valid Base64 before downloading decoded bytes.")
      return
    }

    const blob = new Blob([decoded], { type: uploadedFile?.type || "application/octet-stream" })
    downloadBlob(blob, uploadedFile ? `decoded-${uploadedFile.name}` : "decoded-file")
    setMessage("Decoded file downloaded.")
  }

  return (
    <>
      <ToolPanel>
        <ToolIntro eyebrow="Developer tool" title="Base64 Encoder / Decoder">
            Encode UTF-8 text, decode Base64 strings, or convert a file into Base64 text directly
            in your browser. Developers, API testers, support teams, and web creators can use it
            for JSON payloads, data URLs, debugging, configuration values, email-compatible text,
            and interoperability checks without intentionally uploading input to this tool.
        </ToolIntro>

          <div className="mt-6">
            <SegmentedControl
              value={mode}
              options={modeOptions}
              onChange={(nextMode) => {
                setMode(nextMode)
                setOutputMode("plain")
                setMessage(`${nextMode === "encode" ? "Encode" : "Decode"} mode selected.`)
              }}
            />
          </div>

          <div className="mt-6">
            <TextAreaField
              id="base64-input"
              label="Input"
              value={inputText}
              onChange={handleTextChange}
              rows={12}
              placeholder={mode === "encode" ? "Paste text to encode..." : "Paste Base64 to decode..."}
            />
          </div>

          <div className="mt-4">
            <FilePicker
              label="Choose file"
              description="Convert file bytes into Base64 text"
              onChange={handleFile}
            />
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <SummaryTile label="Characters" value={inputStats.characters} />
            <SummaryTile label="Lines" value={inputStats.lines} />
            <SummaryTile label="Bytes" value={inputStats.bytes} />
          </div>
      </ToolPanel>

      <ToolPanel>
          <PanelHeader
            eyebrow="Transform"
            title="Output"
            badge={result.error ? "Check input" : `${outputStats.characters} chars`}
          />

          {mode === "encode" ? (
            <div className="mt-6">
              <SegmentedControl
                value={outputMode}
                options={outputOptions}
                onChange={(nextMode) => {
                  setOutputMode(nextMode)
                  setMessage(`${nextMode === "plain" ? "Plain Base64" : "Data URL"} output selected.`)
                }}
              />
            </div>
          ) : null}

          <div className="mt-6">
            <TextAreaField
              id="base64-output"
              label="Result"
              value={result.output}
              readOnly
              rows={12}
              placeholder="Transformed text will appear here..."
            />
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <ActionButton onClick={copyOutput}>
              Copy Result
            </ActionButton>
            <ActionButton onClick={swapResultToInput} variant="secondary">
              Swap
            </ActionButton>
            <ActionButton onClick={clearAll} variant="secondary">
              Clear
            </ActionButton>
            <ActionButton onClick={loadSample} variant="secondary">
              Load Sample
            </ActionButton>
          </div>

          <ActionButton
            onClick={downloadDecodedFile}
            variant="secondary"
            disabled={mode !== "decode" || !inputText.trim()}
            className="mt-3 w-full border-[var(--accent-rust)]/25 text-[var(--accent-rust)] hover:border-[var(--accent-rust)]/45"
          >
            Download Decoded Bytes
          </ActionButton>

          <div role="status" aria-live="polite">
            <InfoBox className="mt-5 leading-normal">
              {result.error ?? message}
            </InfoBox>
          </div>
      </ToolPanel>
    </>
  )
}

export function transformBase64(value: string, mode: Mode, outputMode: OutputMode, uploadedFileType?: string) {
  if (mode === "decode" ? !value.trim() : !value && !uploadedFileType) {
    return { output: "", error: null }
  }

  try {
    if (mode === "encode") {
      const base64 = uploadedFileType ? value : encodeText(value)
      return {
        output: outputMode === "data-url" ? `data:${uploadedFileType || "text/plain"};base64,${base64}` : base64,
        error: null,
      }
    }

    return { output: decodeText(value), error: null }
  } catch (error) {
    return {
      output: "",
      error: error instanceof Error ? error.message : "Could not transform this input.",
    }
  }
}

function encodeText(value: string) {
  const bytes = new TextEncoder().encode(value)
  let binary = ""
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte)
  })
  return btoa(binary)
}

function decodeText(value: string) {
  const bytes = decodeBase64ToBytes(value)
  if (!bytes) {
    throw new Error("Input is not valid Base64.")
  }

  return new TextDecoder().decode(bytes)
}

function decodeBase64ToBytes(value: string) {
  try {
    const base64 = cleanBase64(value)
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)

    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index)
    }

    return bytes
  } catch {
    return null
  }
}

function cleanBase64(value: string) {
  const trimmed = value.trim()
  const dataUrlSeparator = trimmed.startsWith("data:") ? trimmed.indexOf(",") : -1
  const base64 = dataUrlSeparator >= 0 ? trimmed.slice(dataUrlSeparator + 1) : trimmed
  return base64.replace(/\s/g, "")
}

function fileToBase64(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : ""
      resolve(result.split(",")[1] ?? "")
    }
    reader.onerror = () => reject(reader.error ?? new Error("File reading failed"))
    reader.readAsDataURL(file)
  })
}
