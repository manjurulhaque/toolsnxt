"use client"

import { useEffect } from "react"
import { CheckIcon, TextSizeAaIcon, XIcon } from "@/components/icons"
import { showToast } from "@/components/toast"
import { Popover } from "@/components/ui/popup"
import { useToolPreferences, type TextSize } from "@/lib/user-preferences"

const TEXT_SIZE_OPTIONS: Array<{
  id: TextSize
  label: string
  scaleLabel: string
  description: string
}> = [
  {
    id: "normal",
    label: "Normal",
    scaleLabel: "100%",
    description: "Standard readable size with automatic PWA enhancement",
  },
  {
    id: "large",
    label: "Large",
    scaleLabel: "+10%",
    description: "Generous font scaling for higher comfort on mobile & desktop PWA",
  },
  {
    id: "xlarge",
    label: "Extra Large",
    scaleLabel: "+22%",
    description: "Maximum legibility across all tools, controls, and code snippets",
  },
]

export function TextSizeControl() {
  const { textSize, setTextSize } = useToolPreferences()

  // Sync dataset on document root when textSize changes
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-text-size", textSize)
    }
  }, [textSize])

  function handleSelect(size: TextSize) {
    setTextSize(size)
    const option = TEXT_SIZE_OPTIONS.find((o) => o.id === size)
    showToast(`Text size set to ${option?.label || size} (${option?.scaleLabel})`, "info")
  }

  const isCustomScale = textSize !== "normal"
  const currentOption = TEXT_SIZE_OPTIONS.find((o) => o.id === textSize)

  return (
    <div data-mds-theme="light" className="bg-transparent">
      <Popover
        label="Text size settings"
        triggerClassName="rounded-full! px-mds-2!"
        trigger={
          <span className="flex items-center gap-1.5">
            <TextSizeAaIcon className="h-4 w-4" />
            <span className="hidden md:inline font-medium">Text</span>
            {isCustomScale ? (
              <span className="rounded-full bg-mds-selected px-1.5 text-mds-caption text-mds-selected-foreground">
                {currentOption?.scaleLabel}
              </span>
            ) : null}
          </span>
        }
      >
        <div className="p-mds-2">
          <div className="flex items-center justify-between border-b border-[var(--ink-900)]/8 pb-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink-900)]">
                Text Size
              </p>
              <p className="text-[11px] text-[var(--ink-700)]">
                PWA & offline reading comfort
              </p>
            </div>
            <button
              type="button"
              data-popup-close=""
              className="rounded-full p-1 text-[var(--ink-700)] hover:bg-[var(--page-cream)] hover:text-[var(--ink-900)]"
              aria-label="Close text size menu"
            >
              <XIcon className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 space-y-2">
            {TEXT_SIZE_OPTIONS.map((opt) => {
              const active = textSize === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelect(opt.id)}
                  data-popup-close=""
                  aria-pressed={active}
                  className={`w-full rounded-xl border p-2.5 text-left transition flex items-center justify-between gap-3 ${
                    active
                      ? "border-[var(--accent-rust)] bg-[var(--accent-rust)]/8 text-[var(--ink-900)]"
                      : "border-[var(--ink-900)]/8 bg-[var(--page-cream)]/40 hover:border-[var(--ink-900)]/20 hover:bg-white text-[var(--ink-800)]"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold">{opt.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                          active
                            ? "bg-[var(--accent-rust)] text-white"
                            : "bg-[var(--ink-900)]/6 text-[var(--ink-700)]"
                        }`}
                      >
                        {opt.scaleLabel}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-[var(--ink-700)]">
                      {opt.description}
                    </p>
                  </div>
                  {active ? (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-rust)] text-white">
                      <CheckIcon className="h-3 w-3 stroke-[2.5]" />
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>

          {/* Quick live preview */}
          <div className="mt-3 rounded-xl border border-[var(--ink-900)]/8 bg-[var(--page-cream)]/50 p-2.5 text-center">
            <p className="text-[11px] font-medium text-[var(--ink-700)]">
              Preview: <span className="font-semibold text-[var(--ink-900)]">Browser tools for everyday work</span>
            </p>
          </div>
        </div>
      </Popover>
    </div>
  )
}
