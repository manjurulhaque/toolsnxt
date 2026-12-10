import type { ComponentProps, ReactNode } from "react"

const fieldClasses =
  "w-full min-w-0 rounded-mds-md border border-mds-input bg-mds-surface px-mds-3 py-mds-2 text-mds-body-sm text-mds-foreground transition-colors placeholder:text-mds-muted-foreground enabled:hover:border-mds-input-hover disabled:cursor-not-allowed disabled:bg-mds-disabled disabled:text-mds-disabled-foreground aria-invalid:border-mds-destructive-border aria-invalid:enabled:hover:border-mds-destructive-border"

export function Input({ className = "", type = "text", ...props }: ComponentProps<"input">) {
  return (
    <input
      {...props}
      type={type}
      className={`min-h-[var(--mds-target-size)] enabled:read-only:bg-mds-muted ${fieldClasses} ${className}`}
    />
  )
}

export function Textarea({ className = "", ...props }: ComponentProps<"textarea">) {
  return <textarea {...props} className={`resize-y enabled:read-only:bg-mds-muted ${fieldClasses} ${className}`} />
}

export function Select({ className = "", ...props }: ComponentProps<"select">) {
  return <select {...props} className={`min-h-[var(--mds-target-size)] ${fieldClasses} ${className}`} />
}

export function FormLabel({ className = "", ...props }: ComponentProps<"label">) {
  return <label {...props} className={`text-mds-label ${className}`} />
}

type FieldAttributes = {
  id: string
  "aria-describedby"?: string
  "aria-invalid"?: true
}

type FormFieldProps = {
  id: string
  label: ReactNode
  description?: string
  error?: string
  describedBy?: string
  renderControl: (attributes: FieldAttributes) => ReactNode
}

export function FormField({ id, label, description, error, describedBy, renderControl }: FormFieldProps) {
  const descriptionId = description ? `${id}-description` : undefined
  const errorId = error ? `${id}-error` : undefined
  const descriptionIds = [describedBy, descriptionId, errorId].filter(Boolean).join(" ")

  return (
    <div className="grid min-w-0 gap-mds-2">
      <FormLabel htmlFor={id}>{label}</FormLabel>
      {descriptionId ? (
        <p id={descriptionId} className="text-mds-body-sm text-mds-muted-foreground">{description}</p>
      ) : null}
      {renderControl({
        id,
        "aria-describedby": descriptionIds || undefined,
        "aria-invalid": error ? true : undefined,
      })}
      {errorId ? <p id={errorId} className="text-mds-body-sm text-mds-destructive-text">{error}</p> : null}
    </div>
  )
}
