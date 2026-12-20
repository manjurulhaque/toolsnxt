import { showToast } from "@/components/toast"

export async function copyToClipboard(value: string, feedbackMessage = "Copied to clipboard!", { announce = true } = {}) {
  try {
    await navigator.clipboard.writeText(value)
    if (announce) showToast(feedbackMessage, "success")
    return true
  } catch {
    if (announce) showToast("Failed to copy to clipboard", "error")
    return false
  }
}

export function requestBlobDownload(blob: Blob, fileName: string) {
  const downloadUrl = URL.createObjectURL(blob)
  try {
    const link = document.createElement("a")
    link.href = downloadUrl
    link.download = fileName
    link.click()
  } finally {
    // Give the browser time to consume the object URL after the click.
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000)
  }
}

export function downloadBlob(blob: Blob, fileName: string) {
  requestBlobDownload(blob, fileName)
  showToast(`Downloaded ${fileName}`, "success")
}

export function downloadTextFile(value: string, fileName: string, type = "text/plain;charset=utf-8") {
  downloadBlob(new Blob([value], { type }), fileName)
}

export function getTextStats(value: string) {
  const trimmedValue = value.trim()

  return {
    characters: value.length,
    lines: trimmedValue ? value.split(/\r\n|\r|\n/).length : 0,
    bytes: new Blob([value]).size,
  }
}
