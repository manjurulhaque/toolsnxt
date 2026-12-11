import type { ReactNode } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { EmptyState } from "@/components/tools/states"
import { ToolResult, ToolWorkspace } from "@/components/tools/workspace"
import { Badge } from "@/components/ui/surface"

export function GeneratorWorkspace({
  header,
  settings,
  preview,
  actions,
  message,
  details,
}: {
  header: ReactNode
  settings: ReactNode
  preview: { title: string; badge: string; content: ReactNode; emptyTitle: string }
  actions: ReactNode
  message?: string
  details?: ReactNode
}) {
  return (
    <ToolWorkspace header={header} settings={settings}>
      <Stack>
        <ToolResult title={preview.title} actions={<Badge>{preview.badge}</Badge>}>
          <Stack>
            <div className="grid min-h-64 min-w-0 place-items-center rounded-mds-md border border-mds-border bg-mds-background p-mds-3 sm:p-mds-4">
              {preview.content ?? <EmptyState title={preview.emptyTitle} />}
            </div>
            {actions}
            {message ? <p role="status" className="wrap-anywhere text-mds-body-sm text-mds-muted-foreground">{message}</p> : null}
          </Stack>
        </ToolResult>
        {details}
      </Stack>
    </ToolWorkspace>
  )
}
