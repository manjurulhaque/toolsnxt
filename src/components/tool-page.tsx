import type { ReactNode } from "react"
import { Card } from "@/components/ui/surface"

export function ToolPanel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <Card className={`wrap-anywhere ${className}`}>{children}</Card>
}

type PanelHeaderProps = {
  eyebrow: string
  title: string
  badge?: ReactNode
  badgeClassName?: string
  className?: string
  titleClassName?: string
}

export function PanelHeader({
  eyebrow,
  title,
  badge,
  badgeClassName = "",
  className = "",
  titleClassName = "",
}: PanelHeaderProps) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-mds-3 ${className}`}>
      <div className="min-w-0">
        <p className="text-mds-label font-semibold text-mds-primary">
          {eyebrow}
        </p>
        <h2 className={`mt-mds-2 text-mds-h3 ${titleClassName}`}>{title}</h2>
      </div>
      {badge ? <StatusPill className={badgeClassName}>{badge}</StatusPill> : null}
    </div>
  )
}

export function StatusPill({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={`rounded-mds-full bg-mds-muted px-mds-4 py-mds-2 text-mds-caption font-semibold text-mds-muted-foreground ${className}`}
    >
      {children}
    </p>
  )
}

export function InfoBox({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-mds-xl border border-mds-border bg-mds-secondary px-mds-4 py-mds-3 text-mds-body-sm text-mds-muted-foreground ${className}`}
    >
      {children}
    </div>
  )
}

export { EducationalDisclaimerCard } from "@/components/educational-disclaimer"
export { CategoryIcon } from "@/components/icons"
