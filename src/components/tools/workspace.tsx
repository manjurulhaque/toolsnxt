import { useId, type ComponentProps, type ReactNode } from "react"
import { Grid, Inline, Stack } from "@/components/layout/layout-primitives"
import { Accordion } from "@/components/ui/accordion"
import { Card } from "@/components/ui/surface"

export function ToolHeader({
  title,
  description,
  eyebrow,
  actions,
}: {
  title: string
  description?: string
  eyebrow?: ReactNode
  actions?: ReactNode
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-mds-4">
      <div className="min-w-0 space-y-mds-2">
        {eyebrow ? <p className="text-mds-label text-mds-muted-foreground">{eyebrow}</p> : null}
        <h1 className="wrap-anywhere text-mds-h2 md:text-mds-h1">{title}</h1>
        {description ? <p className="text-mds-body text-mds-muted-foreground">{description}</p> : null}
      </div>
      {actions}
    </header>
  )
}

export function ToolWorkspace({
  header,
  settings,
  children,
  className,
}: {
  header?: ReactNode
  settings?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <Stack gap={6} className={className}>
      {header}
      <Grid gap={4} desktopColumns={settings ? 2 : 1} className="items-start">
        {settings}
        <div className="min-w-0">{children}</div>
      </Grid>
    </Stack>
  )
}

type ToolPanelProps = {
  title: string
  description?: string
  children: ReactNode
}

export function ToolSettings({ title, description, children }: ToolPanelProps) {
  const headingId = useId()
  return (
    <section aria-labelledby={headingId}>
      <Card>
        <Stack>
          <div className="space-y-mds-1">
            <h2 id={headingId} className="text-mds-h3">{title}</h2>
            {description ? <p className="text-mds-body-sm text-mds-muted-foreground">{description}</p> : null}
          </div>
          {children}
        </Stack>
      </Card>
    </section>
  )
}

export function ToolActions({ className, ...props }: ComponentProps<typeof Inline>) {
  return <Inline {...props} className={`items-center ${className ?? ""}`} />
}

export function ToolResult({ title, description, actions, status, busy, children }: ToolPanelProps & {
  actions?: ReactNode
  status?: ReactNode
  busy?: boolean
}) {
  const headingId = useId()
  return (
    <section aria-labelledby={headingId}>
      <Card>
        <Stack>
          <div className="flex flex-wrap items-start justify-between gap-mds-3">
            <div className="min-w-0 space-y-mds-1">
              <h2 id={headingId} className="text-mds-h3">{title}</h2>
              {description ? <p className="text-mds-body-sm text-mds-muted-foreground">{description}</p> : null}
            </div>
            {actions}
          </div>
          {status}
          <div className="min-w-0" aria-busy={busy}>{children}</div>
        </Stack>
      </Card>
    </section>
  )
}

export function AdvancedSettings({ title = "Advanced settings", ...props }: Omit<ComponentProps<typeof Accordion>, "summary" | "title"> & {
  title?: string
}) {
  return <Accordion {...props} summary={title} />
}
