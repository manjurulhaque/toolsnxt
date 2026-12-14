"use client"

import { useState } from "react"
import { CopyButton, ResetButton } from "@/components/tools/actions"
import { ToolActions, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { FormField, Input } from "@/components/ui/field"
import { Badge } from "@/components/ui/surface"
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
  const [copyFeedback, setCopyFeedback] = useState<{ css: string; copied: boolean } | null>(null)
  const foregroundColor = parseHexColor(foreground).color
  const backgroundColor = parseHexColor(background).color
  const textHex = foregroundColor ? rgbToHex(foregroundColor) : null
  const surfaceHex = backgroundColor ? rgbToHex(backgroundColor) : null
  const ratio = foregroundColor && backgroundColor ? getContrastRatio(foregroundColor, backgroundColor) : null

  const css = textHex && surfaceHex ? "color: " + textHex + ";\nbackground-color: " + surfaceHex + ";" : ""
  const copyResult = copyFeedback?.css === css ? copyFeedback : null

  function updateColors(nextForeground: string, nextBackground: string) {
    setForeground(nextForeground)
    setBackground(nextBackground)
    setCopyFeedback(null)
  }

  return (
    <ToolWorkspace settings={(
      <ToolSettings title="Text and background">
        <p id="contrast-hex-help" className="text-mds-body-sm text-mds-muted-foreground">
          Use the pickers or enter a 3- or 6-digit HEX color.
        </p>
        <ColorField name="foreground" label="Foreground" value={foreground} hex={textHex}
          initialValue={initialForeground} onChange={(value) => updateColors(value, background)} />
        <ColorField name="background" label="Background" value={background} hex={surfaceHex}
          initialValue={initialBackground} onChange={(value) => updateColors(foreground, value)} />
        <ToolActions gap={2}>
          <Button variant="secondary" disabled={ratio === null} onClick={() => updateColors(background, foreground)}>
            Swap colors
          </Button>
          <ResetButton type="button" label="Reset colors" onClick={() => updateColors(initialForeground, initialBackground)} />
          <CopyButton label="Copy color pair" value={css} announce={false}
            onResult={(copied) => setCopyFeedback({ css, copied })} />
        </ToolActions>
        <p role="status" className="text-mds-body-sm text-mds-muted-foreground">
          {copyResult ? (copyResult.copied ? "Color pair copied as CSS." : "Copy failed. Select and copy the CSS below.") : ""}
        </p>
        {copyResult && !copyResult.copied ? (
          <pre className="wrap-anywhere whitespace-pre-wrap rounded-mds-md bg-mds-background p-mds-3 font-mds-mono text-mds-body-sm">
            <code>{css}</code>
          </pre>
        ) : null}
      </ToolSettings>
    )}>
      <ToolResult title="Contrast ratio"
        actions={<Badge role="status" aria-atomic="true" className="tabular-nums">{ratio === null ? "?" : ratio.toFixed(2) + ":1"}</Badge>}>
        {textHex && surfaceHex && ratio !== null ? (
          <div className="space-y-mds-4">
            <div className="rounded-mds-lg border border-mds-border p-mds-4" style={{ color: textHex, backgroundColor: surfaceHex }}>
              <p className="text-[24px] leading-tight font-normal">Readable headings</p>
              <p className="mt-mds-2 text-[16px] leading-relaxed">This is how body text looks with your selected colors.</p>
            </div>
            <div role="region" aria-label="Text contrast results" tabIndex={0}
              className="min-w-0 overflow-x-auto rounded-mds-md border border-mds-border">
              <table className="w-full text-left text-mds-body-sm">
                <caption className="p-mds-3 text-left text-mds-label">WCAG 2.2 text contrast</caption>
                <thead>
                  <tr className="border-b border-mds-border bg-mds-background text-mds-muted-foreground">
                    <th scope="col" className="p-mds-2">Level</th>
                    <th scope="col" className="p-mds-2">Normal text</th>
                    <th scope="col" className="p-mds-2">Large text</th>
                  </tr>
                </thead>
                <tbody>
                  {textThresholds.map(({ level, normal, large }) => (
                    <tr key={level} className="border-b border-mds-border last:border-0">
                      <th scope="row" className="p-mds-2">{level}</th>
                      {[normal, large].map((minimum) => (
                        <td key={minimum} className="p-mds-2">
                          <Badge tone={ratio >= minimum ? "success" : "destructive"}>{ratio >= minimum ? "Pass" : "Fail"}</Badge>
                          <span className="block whitespace-nowrap text-mds-caption text-mds-muted-foreground">? {minimum}:1</span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-mds-caption text-mds-muted-foreground">
              Large text is at least 24 CSS px, or at least 14 pt (about 18.7 CSS px) when bold. Pass and fail use the unrounded ratio.
            </p>
          </div>
        ) : (
          <p className="rounded-mds-md bg-mds-background p-mds-4 text-mds-body-sm text-mds-muted-foreground">
            Enter two valid HEX colors to see the text preview and contrast results.
          </p>
        )}
      </ToolResult>
    </ToolWorkspace>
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
  return (
    <FormField id={"contrast-" + name} label={label + " HEX"} describedBy="contrast-hex-help"
      error={hex ? undefined : "Enter a 3- or 6-digit HEX color, such as #123 or #112233."}
      renderControl={(attributes) => (
        <div className="flex min-w-0 gap-mds-2">
          <Input type="color" value={hex ?? initialValue} aria-label={"Choose " + name + " color"}
            onChange={(event) => onChange(event.currentTarget.value)} className="w-12! shrink-0 cursor-pointer p-mds-1!" />
          <Input {...attributes} value={value} onChange={(event) => onChange(event.currentTarget.value)}
            autoComplete="off" autoCapitalize="none" spellCheck={false} className="flex-1 font-mds-mono" />
        </div>
      )} />
  )
}
