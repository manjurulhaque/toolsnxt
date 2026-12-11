"use client"

import { useEffect, useState } from "react"
import { KeyboardIcon, ShieldCheckIcon, XIcon, ZapIcon } from "@/components/icons"
import { IconButton } from "@/components/ui/button"
import { Dialog } from "@/components/ui/dialog"

const SHORTCUTS_EVENT = "webtools_open_shortcuts"

export function openShortcutsDialog() {
  if (typeof window === "undefined") return
  window.dispatchEvent(new Event(SHORTCUTS_EVENT))
}

export function KeyboardShortcutsDialog() {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    function handleOpen() {
      setIsOpen(true)
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "?" && !isOpen && !e.defaultPrevented && !e.repeat && !e.isComposing && !e.ctrlKey && !e.metaKey && !e.altKey && !document.querySelector("dialog[open]")) {
        const target = e.target as HTMLElement | null
        const isInput =
          target?.tagName === "INPUT" ||
          target?.tagName === "TEXTAREA" ||
          target?.tagName === "SELECT" ||
          target?.isContentEditable
        if (!isInput) {
          e.preventDefault()
          setIsOpen(true)
        }
      }
    }

    window.addEventListener(SHORTCUTS_EVENT, handleOpen)
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener(SHORTCUTS_EVENT, handleOpen)
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <Dialog labelledBy="shortcuts-dialog-title" closeOnBackdrop onClose={() => setIsOpen(false)}>
      <div className="flex items-center justify-between border-b border-mds-border pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mds-accent text-mds-accent-foreground">
            <KeyboardIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 id="shortcuts-dialog-title" className="text-lg font-bold text-mds-foreground">
              Keyboard shortcuts
            </h2>
          </div>
        </div>
        <IconButton
          onClick={() => setIsOpen(false)}
          aria-label="Close shortcuts dialog"
          icon={<XIcon />}
        />
      </div>

      <div className="mt-6 space-y-4">
        <div className="flex items-center justify-between gap-4 rounded-xl border border-mds-border bg-mds-secondary p-3 sm:px-4">
          <div className="flex items-center gap-3">
            <ZapIcon className="h-4 w-4 text-mds-accent-foreground shrink-0" />
            <span className="text-sm font-medium text-mds-foreground">Global Tool Search</span>
          </div>
          <div className="flex items-center gap-1.5">
            <kbd className="rounded border border-mds-border bg-mds-surface px-2 py-1 font-mono text-xs font-semibold shadow-xs">
              Ctrl
            </kbd>
            <span className="text-xs text-mds-muted-foreground">+</span>
            <kbd className="rounded border border-mds-border bg-mds-surface px-2 py-1 font-mono text-xs font-semibold shadow-xs">
              K
            </kbd>
            <span className="text-xs text-mds-muted-foreground">or</span>
            <kbd className="rounded border border-mds-border bg-mds-surface px-2 py-1 font-mono text-xs font-semibold shadow-xs">
              /
            </kbd>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-xl border border-mds-border bg-mds-secondary p-3 sm:px-4">
          <div className="flex items-center gap-3">
            <ZapIcon className="h-4 w-4 text-mds-accent-foreground shrink-0" />
            <span className="text-sm font-medium text-mds-foreground">Execute / Minify Code</span>
          </div>
          <div className="flex items-center gap-1.5">
            <kbd className="rounded border border-mds-border bg-mds-surface px-2 py-1 font-mono text-xs font-semibold shadow-xs">
              Ctrl
            </kbd>
            <span className="text-xs text-mds-muted-foreground">+</span>
            <kbd className="rounded border border-mds-border bg-mds-surface px-2 py-1 font-mono text-xs font-semibold shadow-xs">
              Enter
            </kbd>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-xl border border-mds-border bg-mds-secondary p-3 sm:px-4">
          <div className="flex items-center gap-3">
            <KeyboardIcon className="h-4 w-4 text-mds-accent-foreground shrink-0" />
            <span className="text-sm font-medium text-mds-foreground">Shortcuts Guide</span>
          </div>
          <kbd className="rounded border border-mds-border bg-mds-surface px-2 py-1 font-mono text-xs font-semibold shadow-xs">
            ?
          </kbd>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-xl border border-mds-border bg-mds-secondary p-3 sm:px-4">
          <div className="flex items-center gap-3">
            <XIcon className="h-4 w-4 text-mds-muted-foreground shrink-0" />
            <span className="text-sm font-medium text-mds-foreground">Close Dialog / Search</span>
          </div>
          <kbd className="rounded border border-mds-border bg-mds-surface px-2 py-1 font-mono text-xs font-semibold shadow-xs">
            Esc
          </kbd>
        </div>
      </div>

      {/* Offline note */}
      <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-mds-success-border bg-mds-success-subtle p-3.5 text-xs text-mds-success-text">
        <ShieldCheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-mds-success-text" />
        <p className="leading-5">
          The tools work offline once your browser has saved them.
        </p>
      </div>
    </Dialog>
  )
}
