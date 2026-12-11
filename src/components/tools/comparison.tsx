import type { ReactNode } from "react"
import { Grid, Stack } from "@/components/layout/layout-primitives"
import { EmptyState } from "@/components/tools/states"
import { ToolResult, ToolSettings } from "@/components/tools/workspace"
import { Badge } from "@/components/ui/surface"

export function ComparisonWorkspace({ header, original, changed, summary, controls, result, message }: {
  header: ReactNode
  original: ReactNode
  changed: ReactNode
  summary: string
  controls: ReactNode
  result: ReactNode
  message: string
}) {
  return (
    <Stack gap={6}>
      {header}
      <Grid gap={4} desktopColumns={2}>
        <ToolSettings title="Original">{original}</ToolSettings>
        <ToolSettings title="Changed">{changed}</ToolSettings>
      </Grid>
      <ToolResult title="Diff Output" actions={<Badge>{summary}</Badge>}>
        <Stack>
          {controls}
          {result}
          <p role="status" className="wrap-anywhere rounded-mds-md bg-mds-secondary p-mds-3 text-mds-body-sm text-mds-secondary-foreground">{message}</p>
        </Stack>
      </ToolResult>
    </Stack>
  )
}

const statuses = {
  same: { label: "Unchanged", color: "bg-mds-surface text-mds-foreground" },
  added: { label: "Added", color: "bg-mds-success-subtle text-mds-success-text" },
  removed: { label: "Removed", color: "bg-mds-destructive-subtle text-mds-destructive-text" },
  changed: { label: "Changed", color: "bg-mds-warning-subtle text-mds-warning-text" },
}

export type ComparisonRow = { index: number; type: keyof typeof statuses; left: string; right: string }

export function ComparisonTable({ rows, emptyMessage }: { rows: readonly ComparisonRow[]; emptyMessage: string }) {
  if (!rows.length) return <EmptyState title={emptyMessage} />
  return (
    <div role="region" aria-label="Diff rows" tabIndex={0} className="max-h-[34rem] min-w-0 overflow-auto rounded-mds-md border border-mds-border">
      <table className="w-full table-fixed text-start text-mds-body-sm">
        <caption className="sr-only">Line-by-line comparison</caption>
        <colgroup>
          <col className="w-1/4 sm:w-24" />
          <col />
          <col />
        </colgroup>
        <thead className="bg-mds-secondary text-mds-caption text-mds-secondary-foreground sm:text-mds-body-sm">
          <tr>
            <th scope="col" className="wrap-anywhere p-mds-2 text-start">Line</th>
            <th scope="col" className="wrap-anywhere p-mds-2 text-start">Original</th>
            <th scope="col" className="wrap-anywhere p-mds-2 text-start">Changed</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ index, type, left, right }) => {
            const status = statuses[type]
            return (
              <tr key={index} className={`border-t border-mds-border align-top ${status.color}`}>
                <th scope="row" className="wrap-anywhere p-mds-2 text-start">
                  <span className="block tabular-nums">{index + 1}</span>
                  <span className="block text-mds-caption font-medium">{status.label}</span>
                </th>
                <td className="wrap-anywhere border-s border-mds-border p-mds-2 font-mds-mono whitespace-pre-wrap">{left}</td>
                <td className="wrap-anywhere border-s border-mds-border p-mds-2 font-mds-mono whitespace-pre-wrap">{right}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
