"use client"

import { useState } from "react"
import { ActionButton, PanelHeader, ToolPanel } from "@/components/tool-page"
import { copyToClipboard } from "@/lib/browser-actions"
import { getContrastRatio, parseHexColor, rgbToHex } from "@/lib/colors"

const initialForeground = "#315478"
const initialBackground = "#F5F1E7"

const textThresholds = [
  { level: "AA", normal: 4.5, large: 3 },
  { level: "AAA", normal: 7, large: 4.5 },
]

export function ColorContrastCheckerTool() {
  const [foreground, setForeground] = useState(initialForeground)
  const [background, setBackground] = useState(initialBackground)
  const foregroundColor = parseHexColor(foreground).color
  const backgroundColor = parseHexColor(background).color
  const textHex = foregroundColor ? rgbToHex(foregroundColor) : null
  const surfaceHex = backgroundColor ? rgbToHex(backgroundColor) : null
  const ratio = foregroundColor && backgroundColor ? getContrastRatio(foregroundColor, backgroundColor) : null

  return (
    <>
      <ToolPanel>
        <PanelHeader eyebrow="Colors" title="Text and background" />
        <p id="contrast-hex-help" className="mt-3 text-sm text-[var(--ink-700)]">
          Use the pickers or enter a 3- or 6-digit HEX color.
        </p>
        <div className="mt-5 grid gap-4">
          <ColorField
            name="foreground"
            label="Foreground"
            value={foreground}
            hex={textHex}
            initialValue={initialForeground}
            onChange={setForeground}
          />
          <ColorField
            name="background"
            label="Background"
            value={background}
            hex={surfaceHex}
            initialValue={initialBackground}
            onChange={setBackground}
          />
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <ActionButton variant="secondary" disabled={ratio === null} onClick={() => {
            setForeground(background)
            setBackground(foreground)
          }}>
            Swap colors
          </ActionButton>
          <ActionButton variant="secondary" onClick={() => {
            setForeground(initialForeground)
            setBackground(initialBackground)
          }}>
            Reset colors
          </ActionButton>
          <ActionButton
            disabled={ratio === null}
            onClick={() => void copyToClipboard(`color: ${textHex};\nbackground-color: ${surfaceHex};`, "Color pair copied as CSS")}
          >
            Copy color pair
          </ActionButton>
        </div>
      </ToolPanel>

      <ToolPanel className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <PanelHeader eyebrow="Results" title="Contrast ratio" />
          <p role="status" aria-atomic="true" className="rounded-full bg-[var(--page-cream)] px-4 py-2 text-xl font-semibold tabular-nums">
            {ratio === null ? "—" : `${ratio.toFixed(2)}:1`}
          </p>
        </div>
        {textHex && surfaceHex && ratio !== null ? (
          <>
            <div className="mt-5 rounded-2xl border border-[var(--ink-900)]/10 px-5 py-6" style={{ color: textHex, backgroundColor: surfaceHex }}>
              <p className="text-[24px] leading-tight font-normal">Readable headings</p>
              <p className="mt-2 text-[16px] leading-relaxed">This is how body text looks with your selected colors.</p>
            </div>
            <table className="mt-5 w-full text-left text-sm">
              <caption className="mb-2 text-left font-semibold">WCAG 2.2 text contrast</caption>
              <thead>
                <tr className="border-b border-[var(--ink-900)]/10 text-[var(--ink-700)]">
                  <th scope="col" className="py-2 pr-2">Level</th>
                  <th scope="col" className="px-2 py-2">Normal text</th>
                  <th scope="col" className="px-2 py-2">Large text</th>
                </tr>
              </thead>
              <tbody>
                {textThresholds.map(({ level, normal, large }) => (
                  <tr key={level} className="border-b border-[var(--ink-900)]/10 last:border-0">
                    <th scope="row" className="py-2 pr-2">{level}</th>
                    {[normal, large].map((minimum) => (
                      <td key={minimum} className="px-2 py-2">
                        <span className={ratio >= minimum ? "font-semibold text-emerald-800" : "font-semibold text-red-800"}>
                          {ratio >= minimum ? "Pass" : "Fail"}
                        </span>
                        <span className="ml-1 block whitespace-nowrap text-xs text-[var(--ink-700)] sm:inline">≥ {minimum}:1</span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-xs leading-5 text-[var(--ink-700)]">
              Large text is at least 24 CSS px, or at least 14 pt (about 18.7 CSS px) when bold. Pass and fail use the unrounded ratio.
            </p>
          </>
        ) : (
          <p className="mt-5 rounded-2xl bg-[var(--page-cream)] p-5 text-sm text-[var(--ink-700)]">
            Enter two valid HEX colors to see the text preview and contrast results.
          </p>
        )}
      </ToolPanel>
    </>
  )
}

function ColorField({ name, label, value, hex, initialValue, onChange }: {
  name: string
  label: string
  value: string
  hex: string | null
  initialValue: string
  onChange: (value: string) => void
}) {
  const inputId = `contrast-${name}`
  const errorId = `${inputId}-error`

  return (
    <div>
      <label htmlFor={inputId} className="text-sm font-semibold">{label} HEX</label>
      <div className="mt-2 flex min-w-0 items-stretch gap-2">
        <input
          type="color"
          value={hex ?? initialValue}
          aria-label={`Choose ${name} color`}
          onChange={(event) => onChange(event.currentTarget.value)}
          className="h-12 w-12 shrink-0 cursor-pointer rounded-xl border border-[var(--ink-900)]/10 bg-[var(--page-cream)] p-1"
        />
        <input
          id={inputId}
          type="text"
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
          aria-invalid={!hex}
          aria-describedby={hex ? "contrast-hex-help" : errorId}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          className="min-w-0 flex-1 rounded-xl border border-[var(--ink-900)]/10 bg-[var(--page-cream)] px-3 font-mono text-sm focus:border-[var(--accent-rust)]"
        />
      </div>
      {!hex ? <p id={errorId} className="mt-1 text-xs text-red-800">Enter a 3- or 6-digit HEX color, such as #123 or #112233.</p> : null}
    </div>
  )
}
