import type { ComponentProps } from "react"

export function Card({ className = "", ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={`min-w-0 rounded-mds-lg border border-mds-border bg-mds-surface p-mds-4 text-mds-foreground shadow-mds-card sm:p-mds-6 ${className}`}
    />
  )
}

const badgeTones = {
  neutral: "bg-mds-muted text-mds-muted-foreground",
  success: "bg-mds-success-subtle text-mds-success-text",
  warning: "bg-mds-warning-subtle text-mds-warning-text",
  destructive: "bg-mds-destructive-subtle text-mds-destructive-text",
  information: "bg-mds-information-subtle text-mds-information-text",
}

type BadgeProps = ComponentProps<"span"> & { tone?: keyof typeof badgeTones }

export function Badge({ tone = "neutral", className = "", ...props }: BadgeProps) {
  return (
    <span
      {...props}
      className={`inline-flex max-w-full rounded-mds-full px-mds-2 py-mds-1 text-mds-caption ${badgeTones[tone]} ${className}`}
    />
  )
}

type SeparatorProps = ComponentProps<"hr"> & {
  decorative?: boolean
  orientation?: "horizontal" | "vertical"
}

export function Separator({
  decorative = false,
  orientation = "horizontal",
  className = "",
  ...props
}: SeparatorProps) {
  const vertical = orientation === "vertical"

  return (
    <hr
      {...props}
      aria-hidden={decorative || undefined}
      aria-orientation={vertical && !decorative ? "vertical" : undefined}
      className={`shrink-0 border-mds-border ${vertical ? "self-stretch border-s border-t-0" : "w-full"} ${className}`}
    />
  )
}
