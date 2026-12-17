import type { ReactNode } from "react"

export function ToolPanel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`min-w-0 rounded-[1.75rem] border border-[var(--ink-900)]/10 bg-white p-6 shadow-[0_18px_50px_rgba(33,37,41,0.08)] ${className}`}
    >
      {children}
    </div>
  )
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
    <div className={`flex flex-wrap items-end justify-between gap-3 ${className}`}>
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent-rust)]">
          {eyebrow}
        </p>
        <h2 className={`mt-2 text-2xl font-semibold ${titleClassName}`}>{title}</h2>
      </div>
      {badge ? <StatusPill className={badgeClassName}>{badge}</StatusPill> : null}
    </div>
  )
}

export function StatusPill({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={`rounded-full bg-[var(--page-cream)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink-700)] ${className}`}
    >
      {children}
    </p>
  )
}

export function InfoBox({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)] px-4 py-3 text-sm leading-6 text-[var(--ink-700)] ${className}`}
    >
      {children}
    </div>
  )
}

export { EducationalDisclaimerCard } from "@/components/educational-disclaimer"
export { CategoryIcon } from "@/components/icons"
