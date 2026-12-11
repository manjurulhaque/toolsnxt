"use client"

import { useEffect, useRef, type ReactNode } from "react"

type DialogProps = {
  labelledBy: string
  describedBy?: string
  children?: ReactNode
  onClose: () => void
  closeOnBackdrop?: boolean
  theme?: "light" | "dark" | "system"
  className?: string
  contentClassName?: string
}

export function Dialog({ labelledBy, describedBy, children, onClose, closeOnBackdrop = false, theme, className = "", contentClassName = "" }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const backdropPress = useRef(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const opener = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      if (opener instanceof HTMLElement && opener.isConnected && document.activeElement === document.body) {
        opener.focus({ preventScroll: true })
      }
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      data-mds-theme={theme}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      className={`mds-dialog m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-mds-dialog overflow-y-auto overscroll-contain rounded-mds-xl border border-mds-border bg-mds-surface text-mds-foreground shadow-mds-dialog backdrop:bg-mds-scrim/60 ${className}`}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClose={() => {
        if (!dialogRef.current?.open) onClose()
      }}
      onPointerDown={(event) => {
        backdropPress.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        if (closeOnBackdrop && backdropPress.current && event.target === event.currentTarget) onClose()
        backdropPress.current = false
      }}
    >
      <div className={`p-mds-4 sm:p-mds-6 ${contentClassName}`}>{children}</div>
    </dialog>
  )
}
