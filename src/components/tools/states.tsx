import { useId, type ReactNode } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { Alert, Progress } from "@/components/ui/feedback"

export function LoadingState({ label, children }: { label: string; children?: ReactNode }) {
  return (
    <Stack gap={2}>
      <p role="status" className="text-mds-body-sm text-mds-muted-foreground">{label}</p>
      {children}
    </Stack>
  )
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="space-y-mds-2 rounded-mds-md border border-dashed border-mds-input bg-mds-background p-mds-4">
      <p className="text-mds-label">{title}</p>
      {description ? <p className="text-mds-body-sm text-mds-muted-foreground">{description}</p> : null}
      {action}
    </div>
  )
}

export function ErrorState({ title, description, action, announce = "assertive" }: {
  title: string
  description?: string
  action?: ReactNode
  announce?: "assertive" | "polite" | "off"
}) {
  return (
    <Stack gap={2}>
      <Alert tone="error" announce={announce === "off" ? undefined : announce}>
        <p className="font-semibold">{title}</p>
        {description ? <p>{description}</p> : null}
      </Alert>
      {action}
    </Stack>
  )
}

type ProgressValue = { value: number; max: number } | { value?: undefined; max?: undefined }

export function ProcessingIndicator({ label, value, max, action }: ProgressValue & { label: string; action?: ReactNode }) {
  const labelId = useId()
  return (
    <Stack gap={2}>
      <p id={labelId} role="status" className="text-mds-label">{label}</p>
      <Progress aria-labelledby={labelId} value={value} max={max} />
      {action}
    </Stack>
  )
}
