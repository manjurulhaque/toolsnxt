"use client"

import { useId, useMemo, useState, useSyncExternalStore } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { CopyButton, ResetButton } from "@/components/tools/actions"
import { TextEditor } from "@/components/tools/text-processing"
import { ToolActions, ToolDetails, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/surface"

type JwtPart = Record<string, unknown>

type DecodeResult = {
  header: JwtPart | null
  payload: JwtPart | null
  signature: string
  error: string | null
}

const sampleJwt =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkphbmUgRG9lIiwiaWF0IjoxNzE0NTI5NjAwLCJleHAiOjQxMDI0NDQ4MDB9.J9dGt1B3Ova9kNjr8qC4CnVMHzd0pHvHnLSG-u4mGdA"

const timingTones = {
  expired: "destructive",
  pending: "warning",
  active: "success",
  unknown: "neutral",
} as const

function subscribeToClock(notify: () => void) {
  const timer = window.setInterval(notify, 30_000)
  window.addEventListener("focus", notify)
  return () => {
    window.clearInterval(timer)
    window.removeEventListener("focus", notify)
  }
}

function getClock() {
  return Math.floor(Date.now() / 1000)
}

function getServerClock() {
  return null
}

export function JwtDecoderTool() {
  const [token, setToken] = useState(sampleJwt)
  const [message, setMessage] = useState("Paste a JWT to decode its header and payload locally.")
  const feedbackId = useId()
  const now = useSyncExternalStore(subscribeToClock, getClock, getServerClock)
  const decoded = useMemo(() => decodeJwt(token), [token])
  const timing = now === null ? null : getTimingClaims(decoded.payload, now)
  const partCount = token.trim() ? token.trim().split(".").length : 0
  const headerJson = decoded.header ? stringifyJson(decoded.header) : ""
  const payloadJson = decoded.payload ? stringifyJson(decoded.payload) : ""

  function clearAll() {
    setToken("")
    setMessage("Workspace cleared.")
  }

  function loadSample() {
    setToken(sampleJwt)
    setMessage("Sample JWT loaded.")
  }

  return (
    <ToolWorkspace
      settings={
        <ToolSettings title="Source">
          <TextEditor
            id="jwt-input"
            label="Token"
            value={token}
            onChange={(value) => {
              setToken(value)
              setMessage("Token updated.")
            }}
            rows={12}
            mono
            invalid={Boolean(decoded.error)}
            describedBy={decoded.error ? feedbackId : undefined}
            placeholder="Paste header.payload.signature..."
          />
          <ToolDetails details={[
            { label: "Parts", value: String(partCount) },
            { label: "Characters", value: String(token.length) },
            { label: "Signature", value: decoded.signature ? "Yes" : "No" },
          ]} />
          <ToolActions gap={2}>
            <ResetButton type="button" label="Clear" onClick={clearAll} />
            <Button variant="secondary" onClick={loadSample}>Load Sample</Button>
          </ToolActions>
          <p id={feedbackId} role="status" className="wrap-anywhere rounded-mds-md bg-mds-secondary p-mds-3 text-mds-body-sm text-mds-secondary-foreground">
            {decoded.error ?? message}
          </p>
        </ToolSettings>
      }
    >
      <Stack>
        <ToolResult
          title="Token Summary"
          actions={timing ? <Badge tone={timingTones[timing.status]}>{timing.label}</Badge> : null}
        >
          <ToolDetails details={[
            { label: "Algorithm", value: getClaim(decoded.header, "alg") },
            { label: "Type", value: getClaim(decoded.header, "typ") },
            { label: "Issuer", value: getClaim(decoded.payload, "iss") },
            { label: "Subject", value: getClaim(decoded.payload, "sub") },
            { label: "Audience", value: getClaim(decoded.payload, "aud") },
            { label: "Issued At", value: formatJwtDate(now === null ? null : getNumericClaim(decoded.payload, "iat")) },
            { label: "Not Before", value: formatJwtDate(now === null ? null : getNumericClaim(decoded.payload, "nbf")) },
            { label: "Expires", value: formatJwtDate(now === null ? null : getNumericClaim(decoded.payload, "exp")) },
          ]} />
        </ToolResult>
        <ToolResult
          title="Header"
          actions={
            <CopyButton
              label="Copy Header JSON"
              value={headerJson}
              announce={false}
              onEmpty={() => setMessage("No Header JSON to copy.")}
              onResult={(copied) => setMessage(copied ? "Header JSON copied." : "Copy failed. Select the text and copy it manually.")}
            />
          }
        >
          <TextEditor id="jwt-header" label="Decoded JWT header" value={headerJson} rows={7} mono placeholder="Header JSON will appear here." />
        </ToolResult>
        <ToolResult
          title="Payload"
          actions={
            <CopyButton
              label="Copy Payload JSON"
              value={payloadJson}
              announce={false}
              onEmpty={() => setMessage("No Payload JSON to copy.")}
              onResult={(copied) => setMessage(copied ? "Payload JSON copied." : "Copy failed. Select the text and copy it manually.")}
            />
          }
        >
          <TextEditor id="jwt-payload" label="Decoded JWT payload" value={payloadJson} rows={10} mono placeholder="Payload JSON will appear here." />
        </ToolResult>
      </Stack>
    </ToolWorkspace>
  )
}

function decodeJwt(value: string): DecodeResult {
  const token = value.trim()
  if (!token) {
    return { header: null, payload: null, signature: "", error: null }
  }

  const parts = token.split(".")
  if (parts.length !== 3) {
    return { header: null, payload: null, signature: "", error: "A JWT should contain three dot-separated parts." }
  }

  try {
    const header: unknown = JSON.parse(decodeBase64Url(parts[0]))
    const payload: unknown = JSON.parse(decodeBase64Url(parts[1]))
    if (!isJwtPart(header) || !isJwtPart(payload)) {
      return { header: null, payload: null, signature: parts[2], error: "The JWT header and payload must be JSON objects." }
    }
    return {
      header,
      payload,
      signature: parts[2],
      error: null,
    }
  } catch (error) {
    return {
      header: null,
      payload: null,
      signature: parts[2] ?? "",
      error: error instanceof Error ? error.message : "Could not decode this JWT.",
    }
  }
}

function isJwtPart(value: unknown): value is JwtPart {
  return value !== null && typeof value === "object" && !Array.isArray(value)
}

function decodeBase64Url(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/")
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=")
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }

  return new TextDecoder().decode(bytes)
}

