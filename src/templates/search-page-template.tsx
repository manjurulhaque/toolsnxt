import { useId, type ReactNode } from "react"
import { GridIcon, RotateCcwIcon, SearchIcon } from "@/components/icons"
import { Button } from "@/components/ui/button"

export function SearchPageTemplate({ title, onReset, empty, children }: {
  title: string
  onReset: () => void
  empty?: { title: string; description: string; suggestions?: ReactNode }
  children?: ReactNode
}) {
  const headingId = useId()

  return (
    <section aria-labelledby={headingId} className="space-y-mds-4">
      <div className="flex flex-wrap items-center justify-between gap-mds-3 border-b border-mds-border pb-mds-3">
        <h2 id={headingId} className="min-w-0 wrap-anywhere text-mds-h2">{title}</h2>
        <Button variant="secondary" size="small" icon={<RotateCcwIcon />} onClick={onReset}>Reset Filters</Button>
      </div>

      {empty ? (
        <div className="rounded-mds-lg border border-dashed border-mds-input bg-mds-surface p-mds-6 text-center sm:p-mds-8">
          <SearchIcon aria-hidden="true" className="mx-auto mb-mds-3 size-8 text-mds-muted-foreground" />
          <p className="text-mds-h4">{empty.title}</p>
          <p className="mx-auto mt-mds-2 max-w-md wrap-anywhere text-mds-body-sm text-mds-muted-foreground">{empty.description}</p>
          {empty.suggestions}
          <Button className="mt-mds-4" icon={<GridIcon />} onClick={onReset}>Show all tools</Button>
        </div>
      ) : children}
    </section>
  )
}
