"use client"

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react"
import { Button } from "./button"

type PopupProps = {
  label: string
  trigger: ReactNode
  children?: ReactNode
  role: "dialog" | "menu"
  triggerClassName?: string
}

function placePanel(trigger: HTMLElement, panel: HTMLElement) {
  const anchor = trigger.getBoundingClientRect()
  const viewport = document.documentElement
  const gap = 8
  panel.style.maxWidth = `${Math.max(0, viewport.clientWidth - 2 * gap)}px`
  const above = anchor.top - gap
  const below = viewport.clientHeight - anchor.bottom - gap
  const opensBelow = below >= panel.scrollHeight + gap || below >= above
  panel.style.maxHeight = `${Math.max(0, (opensBelow ? below : above) - gap)}px`
  const { width, height } = panel.getBoundingClientRect()
  const start = getComputedStyle(trigger).direction === "rtl" ? anchor.left : anchor.right - width
  panel.style.left = `${Math.max(gap, Math.min(start, viewport.clientWidth - width - gap))}px`
  panel.style.top = `${opensBelow ? anchor.bottom + gap : anchor.top - gap - height}px`
}

function Popup({ label, trigger, children, role, triggerClassName }: PopupProps) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const opener = useRef<"first" | "last">("first")
  const [open, setOpen] = useState(false)

  function close(restoreFocus: boolean) {
    const content = panel.current
    if (typeof content?.hidePopover === "function") content.hidePopover()
    if (restoreFocus) button.current?.focus({ preventScroll: true })
    setOpen(false)
  }

  useEffect(() => {
    const anchor = button.current
    const content = panel.current
    if (!open || !anchor || !content) return

    const native = typeof content.showPopover === "function"
    if (native) content.showPopover()

    function position() {
      if (anchor && content) placePanel(anchor, content)
    }
    position()
    const items = content.querySelectorAll<HTMLElement>('[role="menuitem"]')
    const item = opener.current === "last" ? items[items.length - 1] : items[0]
    const focusTarget = item ?? content
    focusTarget.focus({ preventScroll: true })

    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false)
    }

    window.addEventListener("resize", position)
    window.addEventListener("scroll", position, true)
    if (!native) document.addEventListener("pointerdown", dismissOutside)
    return () => {
      window.removeEventListener("resize", position)
      window.removeEventListener("scroll", position, true)
      if (!native) document.removeEventListener("pointerdown", dismissOutside)
    }
  }, [open])

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (open && event.key === "Escape") {
      event.preventDefault()
      event.stopPropagation()
      close(true)
      return
    }
    if (role !== "menu") return

    if (event.target === button.current && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault()
      opener.current = event.key === "ArrowUp" ? "last" : "first"
      if (open) {
        const items = panel.current?.querySelectorAll<HTMLElement>('[role="menuitem"]')
        if (items?.length) items[opener.current === "last" ? items.length - 1 : 0].focus()
      } else setOpen(true)
      return
    }
    if (!open || !panel.current?.contains(event.target as Node)) return
    if (event.key === "Tab") {
      close(true)
      return
    }

    const items = Array.from(panel.current.querySelectorAll<HTMLElement>('[role="menuitem"]'))
    if (!items.length) return
    const index = items.findIndex((item) => item === event.target)
    let next: number
    switch (event.key) {
      case "ArrowDown": next = index + 1; break
      case "ArrowUp": next = index - 1; break
      case "Home": next = 0; break
      case "End": next = items.length - 1; break
      default: return
    }
    event.preventDefault()
    items[(next + items.length) % items.length].focus()
  }

  return (
    <div
      ref={root}
      className="inline-flex min-w-0"
      onKeyDown={handleKeyDown}
      onBlur={(event) => {
        if (open && event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) close(false)
      }}
    >
      <Button
        ref={button}
        variant="secondary"
        aria-label={label}
        aria-haspopup={role}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        popoverTarget={open ? id : undefined}
        className={triggerClassName}
        onClick={(event) => {
          event.preventDefault()
          opener.current = "first"
          setOpen((previous) => !previous)
        }}
      >
        {trigger}
      </Button>
      {open ? (
        <div
          ref={panel}
          id={id}
          role={role}
          aria-label={label}
          tabIndex={-1}
          popover="auto"
          className="fixed inset-auto z-[var(--mds-z-dropdown)] m-0 w-72 max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain rounded-mds-lg border border-mds-input bg-mds-surface p-mds-2 text-mds-foreground shadow-mds-popover"
          onToggle={(event) => {
            if (event.newState === "closed") setOpen(false)
          }}
          onClick={(event) => {
            if (!event.defaultPrevented && event.target instanceof Element && event.target.closest("[data-popup-close]")) {
              close(true)
            }
          }}
        >
          {children}
        </div>
      ) : null}
    </div>
  )
}

export function Popover(props: Omit<PopupProps, "role">) {
  return <Popup {...props} role="dialog" />
}

type MenuItem = { id: string; label: string; onSelect: () => void; disabled?: boolean }

export function DropdownMenu({ label, items }: { label: string; items: readonly MenuItem[] }) {
  return (
    <Popup
      label={label}
      trigger={<>{label}<span aria-hidden="true" className="ms-mds-2 inline-block size-2 -translate-y-0.5 rotate-45 border-r border-b" /></>}
      role="menu"
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="menuitem"
          tabIndex={-1}
          aria-disabled={item.disabled}
          data-popup-close={item.disabled ? undefined : ""}
          className="block min-h-[var(--mds-target-size)] w-full rounded-mds-sm px-mds-2 py-mds-1 text-start text-mds-label hover:bg-mds-secondary aria-disabled:cursor-not-allowed aria-disabled:text-mds-disabled-foreground"
          onClick={() => {
            if (item.disabled) return
            item.onSelect()
          }}
        >
          {item.label}
        </button>
      ))}
    </Popup>
  )
}
