import { useId, type ReactNode } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { EmptyState } from "@/components/tools/states"
import { ToolDetails, ToolResult, ToolWorkspace, type ToolDetail } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { FormField, Select } from "@/components/ui/field"
import { Badge } from "@/components/ui/surface"

type UnitOption = { key: string; label: string; symbol: string }

export function ConverterUnitFields({
  from,
  to,
  fromId,
  toId,
  options,
  onFromChange,
  onToChange,
  onSwap,
}: {
  from: string
  to: string
  fromId?: string
  toId?: string
  options: readonly UnitOption[]
  onFromChange: (value: string) => void
  onToChange: (value: string) => void
  onSwap: () => void
}) {
  const id = useId()
  return (
    <div className="grid min-w-0 gap-mds-2 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-end">
      <UnitSelect id={fromId ?? `${id}-from`} label="From" options={options} value={from} onChange={onFromChange} />
      <Button variant="secondary" className="justify-self-start" onClick={onSwap}>Swap</Button>
      <UnitSelect id={toId ?? `${id}-to`} label="To" options={options} value={to} onChange={onToChange} />
    </div>
  )
}

function UnitSelect({ id, label, options, value, onChange }: {
  id: string
  label: string
  options: readonly UnitOption[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <FormField id={id} label={label} renderControl={(attributes) => (
      <Select {...attributes} value={value} onChange={(event) => onChange(event.currentTarget.value)}>
        {options.map(({ key, label, symbol }) => (
          <option key={key} value={key}>{label} ({symbol})</option>
        ))}
      </Select>
    )} />
  )
}

export function ConverterWorkspace({
  header,
  settings,
  result,
  details,
  comparison,
}: {
  header?: ReactNode
  settings: ReactNode
  result: { title: string; badge: string; label: string; value: string; description: string }
  details?: readonly ToolDetail[]
  comparison: {
    title: string
    rows: readonly { id: string; label: string; value: string }[]
    selectedId: string
    selectionLabel?: string
    emptyMessage?: string
  }
}) {
  return (
    <ToolWorkspace header={header} settings={settings}>
      <ToolResult title={result.title} actions={<Badge>{result.badge}</Badge>}>
        <Stack>
          <div className="space-y-mds-2 rounded-mds-md bg-mds-secondary p-mds-4 text-mds-secondary-foreground">
            <p className="wrap-anywhere text-mds-label">{result.label}</p>
            <output className="block">
              <span className="block wrap-anywhere text-mds-h1 tabular-nums">{result.value}</span>
              <span className="mt-mds-1 block wrap-anywhere text-mds-body-sm">{result.description}</span>
            </output>
          </div>
          {details?.length ? <ToolDetails details={details} /> : null}
          <Stack gap={2}>
            <h3 className="text-mds-h4">{comparison.title}</h3>
            {comparison.rows.length ? (
              <dl className="grid gap-mds-2">
                {comparison.rows.map(({ id, label, value }) => (
                  <div
                    key={id}
                    className={`flex min-w-0 flex-wrap justify-between gap-x-mds-3 gap-y-mds-1 rounded-mds-md border border-mds-border p-mds-3 text-mds-body-sm ${id === comparison.selectedId ? "bg-mds-selected text-mds-selected-foreground" : ""}`}
                  >
                    <dt className="min-w-0 wrap-anywhere">
                      {label}
                      {id === comparison.selectedId ? (
                        <span className="sr-only"> ({comparison.selectionLabel ?? "selected target unit"})</span>
                      ) : null}
                    </dt>
                    <dd className="min-w-0 wrap-anywhere font-semibold tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : comparison.emptyMessage ? <EmptyState title={comparison.emptyMessage} /> : null}
          </Stack>
        </Stack>
      </ToolResult>
    </ToolWorkspace>
  )
}
