import type { ComponentProps } from "react"
import { FormField, Input } from "@/components/ui/field"

type ToolNumberFieldProps = Omit<ComponentProps<typeof Input>, "id" | "type" | "value" | "onChange"> & {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  suffix?: string
}

export function ToolNumberField({
  id,
  label,
  suffix,
  value,
  onChange,
  "aria-describedby": describedBy,
  ...props
}: ToolNumberFieldProps) {
  return (
    <FormField
      id={id}
      label={label}
      describedBy={describedBy}
      renderControl={(attributes) => (
        <div className="flex min-w-0 items-center gap-mds-2">
          <Input
            inputMode="decimal"
            step="any"
            {...props}
            {...attributes}
            aria-invalid={attributes["aria-invalid"] ?? props["aria-invalid"]}
            type="number"
            value={value}
            onChange={(event) => onChange(event.currentTarget.value)}
          />
          {suffix ? <span aria-hidden="true" className="shrink-0 text-mds-label">{suffix}</span> : null}
        </div>
      )}
    />
  )
}
