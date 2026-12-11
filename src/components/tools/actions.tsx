"use client"

import { useRef, useState, type ComponentProps } from "react"
import { CopyIcon, DownloadIcon, RotateCcwIcon } from "@/components/icons"
import { showToast } from "@/components/toast"
import { Button } from "@/components/ui/button"
import { copyToClipboard, requestBlobDownload } from "@/lib/browser-actions"

type ActionProps = Omit<ComponentProps<typeof Button>, "type" | "icon" | "loading" | "onClick" | "children"> & {
  label?: string
}

export function CopyButton({
  value,
  label = "Copy",
  successMessage,
  announce = true,
  onEmpty,
  onResult,
  allowEmpty = false,
  disabled,
  ...props
}: ActionProps & {
  value: string
  successMessage?: string
  announce?: boolean
  onEmpty?: () => void
  onResult?: (copied: boolean) => void
  allowEmpty?: boolean
}) {
  const pending = useRef(false)
  const [copying, setCopying] = useState(false)
  const ariaDisabled = props["aria-disabled"] === true || props["aria-disabled"] === "true"
  const empty = !value && !allowEmpty

  async function handleCopy() {
    if (pending.current || ariaDisabled || disabled) return
    if (empty) {
      onEmpty?.()
      return
    }
    pending.current = true
    setCopying(true)
    try {
      const copied = await copyToClipboard(value, successMessage, { announce })
      onResult?.(copied)
    } finally {
      pending.current = false
      setCopying(false)
    }
  }

  return (
    <Button
      variant="secondary"
      {...props}
      type="button"
      disabled={disabled || (empty && !onEmpty)}
      aria-disabled={copying || props["aria-disabled"]}
      aria-busy={copying || props["aria-busy"]}
      icon={copying ? <span className="block size-4 rounded-full border-2 border-current border-e-transparent motion-safe:animate-spin" /> : <CopyIcon />}
      onClick={handleCopy}
    >
      {label}
    </Button>
  )
}

type DownloadFile = { blob: Blob; name: string }

export function DownloadButton({
  file,
  label = "Download",
  announce = true,
  onEmpty,
  onResult,
  disabled,
  ...props
}: ActionProps & {
  file: DownloadFile | null
  announce?: boolean
  onEmpty?: () => void
  onResult?: (started: boolean) => void
}) {
  function handleDownload() {
    if (disabled || props["aria-disabled"] === true || props["aria-disabled"] === "true") return
    if (!file) {
      onEmpty?.()
      return
    }
    try {
      requestBlobDownload(file.blob, file.name)
    } catch {
      if (announce) showToast("Could not start the download.", "error")
      onResult?.(false)
      return
    }
    onResult?.(true)
  }

  return (
    <Button variant="secondary" {...props} type="button" icon={<DownloadIcon />} disabled={disabled || (!file && !onEmpty)} onClick={handleDownload}>
      {label}
    </Button>
  )
}

export function ResetButton({ label = "Reset", type = "reset", ...props }: ActionProps & {
  type?: "reset" | "button"
  onClick?: ComponentProps<typeof Button>["onClick"]
}) {
  return <Button variant="secondary" {...props} type={type} icon={<RotateCcwIcon />}>{label}</Button>
}
