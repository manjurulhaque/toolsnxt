"use client"

import { useMemo, useRef, useState } from "react"
import { DownloadIcon } from "@/components/icons"
import { CopyButton, ResetButton } from "@/components/tools/actions"
import { CodeEditorWorkspace } from "@/components/tools/code-editor"
import { FilePicker } from "@/components/tools/files"
import { ToolActions } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { getTextStats, requestBlobDownload } from "@/lib/browser-actions"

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
  const [fileError, setFileError] = useState("")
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

  async function handleFile(file: File) {
    const request = ++fileRead.current
    setFileError("")
    try {
      const base64 = await fileToBase64(file)
      if (request !== fileRead.current) return
      setMode("encode")
      setInputText(base64)
      setUploadedFile({ name: file.name, type: file.type || "application/octet-stream" })
      setOutputMode("plain")
      setMessage(`${file.name} converted to Base64.`)
    } catch {
      if (request !== fileRead.current) return
      setFileError("That file could not be converted.")
      setMessage("That file could not be converted.")
    }
  }

  function setTextInput(value: string) {
    fileRead.current += 1
    setFileError("")
    setInputText(value)
    setUploadedFile(null)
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
    try {
      requestBlobDownload(blob, uploadedFile ? "decoded-" + uploadedFile.name : "decoded-file")
      setMessage("Decoded file downloaded.")
    } catch {
      setMessage("Could not start the download. Try again.")
    }
  }

  return (
    <CodeEditorWorkspace
      header={
        <ToolActions gap={2} role="group" aria-label="Conversion mode">
          {modeOptions.map(({ key, label }) => (
            <Button
              key={key}
              aria-pressed={mode === key}
              variant={mode === key ? "primary" : "secondary"}
              onClick={() => {
                setMode(key)
                setOutputMode("plain")
                setMessage(label + " mode selected.")
              }}
            >
              {label}
            </Button>
          ))}
        </ToolActions>
      }
      source={{
        field: {
          id: "base64-input",
          label: "Input",
          value: inputText,
          onChange: handleTextChange,
          rows: 12,
          placeholder: mode === "encode" ? "Paste text to encode..." : "Paste Base64 to decode...",
        },
        stats: [
          { label: "Characters", value: inputStats.characters },
          { label: "Lines", value: inputStats.lines },
          { label: "Bytes", value: inputStats.bytes },
        ],
        actions: (
          <FilePicker
            label="Choose file"
            description="Convert file bytes into Base64 text"
            error={fileError}
            onFiles={([file]) => void handleFile(file)}
          />
        ),
      }}
      validation={{
        state: result.error ? "invalid" : result.output ? "valid" : "empty",
        label: result.error ? "Check input" : outputStats.characters + " chars",
        message: result.error ?? message,
      }}
      result={{
        title: "Output",
        controls: mode === "encode" ? (
          <ToolActions gap={2} role="group" aria-label="Output format">
            {outputOptions.map(({ key, label }) => (
              <Button
                key={key}
                aria-pressed={outputMode === key}
                variant={outputMode === key ? "primary" : "secondary"}
                onClick={() => {
                  setOutputMode(key)
                  setMessage((key === "plain" ? "Plain Base64" : "Data URL") + " output selected.")
                }}
              >
                {label}
              </Button>
            ))}
          </ToolActions>
        ) : null,
        field: {
          id: "base64-output",
          label: "Result",
          value: result.output,
          rows: 12,
          placeholder: "Transformed text will appear here...",
        },
        actions: (
          <ToolActions gap={2}>
            <CopyButton
              label="Copy Result"
              variant="primary"
              value={result.output}
              announce={false}
              onEmpty={() => setMessage("Add input before copying.")}
              onResult={(copied) => setMessage(copied
                ? "Result copied."
                : "Copy failed. Select the result and copy it manually.")}
            />
            <Button variant="secondary" onClick={swapResultToInput}>Swap</Button>
            <ResetButton type="button" label="Clear" onClick={clearAll} />
            <Button variant="secondary" onClick={loadSample}>Load Sample</Button>
            <Button
              variant="secondary"
              icon={<DownloadIcon />}
              disabled={mode !== "decode" || !inputText.trim()}
              onClick={downloadDecodedFile}
            >
              Download Decoded Bytes
            </Button>
          </ToolActions>
        ),
      }}
    />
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
