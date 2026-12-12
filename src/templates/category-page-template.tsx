import type { ReactNode } from "react"
import { CategoryIcon } from "@/components/icons"
import type { ToolCategory } from "@/lib/tool-categories"

export function CategoryPageTemplate({
  category,
  count,
  children,
}: {
  category: ToolCategory
  count: number
  children: ReactNode
}) {
  const headingId = `${category.id}-tools`

  return (
    <section aria-labelledby={headingId}>
      <div data-mds-theme="light" className="mb-mds-4 flex flex-wrap items-center justify-between gap-mds-3 border-b border-mds-border bg-transparent pb-mds-3">
        <div className="flex items-center gap-mds-3">
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-mds-md bg-mds-accent text-mds-accent-foreground">
            <CategoryIcon category={category.id} />
          </span>
          <h3 id={headingId} className="text-mds-h4">{category.name}</h3>
        </div>
        <span className="text-mds-caption text-mds-muted-foreground">
          {count} {count === 1 ? "tool" : "tools"}
        </span>
      </div>
      {children}
    </section>
  )
}
