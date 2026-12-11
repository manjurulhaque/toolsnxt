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
    label: "Extra large",
    scaleLabel: "+22%",
    description: "Maximum legibility across all tools, controls, and code snippets",
  },
]

export function TextSizeControl() {
  const { textSize, setTextSize } = useToolPreferences()

  // Sync dataset on document root when textSize changes
  useEffect(() => {
    document.documentElement.setAttribute("data-text-size", textSize)
  }, [textSize])

  function handleSelect(size: TextSize) {
    setTextSize(size)
    const option = TEXT_SIZE_OPTIONS.find((o) => o.id === size)
    showToast(`Text size set to ${option?.label || size} (${option?.scaleLabel})`, "info")
  }

  const isCustomScale = textSize !== "normal"
  const currentOption = TEXT_SIZE_OPTIONS.find((o) => o.id === textSize)

  return (
    <Popover
      label="Text size settings"
      triggerClassName="px-mds-2!"
      trigger={
        <span className="flex items-center gap-1.5">
          <TextSizeAaIcon className="h-4 w-4" />
          <span className="font-medium">Text</span>
          {isCustomScale ? (
            <span className="rounded-full bg-mds-selected px-1.5 text-mds-caption text-mds-selected-foreground">
              {currentOption?.scaleLabel}
            </span>
          ) : null}
        </span>
      }
    >
      <div className="p-mds-2">
        <div className="flex items-center justify-between border-b border-mds-border pb-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-mds-foreground">
              Text size
            </p>
            <p className="text-[11px] text-mds-muted-foreground">
              PWA & offline reading comfort
            </p>
          </div>
          <button
            type="button"
            data-popup-close=""
            className="rounded-full p-1 text-mds-muted-foreground hover:bg-mds-secondary hover:text-mds-foreground"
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
                    ? "border-mds-input bg-mds-selected text-mds-selected-foreground"
                    : "border-mds-border bg-mds-secondary hover:border-mds-border hover:bg-mds-surface text-mds-foreground"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold">{opt.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                        active
                          ? "bg-mds-primary text-mds-primary-foreground"
                          : "bg-mds-secondary text-mds-muted-foreground"
                      }`}
                    >
                      {opt.scaleLabel}
                    </span>
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-mds-muted-foreground">
                    {opt.description}
                  </p>
                </div>
                {active ? (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-mds-primary text-mds-primary-foreground">
                    <CheckIcon className="h-3 w-3 stroke-[2.5]" />
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>

        {/* Quick live preview */}
        <div className="mt-3 rounded-xl border border-mds-border bg-mds-secondary p-2.5 text-center">
          <p className="text-[11px] font-medium text-mds-muted-foreground">
            Preview: <span className="font-semibold text-mds-foreground">Browser tools for everyday work</span>
          </p>
        </div>
      </div>
    </Popover>
  )
}
