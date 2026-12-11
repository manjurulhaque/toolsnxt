import Link from "next/link"
import { getRelatedTools, type ToolId } from "@/lib/tools"

type RelatedToolsProps = {
  toolId: ToolId
  labels?: Partial<Record<ToolId, string>>
  descriptions?: Partial<Record<ToolId, string>>
}

export function RelatedTools({ toolId, labels, descriptions }: RelatedToolsProps) {
  const relatedTools = getRelatedTools(toolId)
  if (!relatedTools.length) return null

  return (
    <nav
      data-mds-theme="light"
      aria-label="Related tools"
      className="mt-mds-4 grid gap-mds-3 bg-transparent md:grid-cols-3"
    >
      {relatedTools.map((tool) => (
        <Link
          key={tool.id}
          href={tool.href}
          className="min-w-0 wrap-anywhere rounded-mds-md border border-mds-input bg-mds-surface p-mds-3 hover:bg-mds-secondary"
        >
          <span className="block text-mds-label">{labels?.[tool.id] ?? tool.title}</span>
          {descriptions?.[tool.id] ? (
            <span className="mt-mds-1 block text-mds-body-sm text-mds-muted-foreground">{descriptions[tool.id]}</span>
          ) : null}
        </Link>
      ))}
    </nav>
  )
}
