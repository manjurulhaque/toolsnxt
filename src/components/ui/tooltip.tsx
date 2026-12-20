"use client"

import { useEffect, useId, useState, type ReactNode } from "react"

type TooltipProps = {
  text: string
  renderTrigger: (descriptionId: string) => ReactNode
}

export function Tooltip({ text, renderTrigger }: TooltipProps) {
  const id = useId()
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const visible = (hovered || focused) && !dismissed

  useEffect(() => {
    if (!visible) return

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setDismissed(true)
    }

    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [visible])

  return (
    <span
      className="relative inline-flex"
      onPointerEnter={(event) => {
        if (event.pointerType === "touch") return
        setHovered(true)
        setDismissed(false)
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => { setFocused(true); setDismissed(false) }}
      onBlur={() => setFocused(false)}
      onClick={() => setDismissed(true)}
    >
      {renderTrigger(id)}
      <span
        id={id}
        role="tooltip"
        hidden={!visible}
        className="absolute end-0 top-full z-[var(--mds-z-tooltip)] w-max max-w-48 pt-mds-1"
      >
        <span className="block rounded-mds-sm border border-mds-border bg-mds-foreground px-mds-2 py-mds-1 text-mds-caption text-mds-background shadow-mds-popover">
          {text}
        </span>
      </span>
    </span>
  )
}
