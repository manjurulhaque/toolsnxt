"use client"

import { useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react"
import Link from "next/link"
import { Grid, Inline, Stack } from "@/components/layout/layout-primitives"
import { ToolGrid } from "@/components/tool-discovery"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/field"
import { Card } from "@/components/ui/surface"
import { getRecentTools, searchTools, suggestedToolQueries, toolsByCategory, type Tool, type ToolFilter } from "@/lib/tools"
import { showToast } from "@/components/toast"
import { useToolPreferences } from "@/lib/user-preferences"
import { CategoryPageTemplate } from "@/templates/category-page-template"
import { SearchPageTemplate } from "@/templates/search-page-template"
import { ToolDirectoryTemplate } from "@/templates/tool-directory-template"
import { ArrowRightIcon, CategoryIcon, GridIcon, ListIcon, SearchIcon, StarIcon, TrashIcon, XIcon } from "@/components/icons"

const VIEW_STORAGE_KEY = "webtools_directory_view"
const VIEW_EVENT = "webtools_view_change"

function subscribeViewMode(callback: () => void) {
  window.addEventListener("storage", callback)
  window.addEventListener(VIEW_EVENT, callback)
  return () => {
    window.removeEventListener("storage", callback)
    window.removeEventListener(VIEW_EVENT, callback)
  }
}

function getViewModeSnapshot(): "grid" | "list" {
  if (typeof window === "undefined") return "grid"
  try {
    const saved = localStorage.getItem(VIEW_STORAGE_KEY)
    return saved === "list" ? "list" : "grid"
  } catch {
    return "grid"
  }
}

function getServerViewModeSnapshot(): "grid" | "list" {
  return "grid"
}

export function ToolSearchDirectory({ highlights }: { highlights?: ReactNode }) {
  const searchInput = useRef<HTMLInputElement>(null)
  const [search, setSearch] = useState("")
  const [activeCategory, setActiveCategory] = useState<ToolFilter>("All")
  const viewMode = useSyncExternalStore(subscribeViewMode, getViewModeSnapshot, getServerViewModeSnapshot)
  const { favorites, recents, isFavorite, toggleFavorite, clearRecents } = useToolPreferences()

  function handleViewModeChange(mode: "grid" | "list") {
    try {
      localStorage.setItem(VIEW_STORAGE_KEY, mode)
      window.dispatchEvent(new Event(VIEW_EVENT))
    } catch {
      // Ignore
    }
  }

  function handleToggleFavorite(tool: Tool) {
    const added = toggleFavorite(tool.href)
    showToast(
      added ? `Pinned "${tool.title}" to favorites` : `Removed "${tool.title}" from favorites`,
      "info",
    )
  }

  function handleClearRecents() {
    clearRecents()
    showToast("Recently visited history cleared", "info")
  }

  const normalizedQuery = search.trim().toLowerCase()

  const favoriteTools = useMemo(() => searchTools({ category: "Favorites", favorites }), [favorites])
  const recentTools = useMemo(() => getRecentTools(recents), [recents])
  const filteredTools = useMemo(
    () => searchTools({ query: search, category: activeCategory, favorites }),
    [search, activeCategory, favorites],
  )
  const showGroups = activeCategory === "All" && !normalizedQuery

  function setQueryAndFocus(query: string) {
    setSearch(query)
    searchInput.current?.focus()
  }

  function resetFilters() {
    setQueryAndFocus("")
    setActiveCategory("All")
  }

  const resultsTitle = activeCategory === "Favorites"
    ? "Your Favorite Tools"
    : activeCategory === "All" ? "Search Results" : activeCategory + " Tools"
  const searchHeading = normalizedQuery ? `${resultsTitle} for "${search}"` : resultsTitle
  const empty = filteredTools.length === 0 ? {
    title: activeCategory === "Favorites" ? "No favorite tools yet" : "No matching tools found",
    description: activeCategory === "Favorites"
      ? "Click the star icon (★) on any tool card or in the tool header to save it for quick access."
      : `We couldn't find any utilities matching "${search}". Try searching by category or task.`,
    suggestions: activeCategory !== "Favorites" ? (
      <Inline className="mt-mds-4 justify-center">
        {suggestedToolQueries.map((keyword) => (
          <Button key={keyword} variant="secondary" size="small" onClick={() => setQueryAndFocus(keyword)}>
            {keyword}
          </Button>
        ))}
      </Inline>
    ) : undefined,
  } : undefined
  const savedTools = showGroups && (favoriteTools.length > 0 || recentTools.length > 0) ? (
    <Stack gap={4}>
      {favoriteTools.length > 0 ? (
        <section aria-labelledby="pinned-tools-heading" className="space-y-mds-3">
          <h2 id="pinned-tools-heading" className="text-mds-h2">Pinned Favorites</h2>
          <ToolGrid tools={favoriteTools} pinned isFavorite={isFavorite} onToggleFavorite={handleToggleFavorite} />
        </section>
      ) : null}
      {recentTools.length > 0 ? (
        <section aria-labelledby="visited-tools-heading">
          <Card>
            <Stack gap={3}>
              <Inline className="items-center justify-between">
                <h2 id="visited-tools-heading" className="text-mds-h3">Recently Visited</h2>
                <Button variant="secondary" size="small" icon={<TrashIcon />} onClick={handleClearRecents}>Clear history</Button>
              </Inline>
              <Grid gap={2} tabletColumns={2} desktopColumns={4}>
                {recentTools.slice(0, 4).map((tool) => (
                  <Link key={tool.href} href={tool.href} prefetch={false} className="flex min-w-0 items-center gap-mds-2 rounded-mds-md border border-mds-border bg-mds-background p-mds-3 text-mds-label hover:bg-mds-secondary">
                    <CategoryIcon category={tool.icon} aria-hidden="true" className="size-4 shrink-0 text-mds-primary" />
                    <span className="min-w-0 flex-1 wrap-anywhere">{tool.title}</span>
                    <ArrowRightIcon aria-hidden="true" className="size-4 shrink-0 text-mds-primary" />
                  </Link>
                ))}
              </Grid>
            </Stack>
          </Card>
        </section>
      ) : null}
    </Stack>
  ) : null

  return (
    <ToolDirectoryTemplate
      showCategories={showGroups}
      savedTools={savedTools}
      highlights={highlights}
      controls={(
        <Stack gap={3}>
          <Inline className="items-center justify-between">
            <div className="flex min-w-0 basis-full items-center gap-mds-2 md:min-w-72 md:flex-1 md:basis-auto">
              <label htmlFor="tool-search-input" className="sr-only">Search tools</label>
              <div className="relative min-w-0 flex-1">
                <SearchIcon aria-hidden="true" className="pointer-events-none absolute inset-s-3 top-1/2 size-4 -translate-y-1/2 text-mds-muted-foreground" />
                <Input
                  id="tool-search-input"
                  ref={searchInput}
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.currentTarget.value)}
                  placeholder="Search tools"
                  className="scroll-mt-mds-4 ps-mds-8"
                />
              </div>
              {search ? (
                <Button variant="secondary" aria-label="Clear search input" icon={<XIcon />} onClick={() => setQueryAndFocus("")}>Clear</Button>
              ) : null}
            </div>
            <Inline gap={1} role="group" aria-label="Tool display" className="items-center">
              <Button variant={viewMode === "grid" ? "primary" : "secondary"} size="small" aria-pressed={viewMode === "grid"} aria-label="Grid cards view" icon={<GridIcon />} onClick={() => handleViewModeChange("grid")}>Cards</Button>
              <Button variant={viewMode === "list" ? "primary" : "secondary"} size="small" aria-pressed={viewMode === "list"} aria-label="Compact list view" icon={<ListIcon />} onClick={() => handleViewModeChange("list")}>Compact</Button>
            </Inline>
          </Inline>

          <Inline gap={2} role="group" aria-label="Filter by category">
            <Button variant={activeCategory === "All" ? "primary" : "secondary"} size="small" aria-pressed={activeCategory === "All"} onClick={() => setActiveCategory("All")}>
              All tools
            </Button>
            {favoriteTools.length > 0 || activeCategory === "Favorites" ? (
              <Button variant={activeCategory === "Favorites" ? "primary" : "secondary"} size="small" aria-pressed={activeCategory === "Favorites"} icon={<StarIcon />} onClick={() => setActiveCategory("Favorites")}>
                Favorites ({favoriteTools.length})
              </Button>
            ) : null}
            {toolsByCategory.map(({ id, name, tools }) => (
              <Button key={id} variant={activeCategory === name ? "primary" : "secondary"} size="small" aria-pressed={activeCategory === name} onClick={() => setActiveCategory(name)}>
                {name} ({tools.length})
              </Button>
            ))}
          </Inline>
          <span role="status" className={showGroups ? "sr-only" : "text-mds-body-sm text-mds-muted-foreground"}>
            {showGroups ? "" : filteredTools.length + (filteredTools.length === 1 ? " match" : " matches")}
          </span>
        </Stack>
      )}
    >
      {showGroups ? toolsByCategory.map((category) => (
        <CategoryPageTemplate key={category.id} category={category} count={category.tools.length}>
          <ToolGrid tools={category.tools} view={viewMode} isFavorite={isFavorite} onToggleFavorite={handleToggleFavorite} />
        </CategoryPageTemplate>
      )) : (
        <SearchPageTemplate title={searchHeading} onReset={resetFilters} empty={empty}>
          <ToolGrid tools={filteredTools} view={viewMode} isFavorite={isFavorite} onToggleFavorite={handleToggleFavorite} />
        </SearchPageTemplate>
      )}
    </ToolDirectoryTemplate>
  )
}
