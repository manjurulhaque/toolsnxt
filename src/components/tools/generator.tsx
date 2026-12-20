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
  header?: ReactNode
  settings: ReactNode
  preview: { title: string; badge?: string; content: ReactNode; emptyTitle?: string; framed?: boolean }
  actions: ReactNode
  message?: string
  details?: ReactNode
}) {
  const previewContent = preview.content ?? (preview.emptyTitle ? <EmptyState title={preview.emptyTitle} /> : null)
  return (
    <ToolWorkspace header={header} settings={settings}>
      <Stack>
        <ToolResult title={preview.title} actions={preview.badge ? <Badge>{preview.badge}</Badge> : undefined}>
          <Stack>
            {preview.framed === false ? previewContent : (
              <div className="grid min-h-64 min-w-0 place-items-center rounded-mds-md border border-mds-border bg-mds-background p-mds-3 sm:p-mds-4">
                {previewContent}
              </div>
            )}
            {actions}
            {message ? <p role="status" className="wrap-anywhere text-mds-body-sm text-mds-muted-foreground">{message}</p> : null}
          </Stack>
        </ToolResult>
        {details}
      </Stack>
    </ToolWorkspace>
  )
}
