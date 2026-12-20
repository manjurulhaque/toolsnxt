import type { ComponentProps } from "react"
import { AlertTriangleIcon, CheckIcon, InfoIcon } from "@/components/icons"

const alertTones = {
  info: { icon: InfoIcon, classes: "border-mds-information-border bg-mds-information-subtle text-mds-information-text" },
  success: { icon: CheckIcon, classes: "border-mds-success-border bg-mds-success-subtle text-mds-success-text" },
  warning: { icon: AlertTriangleIcon, classes: "border-mds-warning-border bg-mds-warning-subtle text-mds-warning-text" },
  error: { icon: AlertTriangleIcon, classes: "border-mds-destructive-border bg-mds-destructive-subtle text-mds-destructive-text" },
}

type AlertProps = Omit<ComponentProps<"div">, "role" | "aria-live"> & {
  tone?: keyof typeof alertTones
  announce?: "polite" | "assertive"
}

export function Alert({ tone = "info", announce, className = "", children, ...props }: AlertProps) {
  const { icon: Icon, classes } = alertTones[tone]
  const role = announce === "assertive" ? "alert" : announce === "polite" ? "status" : undefined

  return (
    <div
      {...props}
      role={role}
      className={`flex min-w-0 items-start gap-mds-2 rounded-mds-md border p-mds-3 text-mds-body-sm ${classes} ${className}`}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 flex-1 wrap-anywhere">{children}</div>
    </div>
  )
}

type ProgressProps = Omit<ComponentProps<"progress">, "children" | "role"> & (
  { "aria-label": string } | { "aria-labelledby": string }
)

export function Progress({ className = "", ...props }: ProgressProps) {
  return <progress {...props} className={`mds-progress ${className}`} />
}

export function Skeleton({ className = "", ...props }: Omit<ComponentProps<"div">, "children" | "role">) {
  return <div {...props} aria-hidden="true" className={`rounded-mds-sm bg-mds-border ${className}`} />
}
