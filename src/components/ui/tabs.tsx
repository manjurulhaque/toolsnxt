"use client"

import { useId, useState, type KeyboardEvent, type ReactNode } from "react"

type Tab = {
  id: string
  label: string
  panel: ReactNode
  disabled?: boolean
  panelTabStop?: boolean
}

type TabsProps = { label: string; tabs: readonly Tab[]; defaultTab?: string }

export function Tabs({ label, tabs, defaultTab }: TabsProps) {
  const group = useId()
  const [value, setValue] = useState(defaultTab)
  const selected = tabs.find((tab) => tab.id === value && !tab.disabled) ?? tabs.find((tab) => !tab.disabled)

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button[role="tab"]:enabled'))
    const index = buttons.findIndex((button) => button === event.target)
    if (index < 0) return

    const right = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1
    let next: number
    switch (event.key) {
      case "ArrowRight": next = index + right; break
      case "ArrowLeft": next = index - right; break
      case "Home": next = 0; break
      case "End": next = buttons.length - 1; break
      default: return
    }

    event.preventDefault()
    buttons[(next + buttons.length) % buttons.length].focus()
  }

  return (
    <div className="min-w-0">
      <div role="tablist" aria-label={label} onKeyDown={handleKeyDown} className="flex flex-wrap gap-mds-2 border-b border-mds-border pb-mds-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`${group}-tab-${tab.id}`}
            aria-controls={`${group}-panel-${tab.id}`}
            aria-selected={selected === tab}
            disabled={tab.disabled}
            tabIndex={selected === tab ? 0 : -1}
            onFocus={() => setValue(tab.id)}
            onClick={() => setValue(tab.id)}
            className="min-h-[var(--mds-target-size)] rounded-mds-md border border-transparent px-mds-3 py-mds-1 text-mds-label enabled:hover:bg-mds-secondary aria-selected:border-mds-input aria-selected:bg-mds-selected aria-selected:text-mds-selected-foreground disabled:cursor-not-allowed disabled:text-mds-disabled-foreground"
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${group}-panel-${tab.id}`}
          aria-labelledby={`${group}-tab-${tab.id}`}
          hidden={selected !== tab}
          tabIndex={tab.panelTabStop === false ? undefined : 0}
          className="mt-mds-4 min-w-0"
        >
          {tab.panel}
        </div>
      ))}
    </div>
  )
}
