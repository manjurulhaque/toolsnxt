import type { ReactNode } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { EmptyState } from "@/components/tools/states"
import { ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Badge } from "@/components/ui/surface"

export function ImageEditorWorkspace({ header, settings, originals, output }: {
  header?: ReactNode
  settings: ReactNode
  originals: ReactNode
  output: ReactNode
}) {
  return (
    <ToolWorkspace header={header} settings={<ToolSettings title="Image settings">{settings}</ToolSettings>}>
      <Stack gap={6}>
        {originals}
        {output}
      </Stack>
    </ToolWorkspace>
  )
}

export function ImageEditorGallery({ title, summary, emptyMessage, children }: {
  title: string
  summary: string
  emptyMessage: string
  children?: ReactNode
}) {
  return (
    <ToolResult title={title} actions={<Badge>{summary}</Badge>}>
      {children ?? <EmptyState title={emptyMessage} />}
    </ToolResult>
  )
}
