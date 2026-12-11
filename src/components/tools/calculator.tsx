import type { ComponentProps, ReactNode } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { ToolResult, ToolWorkspace } from "@/components/tools/workspace"
import { FormField, Input } from "@/components/ui/field"

type CalculatorNumberFieldProps = Omit<ComponentProps<typeof Input>, "id" | "type" | "value" | "onChange"> & {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  suffix?: string
}

export function CalculatorNumberField({
  id,
  label,
  suffix,
  value,
  onChange,
  "aria-describedby": describedBy,
  ...props
}: CalculatorNumberFieldProps) {
  return (
    <FormField
      id={id}
      label={label}
      describedBy={describedBy}
      renderControl={(attributes) => (
        <div className="flex min-w-0 items-center gap-mds-2">
          <Input
            inputMode="decimal"
            step="any"
            {...props}
            {...attributes}
            aria-invalid={attributes["aria-invalid"] ?? props["aria-invalid"]}
            type="number"
            value={value}
            onChange={(event) => onChange(event.currentTarget.value)}
          />
          {suffix ? <span aria-hidden="true" className="shrink-0 text-mds-label">{suffix}</span> : null}
        </div>
      )}
    />
  )
}

export function CalculatorWorkspace({ header, settings, title, result, examples }: {
  header: ReactNode
  settings: ReactNode
  title: string
  result: {
    label: string
    value: string
    summary: string
    details?: readonly { label: string; value: string }[]
  }
  examples?: ReactNode
}) {
  return (
    <ToolWorkspace header={header} settings={settings}>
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
            {result.details?.length ? (
              <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-mds-2">
                {result.details.map(({ label, value }) => (
                  <div key={label} className="min-w-0 space-y-mds-1 rounded-mds-md border border-mds-border p-mds-3">
                    <dt className="text-mds-caption text-mds-muted-foreground">{label}</dt>
                    <dd className="wrap-anywhere text-mds-label tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </Stack>
        </ToolResult>
        {examples}
      </Stack>
    </ToolWorkspace>
  )
}
