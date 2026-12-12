import type { ReactNode } from "react"
import { PanelHeader } from "@/components/tool-page"

export function ToolDirectoryTemplate({ controls, savedTools, showCategories, children }: {
  controls: ReactNode
  savedTools?: ReactNode
  showCategories: boolean
  children: ReactNode
}) {
  return (
    <section aria-label="Tool directory" className="mt-8 space-y-8">
      <div className="rounded-[1.5rem] border border-[var(--ink-900)]/10 bg-white p-4 shadow-[0_12px_32px_rgba(33,37,41,0.05)] sm:p-6">
        {controls}
      </div>
      {savedTools}
      {showCategories ? (
        <div className="space-y-10">
          <PanelHeader eyebrow="Directory" title="Browse by Category" className="mb-4" titleClassName="sm:text-3xl" />
          {children}
        </div>
      ) : children}
    </section>
  )
}
