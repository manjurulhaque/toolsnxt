import type { ComponentProps, ReactNode } from "react"

const variants = {
  primary: "border-transparent bg-mds-primary text-mds-primary-foreground enabled:hover:bg-mds-primary-hover enabled:active:bg-mds-primary-active",
  secondary: "border-mds-input bg-mds-secondary text-mds-secondary-foreground enabled:hover:bg-mds-secondary-hover enabled:active:bg-mds-secondary-active",
  accent: "border-transparent bg-mds-accent text-mds-accent-foreground enabled:hover:bg-mds-accent-hover enabled:active:bg-mds-accent-active",
  destructive: "border-transparent bg-mds-destructive text-mds-destructive-foreground enabled:hover:bg-mds-destructive-hover enabled:active:bg-mds-destructive-active",
}

const sizes = {
  small: "min-h-[var(--mds-button-height-sm)] px-mds-3",
  medium: "min-h-[var(--mds-button-height-md)] px-mds-4",
  large: "min-h-[var(--mds-button-height-lg)] px-mds-5",
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof variants
  size?: keyof typeof sizes
  icon?: ReactNode
  loading?: boolean
}

export function Button({
  type = "button",
  variant = "primary",
  size = "medium",
  icon,
  loading = false,
  disabled,
  className = "",
  children,
  "aria-busy": busy,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || busy}
      className={`inline-flex min-w-0 items-center justify-center gap-mds-2 rounded-mds-md border py-mds-1 text-center text-mds-label break-words transition-colors disabled:cursor-not-allowed disabled:border-mds-border disabled:bg-mds-disabled disabled:text-mds-disabled-foreground ${sizes[size]} ${variants[variant]} ${className}`}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="size-4 shrink-0 rounded-full border-2 border-current border-e-transparent motion-safe:animate-spin"
        />
      ) : icon ? (
        <span aria-hidden="true" className="shrink-0 [&>svg]:size-[var(--mds-icon-button)]">
          {icon}
        </span>
      ) : null}
      {children ? <span className="min-w-0">{children}</span> : null}
    </button>
  )
}

type IconButtonProps = Omit<ButtonProps, "children" | "icon" | "size"> & {
  "aria-label": string
  icon: ReactNode
}

export function IconButton({ className = "", ...props }: IconButtonProps) {
  return (
    <Button
      variant="secondary"
      {...props}
      className={`w-[var(--mds-target-size)] shrink-0 px-0! ${className}`}
    />
  )
}
