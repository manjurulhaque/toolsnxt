"use client"

import { useCallback, useEffect, useState } from "react"
import { XIcon } from "@/components/icons"
import { IconButton } from "@/components/ui/button"
import { Alert } from "@/components/ui/feedback"

export type ToastType = "success" | "info" | "error"

export interface ToastItem {
  id: string
  message: string
  type: ToastType
}

const TOAST_EVENT = "webtools_show_toast"
const TOAST_DURATION = 5000

export function showToast(message: string, type: ToastType = "success") {
  if (typeof window === "undefined") return
  window.dispatchEvent(
    new CustomEvent(TOAST_EVENT, {
      detail: {
        id: Math.random().toString(36).slice(2, 9),
        message,
        type,
      },
    }),
  )
}

type ToastProps = {
  item: ToastItem
  origin: HTMLElement | null
  onDismiss: (id: string) => void
}

export function Toast({ item, origin, onDismiss }: ToastProps) {
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    if (item.type === "error" || hovered || focused) return

    const timeout = window.setTimeout(() => onDismiss(item.id), TOAST_DURATION)
    return () => window.clearTimeout(timeout)
  }, [item.id, item.type, hovered, focused, onDismiss])

  return (
    <Alert
      tone={item.type}
      className="pointer-events-auto w-full items-center shadow-mds-dialog [&>svg]:mt-0"
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") setHovered(true)
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      }}
    >
      <div className="flex min-w-0 items-center justify-between gap-mds-2">
        <span className="min-w-0">{item.message}</span>
        <IconButton
          aria-label="Dismiss notification"
          icon={<XIcon />}
          onClick={(event) => {
            if (document.activeElement === event.currentTarget && origin?.isConnected) {
              origin.focus({ preventScroll: true })
            }
            onDismiss(item.id)
          }}
        />
      </div>
    </Alert>
  )
}

type ToastEntry = ToastItem & { origin: HTMLElement | null }

export function ToastContainer({ embedded = false }: { embedded?: boolean }) {
  const [toasts, setToasts] = useState<ToastEntry[]>([])
  const [polite, setPolite] = useState<ToastItem | null>(null)
  const [urgent, setUrgent] = useState<ToastItem | null>(null)
  const dismiss = useCallback((id: string) => {
    setToasts((previous) => previous.filter((toast) => toast.id !== id))
  }, [])

  useEffect(() => {
    function handleToast(event: Event) {
      const customEvent = event as CustomEvent<ToastItem>
      const newToast = customEvent.detail
      if (!newToast || !newToast.message) return

      const origin = document.activeElement instanceof HTMLElement ? document.activeElement : null
      setToasts((previous) => [...previous.slice(-2), { ...newToast, origin }])
      if (newToast.type === "error") setUrgent(newToast)
      else setPolite(newToast)
    }

    window.addEventListener(TOAST_EVENT, handleToast)
    return () => window.removeEventListener(TOAST_EVENT, handleToast)
  }, [])

  return (
    <>
      <div role="status" aria-atomic="true" className="sr-only">
        {polite ? <span key={polite.id}>{polite.message}</span> : null}
      </div>
      <div role="alert" aria-atomic="true" className="sr-only">
        {urgent ? <span key={urgent.id}>{urgent.message}</span> : null}
      </div>
      {toasts.length > 0 ? (
        <section
          data-mds-theme={embedded ? undefined : "light"}
          aria-label="Notifications"
          className={`pointer-events-none grid gap-mds-2 bg-transparent ${embedded ? "" : "fixed inset-x-0 bottom-[max(var(--mds-space-4),env(safe-area-inset-bottom,0px))] z-[var(--mds-z-notification)] mx-auto max-w-mds-dialog px-mds-4"}`}
        >
          {toasts.map((toast) => <Toast key={toast.id} item={toast} origin={toast.origin} onDismiss={dismiss} />)}
        </section>
      ) : null}
    </>
  )
}
