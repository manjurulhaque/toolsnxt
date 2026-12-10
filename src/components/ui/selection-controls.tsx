import type { ComponentProps, ReactNode } from "react"

const choiceLabel = "inline-flex min-h-[var(--mds-target-size)] min-w-0 cursor-pointer items-center gap-mds-2 text-mds-label has-disabled:cursor-not-allowed has-disabled:text-mds-disabled-foreground"
const choiceInput = "size-5 shrink-0 accent-mds-primary disabled:cursor-not-allowed"

type ToggleProps = Omit<ComponentProps<"input">, "children" | "type"> & { label: ReactNode }

export function Checkbox({ label, className = "", ...props }: ToggleProps) {
  return (
    <label className={`${choiceLabel} ${className}`}>
      <input {...props} type="checkbox" className={choiceInput} />
      <span>{label}</span>
    </label>
  )
}

export function Switch({ label, className = "", ...props }: ToggleProps) {
  return (
    <label className={`${choiceLabel} ${className}`}>
      <input {...props} type="checkbox" role="switch" className="peer sr-only" />
      <span
        aria-hidden="true"
        className="relative h-6 w-10 shrink-0 rounded-mds-full border border-mds-input bg-mds-secondary after:absolute after:start-0.5 after:top-0.5 after:size-4 after:rounded-mds-full after:bg-mds-muted-foreground after:transition-transform peer-checked:border-mds-primary peer-checked:bg-mds-primary peer-checked:after:translate-x-4 peer-checked:after:bg-mds-primary-foreground rtl:peer-checked:after:-translate-x-4 peer-disabled:opacity-60 forced-colors:forced-color-adjust-none forced-colors:border-[ButtonText] forced-colors:bg-[Canvas] forced-colors:after:bg-[ButtonText] forced-colors:peer-checked:border-[Highlight] forced-colors:peer-checked:bg-[Highlight] forced-colors:peer-checked:after:bg-[HighlightText]"
      />
      <span>{label}</span>
    </label>
  )
}

type RadioGroupProps<Value extends string> = Omit<ComponentProps<"fieldset">, "children" | "name" | "onChange"> & {
  name: string
  legend: ReactNode
  options: ReadonlyArray<{ value: Value; label: ReactNode; disabled?: boolean }>
  value?: Value
  defaultValue?: Value
  onValueChange?: (value: Value) => void
}

export function RadioGroup<Value extends string>({
  name, legend, options, value, defaultValue, onValueChange, className = "", ...props
}: RadioGroupProps<Value>) {
  return (
    <fieldset {...props} className={`min-w-0 ${className}`}>
      <legend className="text-mds-label">{legend}</legend>
      <div className="flex flex-wrap gap-x-mds-4">
        {options.map((option) => (
          <label key={option.value} className={choiceLabel}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === undefined ? undefined : value === option.value}
              defaultChecked={value === undefined ? defaultValue === option.value : undefined}
              disabled={option.disabled}
              onChange={onValueChange ? () => onValueChange(option.value) : undefined}
              className={choiceInput}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function Slider({ className = "", ...props }: Omit<ComponentProps<"input">, "children" | "type">) {
  return (
    <input
      {...props}
      type="range"
      className={`block min-h-[var(--mds-target-size)] w-full min-w-0 cursor-pointer accent-mds-primary disabled:cursor-not-allowed disabled:accent-mds-disabled-foreground ${className}`}
    />
  )
}
