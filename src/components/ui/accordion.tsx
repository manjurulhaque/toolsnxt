import type { ComponentProps, ReactNode } from "react"

type AccordionProps = ComponentProps<"details"> & { summary: ReactNode }

export function Accordion({ summary, children, className = "", ...props }: AccordionProps) {
  return (
    <details {...props} className={`rounded-mds-lg border border-mds-border bg-mds-surface ${className}`}>
      <summary className="min-h-[var(--mds-target-size)] cursor-pointer rounded-mds-lg px-mds-4 py-mds-3 text-mds-label">
        {summary}
      </summary>
      <div className="px-mds-4 pb-mds-4 text-mds-body-sm text-mds-muted-foreground">{children}</div>
    </details>
  )
}
