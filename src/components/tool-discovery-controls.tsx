import { CategoryIcon, GridIcon, StarIcon } from "@/components/icons"
import { Inline } from "@/components/layout/layout-primitives"
import { Button } from "@/components/ui/button"
import { suggestedToolQueries, toolsByCategory, type ToolFilter } from "@/lib/tools"

export function ToolFilterControls({ category, favoriteCount, onCategoryChange, scrollable = false }: {
  category: ToolFilter
  favoriteCount: number
  onCategoryChange: (category: ToolFilter) => void
  scrollable?: boolean
}) {
  const selectedVariant = scrollable ? "accent" : "primary"
  const buttonClassName = scrollable ? "shrink-0" : undefined

  return (
    <Inline gap={2} wrap={!scrollable} role="group" aria-label="Filter by category" className={scrollable ? "mt-mds-2 shrink-0 overflow-x-auto p-1" : ""}>
      <Button
        size="small" variant={category === "All" ? selectedVariant : "secondary"}
        aria-pressed={category === "All"} icon={scrollable ? <GridIcon /> : undefined}
        className={buttonClassName} onClick={() => onCategoryChange("All")}
      >
        All tools
      </Button>
      {favoriteCount > 0 || category === "Favorites" ? (
        <Button
          size="small" variant={category === "Favorites" ? selectedVariant : "secondary"}
          aria-pressed={category === "Favorites"} icon={<StarIcon />}
          className={buttonClassName} onClick={() => onCategoryChange("Favorites")}
        >
          Favorites ({favoriteCount})
        </Button>
      ) : null}
      {toolsByCategory.map(({ id, name, tools }) => (
        <Button
          key={id} size="small" variant={category === name ? selectedVariant : "secondary"}
          aria-pressed={category === name} icon={scrollable ? <CategoryIcon category={id} /> : undefined}
          className={buttonClassName} onClick={() => onCategoryChange(name)}
        >
          {name} ({tools.length})
        </Button>
      ))}
    </Inline>
  )
}

export function ToolSearchSuggestions({ onSelect }: { onSelect: (query: string) => void }) {
  return (
    <Inline gap={2} className="mt-mds-4 justify-center">
      {suggestedToolQueries.map((keyword) => (
        <Button key={keyword} size="small" variant="secondary" onClick={() => onSelect(keyword)}>
          {keyword}
        </Button>
      ))}
    </Inline>
  )
}
