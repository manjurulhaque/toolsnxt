import type { ReactNode } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { ToolSettings } from "@/components/tools/workspace"

type WorkflowStep = {
  id: string
  title: string
  content: ReactNode
}

export function MultiStepWorkspace({ header, steps }: {
  header?: ReactNode
  steps: readonly WorkflowStep[]
}) {
  return (
    <Stack gap={6}>
      {header}
      <ol role="list" className="grid min-w-0 gap-mds-4">
        {steps.map(({ id, title, content }, index) => (
          <li key={id} className="min-w-0">
            <ToolSettings title={`${index + 1}. ${title}`}>{content}</ToolSettings>
          </li>
        ))}
      </ol>
    </Stack>
  )
}