function getTimingClaims(payload: JwtPart | null, now: number): { status: keyof typeof timingTones; label: string } {
  const exp = getNumericClaim(payload, "exp")
  const nbf = getNumericClaim(payload, "nbf")

  if (exp !== null && exp < now) {
    return { status: "expired", label: "Expired" }
  }
  if (nbf !== null && nbf > now) {
    return { status: "pending", label: "Not active" }
  }
  if (exp !== null) {
    return { status: "active", label: "Not expired" }
  }
  return { status: "unknown", label: "No expiry" }
}

function getClaim(source: JwtPart | null, key: string) {
  if (!source || !Object.hasOwn(source, key)) {
    return "-"
  }
  const value = source[key]
  if (Array.isArray(value)) {
    return value.map(String).join(", ")
  }
  if (typeof value === "object" && value !== null) {
    return JSON.stringify(value)
  }
  return String(value)
}

function getNumericClaim(source: JwtPart | null, key: string) {
  const value = source?.[key]
  return typeof value === "number" && Number.isFinite(value) ? value : null
}

function formatJwtDate(value: number | null) {
  if (value === null) {
    return "-"
  }
  const date = new Date(value * 1000)
  if (Number.isNaN(date.getTime())) return "-"
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "medium" }).format(date)
}

function stringifyJson(value: JwtPart) {
  return JSON.stringify(value, null, 2)
}
