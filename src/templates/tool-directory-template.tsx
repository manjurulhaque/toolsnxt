import type { ReactNode } from "react"
import { Card } from "@/components/ui/surface"

export function ToolDirectoryTemplate({ controls, savedTools, highlights, showCategories, children }: {
  controls: ReactNode
  savedTools?: ReactNode
  highlights?: ReactNode
  showCategories: boolean
  children: ReactNode
}) {
  return (
    <section id="tool-directory" tabIndex={-1} aria-label="Tool directory" className="min-w-0 scroll-mt-mds-4 space-y-mds-8">
      <Card>{controls}</Card>
      {savedTools}
      {showCategories ? (
        <>
          {highlights}
          <section id="tool-categories" tabIndex={-1} aria-labelledby="tool-categories-heading" className="scroll-mt-mds-4 space-y-mds-8">
            <h2 id="tool-categories-heading" className="text-mds-h2">Browse by Category</h2>
            {children}
          </section>
        </>
      ) : children}
    </section>
  )
}
