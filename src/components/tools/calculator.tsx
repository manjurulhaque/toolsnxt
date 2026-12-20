import type { ReactNode } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { ToolDetails, ToolResult, ToolWorkspace, type ToolDetail } from "@/components/tools/workspace"

export function CalculatorWorkspace({ settings, title, result, additionalDetails, examples, children }: {
  settings: ReactNode
  title: string
  result: {
    label: string
    value: string
    summary: string
    details?: readonly ToolDetail[]
    actions?: ReactNode
  }
  additionalDetails?: { title: string; details: readonly ToolDetail[] }
  examples?: ReactNode
  children?: ReactNode
}) {
  return (
    <ToolWorkspace settings={settings}>
      <Stack>
        <ToolResult title={title} actions={result.actions}>
          <Stack>
            <div className="space-y-mds-2 rounded-mds-md bg-mds-secondary p-mds-4 text-mds-secondary-foreground">
              <p className="text-mds-label">{result.label}</p>
              <output className="block">
                <span className="block wrap-anywhere text-mds-h1 tabular-nums">{result.value}</span>
                <span className="mt-mds-2 block wrap-anywhere text-mds-body-sm">{result.summary}</span>
              </output>
            </div>
            {result.details?.length ? <ToolDetails details={result.details} /> : null}
            {additionalDetails ? (
              <Stack gap={2}>
                <h3 className="text-mds-h4">{additionalDetails.title}</h3>
                <ToolDetails details={additionalDetails.details} />
              </Stack>
            ) : null}
          </Stack>
        </ToolResult>
        {examples}
        {children}
      </Stack>
    </ToolWorkspace>
  )
}
