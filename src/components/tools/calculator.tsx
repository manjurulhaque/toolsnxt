import type { ReactNode } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { ToolResult, ToolWorkspace } from "@/components/tools/workspace"

type CalculatorDetail = { label: string; value: string }

export function CalculatorWorkspace({ settings, title, result, additionalDetails, examples }: {
  settings: ReactNode
  title: string
  result: {
    label: string
    value: string
    summary: string
    details?: readonly CalculatorDetail[]
  }
  additionalDetails?: { title: string; details: readonly CalculatorDetail[] }
  examples?: ReactNode
}) {
  return (
    <ToolWorkspace settings={settings}>
      <Stack>
        <ToolResult title={title}>
          <Stack>
            <div className="space-y-mds-2 rounded-mds-md bg-mds-secondary p-mds-4 text-mds-secondary-foreground">
              <p className="text-mds-label">{result.label}</p>
              <output className="block">
                <span className="block wrap-anywhere text-mds-h1 tabular-nums">{result.value}</span>
                <span className="mt-mds-2 block wrap-anywhere text-mds-body-sm">{result.summary}</span>
              </output>
            </div>
            {result.details?.length ? <CalculatorDetails details={result.details} /> : null}
            {additionalDetails ? (
              <Stack gap={2}>
                <h3 className="text-mds-h4">{additionalDetails.title}</h3>
                <CalculatorDetails details={additionalDetails.details} />
              </Stack>
            ) : null}
          </Stack>
        </ToolResult>
        {examples}
      </Stack>
    </ToolWorkspace>
  )
}

function CalculatorDetails({ details }: { details: readonly CalculatorDetail[] }) {
  return (
    <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-mds-2">
      {details.map(({ label, value }) => (
        <div key={label} className="min-w-0 space-y-mds-1 rounded-mds-md border border-mds-border p-mds-3">
          <dt className="text-mds-caption text-mds-muted-foreground">{label}</dt>
          <dd className="wrap-anywhere text-mds-label tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
