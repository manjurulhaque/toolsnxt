import type { ReactNode } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { EmptyState, ErrorState } from "@/components/tools/states"
import { ToolActions, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Badge } from "@/components/ui/surface"

type LookupResult =
  | { state: "ready"; summary: string; details: ReactNode; preview?: ReactNode }
  | { state: "empty"; summary: string; message: string; preview?: ReactNode }
  | { state: "loading"; summary: string }
  | { state: "error"; summary: string; message: string; errorId?: string }

export function LookupWorkspace({ header, query, queryActions, result, resultAction, feedback }: {
  header?: ReactNode
  query: ReactNode
  queryActions?: ReactNode
  result: LookupResult
  resultAction?: ReactNode
  feedback?: string
}) {
  return (
    <ToolWorkspace
      header={header}
      settings={(
        <ToolSettings title="Search">
          {query}
          {queryActions ? <ToolActions>{queryActions}</ToolActions> : null}
        </ToolSettings>
      )}
    >
      <ToolResult
        title="Results"
        busy={result.state === "loading"}
        status={(
          <div role="status" className="space-y-mds-2">
            <Badge tone={result.state === "error" ? "destructive" : "neutral"}>{result.summary}</Badge>
            {feedback ? <p className="text-mds-body-sm text-mds-muted-foreground">{feedback}</p> : null}
          </div>
        )}
        actions={resultAction}
      >
        <Stack>
          {"preview" in result ? result.preview : null}
          {result.state === "ready" ? result.details : null}
          {result.state === "empty" ? <EmptyState title={result.message} /> : null}
          {result.state === "error" ? <div id={result.errorId} className="wrap-anywhere"><ErrorState title={result.message} /></div> : null}
        </Stack>
      </ToolResult>
    </ToolWorkspace>
  )
}
