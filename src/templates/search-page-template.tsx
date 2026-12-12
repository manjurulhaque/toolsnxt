import { useId, type ReactNode } from "react"
import { GridIcon, RotateCcwIcon, SearchIcon } from "@/components/icons"

export function SearchPageTemplate({ title, onReset, empty, children }: {
  title: string
  onReset: () => void
  empty?: { title: string; description: string; suggestions?: ReactNode }
  children?: ReactNode
}) {
  const headingId = useId()

  return (
    <section aria-labelledby={headingId} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ink-900)]/10 pb-3">
        <h2 id={headingId} className="min-w-0 wrap-anywhere text-xl font-semibold text-[var(--ink-900)]">{title}</h2>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--accent-rust)] transition hover:underline"
        >
          <RotateCcwIcon className="h-3.5 w-3.5" />
          <span>Reset Filters</span>
        </button>
      </div>

      {empty ? (
        <div className="rounded-[1.75rem] border border-dashed border-[var(--ink-900)]/15 bg-white p-10 text-center sm:p-12">
          <SearchIcon className="mx-auto mb-3 h-10 w-10 text-[var(--ink-700)]/30" />
          <p className="text-lg font-semibold text-[var(--ink-900)]">{empty.title}</p>
          <p className="mx-auto mt-2 max-w-md wrap-anywhere text-sm text-[var(--ink-700)]">{empty.description}</p>
          {empty.suggestions}
          <button
            type="button"
            onClick={onReset}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--ink-900)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--ink-800)]"
          >
            <GridIcon className="h-4 w-4" />
            <span>Show all tools</span>
          </button>
        </div>
      ) : children}
    </section>
  )
}
