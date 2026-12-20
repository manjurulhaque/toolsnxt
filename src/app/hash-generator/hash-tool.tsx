"use client"

import { useMemo, useRef, useState } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { ResetButton } from "@/components/tools/actions"
import { FilePicker } from "@/components/tools/files"
import { EmptyState } from "@/components/tools/states"
import { TextEditor, TextStats } from "@/components/tools/text-processing"
import { ToolActions, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/surface"
import { copyToClipboard, getTextStats } from "@/lib/browser-actions"

type HashAlgorithm = "MD5" | "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512"

const sampleText = "Hash this text locally in the browser."
const algorithms: HashAlgorithm[] = ["MD5", "SHA-1", "SHA-256", "SHA-384", "SHA-512"]

export function HashTool() {
  const [inputText, setInputText] = useState(sampleText)
  const [hashes, setHashes] = useState<Record<HashAlgorithm, string>>({
    MD5: md5(sampleText),
    "SHA-1": "",
    "SHA-256": "",
    "SHA-384": "",
    "SHA-512": "",
  })
  const [selectedAlgorithms, setSelectedAlgorithms] = useState<HashAlgorithm[]>(["SHA-256", "SHA-512"])
  const [message, setMessage] = useState("Generate hashes from text or a file locally.")

  const requestId = useRef(0)
  const visibleAlgorithms = algorithms.filter((algorithm) => selectedAlgorithms.includes(algorithm))
  const stats = useMemo(() => getTextStats(inputText), [inputText])

  async function generateHashes(source: string | File = inputText) {
    const request = ++requestId.current
    const file = typeof source === "string" ? null : source
    setMessage("Generating hashes.")

    try {
      const value = typeof source === "string" ? source : await source.text()
      if (request !== requestId.current) return
      if (file) setInputText(value)
      if (!value) {
        setHashes(emptyHashes())
        setMessage("Add text or choose a file before hashing.")
        return
      }

      const nextHashes = emptyHashes()
      await Promise.all(
        algorithms.map(async (algorithm) => {
          nextHashes[algorithm] = algorithm === "MD5" ? md5(value) : await createWebCryptoHash(value, algorithm)
        }),
      )

      if (request !== requestId.current) return
      setHashes(nextHashes)
      setMessage(file ? `${file.name} loaded and hashed.` : "Hashes generated.")
    } catch {
      if (request !== requestId.current) return
      setHashes(emptyHashes())
      setMessage(file ? "Could not read the file or generate its hashes." : "Could not generate hashes. Try again.")
    }
  }

  async function copyValue(value: string, label: string) {
    if (!value) {
      setMessage(`Generate ${label} before copying.`)
      return
    }

    const request = requestId.current
    const copied = await copyToClipboard(value, undefined, { announce: false })
    if (request !== requestId.current) return
    setMessage(copied ? `${label} copied.` : "Copy failed. Select the hash and copy it manually.")
  }

  function toggleAlgorithm(algorithm: HashAlgorithm) {
    setSelectedAlgorithms((currentAlgorithms) =>
      currentAlgorithms.includes(algorithm)
        ? currentAlgorithms.filter((currentAlgorithm) => currentAlgorithm !== algorithm)
        : [...currentAlgorithms, algorithm],
    )
    setMessage("Visible hashes updated.")
  }

  function clearAll() {
    requestId.current += 1
    setInputText("")
    setHashes(emptyHashes())
    setMessage("Workspace cleared.")
  }

  function loadSample() {
    setInputText(sampleText)
    void generateHashes(sampleText)
    setMessage("Sample text loaded.")
  }

  return (
    <ToolWorkspace
      settings={(
        <ToolSettings title="Source">
          <TextEditor
            id="hash-input"
            label="Input text"
            value={inputText}
            onChange={(value) => {
              requestId.current += 1
              setInputText(value)
              setMessage("Input updated.")
            }}
            rows={13}
            mono
            placeholder="Type or paste text to hash..."
          />
          <FilePicker
            label="Choose a text file"
            description="Hash the text contents of a file locally."
            onFiles={([file]) => { if (file) void generateHashes(file) }}
          />
          <TextStats stats={[
            { label: "Characters", value: stats.characters },
            { label: "Lines", value: stats.lines },
            { label: "Bytes", value: stats.bytes },
          ]} />
          <ToolActions gap={2}>
            <ResetButton type="button" label="Clear" onClick={clearAll} />
            <Button variant="secondary" onClick={loadSample}>Load Sample</Button>
            <Button onClick={() => void generateHashes()}>Generate</Button>
          </ToolActions>
        </ToolSettings>
      )}
    >
      <ToolResult title="Generated Hashes" actions={<Badge>{visibleAlgorithms.length} visible</Badge>}>
        <Stack>
          <ToolActions role="group" aria-label="Visible hash algorithms" gap={2}>
            {algorithms.map((algorithm) => (
              <Button
                key={algorithm}
                variant={selectedAlgorithms.includes(algorithm) ? "primary" : "secondary"}
                aria-pressed={selectedAlgorithms.includes(algorithm)}
                onClick={() => toggleAlgorithm(algorithm)}
              >
                {algorithm}
              </Button>
            ))}
          </ToolActions>
          {visibleAlgorithms.length ? (
            <Stack gap={2}>
              {visibleAlgorithms.map((algorithm) => (
                <Button
                  key={algorithm}
                  variant="secondary"
                  className="w-full justify-start! py-mds-3! text-start!"
                  onClick={() => void copyValue(hashes[algorithm], algorithm)}
                >
                  <span className="block text-mds-label">{algorithm}</span>
                  <code className="mt-mds-1 block wrap-anywhere font-mds-mono text-mds-body-sm">
                    {hashes[algorithm] || "Generate to calculate this hash."}
                  </code>
                </Button>
              ))}
            </Stack>
          ) : <EmptyState title="Choose at least one hash to display." />}
          <p role="status" className="wrap-anywhere text-mds-body-sm text-mds-muted-foreground">{message}</p>
        </Stack>
      </ToolResult>
    </ToolWorkspace>
  )
}

function emptyHashes(): Record<HashAlgorithm, string> {
  return {
    MD5: "",
    "SHA-1": "",
    "SHA-256": "",
    "SHA-384": "",
    "SHA-512": "",
  }
}

async function createWebCryptoHash(value: string, algorithm: Exclude<HashAlgorithm, "MD5">) {
  const data = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest(algorithm, data)

  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")
}

function md5(value: string) {
  const bytes = Array.from(new TextEncoder().encode(value))
  const bitLength = bytes.length * 8
  bytes.push(0x80)

  while (bytes.length % 64 !== 56) {
    bytes.push(0)
  }

  for (let index = 0; index < 8; index += 1) {
    bytes.push(Math.floor(bitLength / 2 ** (8 * index)) & 0xff)
  }

  let a = 0x67452301
  let b = 0xefcdab89
  let c = 0x98badcfe
  let d = 0x10325476
  const shifts = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5, 9, 14, 20, 5,
    9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 6, 10,
    15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
  ]
  const constants = Array.from({ length: 64 }, (_, index) =>
    Math.floor(Math.abs(Math.sin(index + 1)) * 2 ** 32),
  )

  for (let offset = 0; offset < bytes.length; offset += 64) {
    const words = Array.from({ length: 16 }, (_, index) => {
      const start = offset + index * 4
      return (
        bytes[start] |
        (bytes[start + 1] << 8) |
        (bytes[start + 2] << 16) |
        (bytes[start + 3] << 24)
      )
    })
    let aa = a
    let bb = b
    let cc = c
    let dd = d

    for (let index = 0; index < 64; index += 1) {
      let f = 0
      let g = 0

      if (index < 16) {
        f = (bb & cc) | (~bb & dd)
        g = index
      } else if (index < 32) {
        f = (dd & bb) | (~dd & cc)
        g = (5 * index + 1) % 16
      } else if (index < 48) {
        f = bb ^ cc ^ dd
        g = (3 * index + 5) % 16
      } else {
        f = cc ^ (bb | ~dd)
        g = (7 * index) % 16
      }

      const next = dd
      dd = cc
      cc = bb
      bb = add32(bb, rotateLeft(add32(add32(aa, f), add32(constants[index], words[g])), shifts[index]))
      aa = next
    }

    a = add32(a, aa)
    b = add32(b, bb)
    c = add32(c, cc)
    d = add32(d, dd)
  }

  return [a, b, c, d].map(toLittleEndianHex).join("")
}

function add32(left: number, right: number) {
  return (left + right) >>> 0
}

function rotateLeft(value: number, shift: number) {
  return (value << shift) | (value >>> (32 - shift))
}

function toLittleEndianHex(value: number) {
  return [0, 8, 16, 24]
    .map((shift) => ((value >>> shift) & 0xff).toString(16).padStart(2, "0"))
    .join("")
}
