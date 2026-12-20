"use client"

import { useEffect, useRef, useState, type ComponentProps, type KeyboardEvent } from "react"
import { Input } from "./field"

type Option = { value: string; label: string }

type ComboboxProps = Pick<ComponentProps<"input">, "aria-label" | "aria-describedby" | "aria-invalid" | "disabled" | "name" | "placeholder"> & {
  id: string
  options: readonly Option[]
  value: string
  onValueChange: (value: string) => void
}

export function Combobox({ id, options, value, onValueChange, name, disabled, ...props }: ComboboxProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState<string | null>(null)
  const [activeIndex, setActiveIndex] = useState(-1)
  const activeOption = useRef<HTMLLIElement>(null)
  const listId = `${id}-options`
  const expanded = open && !disabled
  const selectedLabel = options.find((option) => option.value === value)?.label ?? ""
  const search = query?.trim().toLowerCase()
  const matches = search
    ? options.filter(({ label, value }) => label.toLowerCase().includes(search) || value.toLowerCase().includes(search))
    : options
  const active = expanded ? matches[activeIndex] : undefined

  useEffect(() => {
    activeOption.current?.scrollIntoView?.({ block: "nearest" })
  }, [active])

  function close() {
    setOpen(false)
    setQuery(null)
    setActiveIndex(-1)
  }

  function select(option: Option) {
    onValueChange(option.value)
    close()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return

    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        event.preventDefault()
        const last = matches.length - 1
        const current = active ? activeIndex : -1
        const next = event.key === "ArrowDown"
          ? Math.min(current + 1, last)
          : current < 0 ? last : Math.max(current - 1, 0)
        setOpen(true)
        setActiveIndex(next)
        break
      }
      case "Enter":
        if (expanded) {
          event.preventDefault()
          if (active) select(active)
        }
        break
      case "Escape":
        if (expanded) {
          event.preventDefault()
          event.stopPropagation()
          close()
        }
        break
    }
  }

  return (
    <div className="relative min-w-0">
      <Input
        {...props}
        id={id}
        role="combobox"
        className="pe-mds-8"
        autoComplete="off"
        spellCheck={false}
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={expanded ? listId : undefined}
        aria-activedescendant={active ? `${listId}-${activeIndex}` : undefined}
        disabled={disabled}
        value={expanded ? query ?? selectedLabel : selectedLabel}
        onFocus={(event) => event.currentTarget.select()}
        onClick={() => setOpen(true)}
        onChange={(event) => {
          setQuery(event.currentTarget.value)
          setActiveIndex(-1)
          setOpen(true)
        }}
        onBlur={close}
        onKeyDown={handleKeyDown}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute end-mds-4 top-1/2 size-2 -translate-y-3/4 rotate-45 border-r border-b border-current"
      />
      {name ? <input type="hidden" name={name} value={value} disabled={disabled} /> : null}
      {expanded ? (
        <div className="absolute inset-x-0 top-full z-[var(--mds-z-dropdown)] mt-mds-1 rounded-mds-md border border-mds-input bg-mds-surface p-mds-1 shadow-mds-popover">
          <ul id={listId} role="listbox" aria-label="Options" className="max-h-60 overflow-y-auto overscroll-contain">
            {matches.map((option, index) => {
              const focused = activeIndex === index
              const selected = active ? focused : option.value === value
              return (
                <li
                  key={option.value}
                  id={`${listId}-${index}`}
                  ref={focused ? activeOption : undefined}
                  role="option"
                  aria-selected={selected}
                  className={`flex min-h-[var(--mds-target-size)] cursor-pointer items-center break-all rounded-mds-sm px-mds-2 py-mds-1 text-mds-body-sm ${selected ? "bg-mds-selected text-mds-selected-foreground forced-colors:outline forced-colors:-outline-offset-1" : "hover:bg-mds-secondary"}`}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => select(option)}
                >
                  {option.label}
                </li>
              )
            })}
          </ul>
          {matches.length === 0 ? (
            <p role="status" className="px-mds-2 py-mds-2 text-mds-body-sm text-mds-muted-foreground">No matching options.</p>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
