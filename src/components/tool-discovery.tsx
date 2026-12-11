import Link from "next/link"
import { ArrowRightIcon, CategoryIcon, StarIcon } from "@/components/icons"
import { IconButton } from "@/components/ui/button"
import type { ToolCategory } from "@/lib/tool-categories"
import type { Tool } from "@/lib/tools"
import type { ReactNode } from "react"

type ToolCardProps = {
  tool: Tool
  variant?: "grid" | "list"
  favorite: boolean
  onToggleFavorite: (tool: Tool) => void
}

export function ToolCard({ tool, variant = "grid", favorite, onToggleFavorite }: ToolCardProps) {
  const action = (
    <IconButton
      icon={<StarIcon filled={favorite} />}
      aria-label={`Favorite ${tool.title}`}
      aria-pressed={favorite}
      title={favorite ? "Remove favorite" : "Pin favorite"}
      onClick={() => onToggleFavorite(tool)}
      className="aria-pressed:bg-mds-selected aria-pressed:text-mds-selected-foreground"
    />
  )

  if (variant === "list") {
    return (
      <article className="flex min-w-0 items-center gap-mds-2 rounded-mds-lg border border-mds-border bg-mds-surface p-mds-3 shadow-mds-card">
        <Link href={tool.href} className="group flex min-w-0 flex-1 items-center gap-mds-2 rounded-mds-sm">
          <CategoryIcon category={tool.icon} className="size-5 shrink-0 text-mds-accent-foreground" />
          <div className="min-w-0 flex-1">
            <h4 className="wrap-anywhere text-mds-label group-hover:underline">{tool.title}</h4>
            <p className="line-clamp-1 text-mds-caption text-mds-muted-foreground">{tool.description}</p>
          </div>
          <span aria-hidden="true" className="hidden text-mds-caption text-mds-muted-foreground lg:inline">{tool.category}</span>
          <ArrowRightIcon className="size-4 shrink-0" />
        </Link>
        {action}
      </article>
    )
  }

  return (
    <article className="flex min-w-0 flex-col gap-mds-3 rounded-mds-lg border border-mds-border bg-mds-surface p-mds-4 shadow-mds-card">
      <div className="flex items-center justify-between gap-mds-2">
        <span className="inline-flex min-w-0 items-center gap-mds-1 rounded-mds-full bg-mds-accent px-mds-2 py-mds-1 text-mds-caption text-mds-accent-foreground">
          <CategoryIcon category={tool.icon} className="size-4 shrink-0" />
          <span className="wrap-anywhere">{tool.category}</span>
        </span>
        {action}
      </div>
      <Link href={tool.href} className="group flex flex-1 flex-col gap-mds-2 rounded-mds-sm">
        <h4 className="wrap-anywhere text-mds-h4 group-hover:underline">{tool.title}</h4>
        <p className="flex-1 text-mds-body-sm text-mds-muted-foreground">{tool.description}</p>
        <ArrowRightIcon className="mt-mds-1 size-4 self-end text-mds-accent-foreground" />
      </Link>
    </article>
  )
}

type ToolGridProps = {
  tools: readonly Tool[]
  view?: ToolCardProps["variant"]
  pinned?: boolean
  isFavorite: (href: string) => boolean
  onToggleFavorite: ToolCardProps["onToggleFavorite"]
}

export function ToolGrid({ tools, view = "grid", pinned = false, isFavorite, onToggleFavorite }: ToolGridProps) {
  const columns = view === "list"
    ? "gap-mds-2 sm:grid-cols-2"
    : pinned
      ? "gap-mds-4 sm:grid-cols-2 lg:grid-cols-3"
      : "gap-mds-4 sm:grid-cols-2 xl:grid-cols-4"

  return (
    <div data-mds-theme="light" className={`grid min-w-0 bg-transparent ${columns}`}>
      {tools.map((tool) => (
        <ToolCard
          key={tool.id}
          tool={tool}
          variant={view}
          favorite={isFavorite(tool.href)}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </div>
  )
}

export function CategoryCard({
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
