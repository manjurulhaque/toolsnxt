"use client"

import { useMemo, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { CategoryCard, ToolGrid } from "@/components/tool-discovery"
import { getRecentTools, offlineTools, searchTools, suggestedToolQueries, tools, toolsByCategory, type Tool, type ToolFilter } from "@/lib/tools"
import { PanelHeader } from "@/components/tool-page"
import { showToast } from "@/components/toast"
import { useToolPreferences } from "@/lib/user-preferences"
import {
  ArrowRightIcon,
  CategoryIcon,
  ClockHistoryIcon,
  GridIcon,
  ListIcon,
  RotateCcwIcon,
  SearchIcon,
  StarIcon,
  TrashIcon,
  XIcon,
} from "@/components/icons"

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

export function ToolSearchDirectory() {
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

  function resetFilters() {
    setSearch("")
    setActiveCategory("All")
  }

  return (
    <section aria-label="Tool directory" className="mt-8 space-y-8">
      {/* Search and Category Filter Bar */}
      <div className="rounded-[1.5rem] border border-[var(--ink-900)]/10 bg-white p-4 shadow-[0_12px_32px_rgba(33,37,41,0.05)] sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <label htmlFor="tool-search-input" className="sr-only">
              Search tools
            </label>
            <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-700)]/50" />
            <input
              id="tool-search-input"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for PDF, JSON, image tools, and more"
              className="w-full rounded-full border border-[var(--ink-900)]/12 bg-[var(--page-cream)] pl-11 pr-20 py-3.5 text-sm text-[var(--ink-900)] placeholder:text-[var(--ink-700)]/60 outline-none transition focus:border-[var(--accent-rust)]"
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-full bg-black/5 px-2.5 py-1 text-xs font-semibold text-[var(--ink-700)] transition hover:bg-black/10 hover:text-[var(--ink-900)]"
                aria-label="Clear search input"
              >
                <XIcon className="h-3 w-3" />
                <span>Clear</span>
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[var(--ink-700)]">
            <div className="flex flex-wrap items-center gap-2.5">
              {filteredTools.length < tools.length ? (
                <span>{filteredTools.length} {filteredTools.length === 1 ? "match" : "matches"}</span>
              ) : null}
              {offlineTools.length === tools.length ? (
                <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/20 bg-emerald-50/80 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span>100% Offline Ready</span>
                </div>
              ) : null}
            </div>

            {/* View Mode Toggle (Cards vs Compact List) */}
            <div className="flex items-center rounded-full border border-[var(--ink-900)]/10 bg-[var(--page-cream)] p-1 text-xs">
              <button
                type="button"
                onClick={() => handleViewModeChange("grid")}
                aria-pressed={viewMode === "grid"}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold transition ${
                  viewMode === "grid"
                    ? "bg-white text-[var(--ink-900)] shadow-xs"
                    : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
                }`}
                aria-label="Grid cards view"
                title="Grid cards view"
              >
                <GridIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Cards</span>
              </button>
              <button
                type="button"
                onClick={() => handleViewModeChange("list")}
                aria-pressed={viewMode === "list"}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold transition ${
                  viewMode === "list"
                    ? "bg-white text-[var(--ink-900)] shadow-xs"
                    : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
                }`}
                aria-label="Compact list view"
                title="Compact list view"
              >
                <ListIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Compact</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 pt-2 border-t border-[var(--ink-900)]/6">
          <button
            type="button"
            onClick={() => setActiveCategory("All")}
            aria-pressed={activeCategory === "All"}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] transition ${
              activeCategory === "All"
                ? "bg-[var(--ink-900)] text-white shadow-xs"
                : "border border-[var(--ink-900)]/10 bg-[var(--page-cream)] text-[var(--ink-700)] hover:border-[var(--ink-900)]/25"
            }`}
          >
            <GridIcon className="h-3.5 w-3.5 shrink-0" />
            <span>All tools</span>
          </button>

          {favoriteTools.length > 0 || activeCategory === "Favorites" ? (
            <button
              type="button"
              onClick={() => setActiveCategory("Favorites")}
              aria-pressed={activeCategory === "Favorites"}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] transition ${
                activeCategory === "Favorites"
                  ? "bg-[var(--accent-rust)] text-white shadow-xs"
                  : "border border-[var(--accent-gold)]/40 bg-[var(--accent-gold)]/15 text-[var(--ink-900)] hover:border-[var(--accent-gold)]"
              }`}
            >
              <StarIcon className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
              <span>Favorites ({favoriteTools.length})</span>
            </button>
          ) : null}

          {toolsByCategory.map(({ id, name: cat, tools: categoryTools }) => {
            const isSelected = activeCategory === cat
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                aria-pressed={isSelected}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] transition ${
                  isSelected
                    ? "bg-[var(--ink-900)] text-white shadow-xs"
                    : "border border-[var(--ink-900)]/10 bg-[var(--page-cream)] text-[var(--ink-700)] hover:border-[var(--ink-900)]/25"
                }`}
              >
                <CategoryIcon category={id} className="h-3.5 w-3.5 shrink-0" />
                <span>{cat} ({categoryTools.length})</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Pinned & Recent Tools Section */}
      {activeCategory === "All" && !normalizedQuery && (favoriteTools.length > 0 || recentTools.length > 0) ? (
        <div className="space-y-6 rounded-[1.75rem] border border-[var(--ink-900)]/10 bg-white/70 p-6 backdrop-blur-sm sm:p-8">
          {favoriteTools.length > 0 ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-[var(--ink-900)]/10 pb-2">
                <div className="flex items-center gap-2">
                  <StarIcon className="h-5 w-5 fill-amber-500 text-amber-500" />
                  <h3 className="text-lg font-semibold text-[var(--ink-900)]">Pinned Favorites</h3>
                </div>
                <span className="text-xs text-[var(--ink-700)]">
                  {favoriteTools.length} {favoriteTools.length === 1 ? "tool" : "tools"}
                </span>
              </div>
              <ToolGrid tools={favoriteTools} pinned isFavorite={isFavorite} onToggleFavorite={handleToggleFavorite} />
            </div>
          ) : null}

          {recentTools.length > 0 ? (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between border-b border-[var(--ink-900)]/10 pb-2">
                <div className="flex items-center gap-2">
                  <ClockHistoryIcon className="h-5 w-5 text-[var(--accent-rust)]" />
                  <h3 className="text-lg font-semibold text-[var(--ink-900)]">Recently Visited</h3>
                </div>
                <button
                  type="button"
                  onClick={handleClearRecents}
                  className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-700)] hover:text-[var(--accent-rust)] transition-colors"
                >
                  <TrashIcon className="h-3.5 w-3.5" />
                  <span>Clear history</span>
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {recentTools.slice(0, 4).map((tool) => (
                  <Link
                    key={tool.href}
                    href={tool.href}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-[var(--ink-900)]/8 bg-white p-3.5 shadow-xs transition hover:border-[var(--accent-rust)]/30 hover:bg-[var(--page-cream)]/50"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--page-cream)] text-[var(--accent-rust)] transition group-hover:bg-[var(--accent-rust)]/10">
                        <CategoryIcon category={tool.icon} className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[var(--ink-900)] group-hover:text-[var(--accent-rust)]">
                          {tool.title}
                        </p>
                        <p className="truncate text-[11px] text-[var(--ink-700)]">{tool.category}</p>
                      </div>
                    </div>
                    <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 text-[var(--ink-700)]/40 transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-rust)]" />
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Main Tools Catalog */}
      {showGroups ? (
        <div className="space-y-10">
          <PanelHeader
            eyebrow="Directory"
            title="Browse by Category"
            className="mb-4"
            titleClassName="sm:text-3xl"
          />

          {toolsByCategory.map((category) => (
            <CategoryCard key={category.id} category={category} count={category.tools.length}>
              <ToolGrid tools={category.tools} view={viewMode} isFavorite={isFavorite} onToggleFavorite={handleToggleFavorite} />
            </CategoryCard>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ink-900)]/10 pb-3">
            <h3 className="min-w-0 wrap-anywhere text-xl font-semibold text-[var(--ink-900)]">
              {activeCategory === "Favorites"
                ? "Your Favorite Tools"
                : activeCategory !== "All"
                ? `${activeCategory} Tools`
                : "Search Results"}
              {normalizedQuery ? ` for "${search}"` : ""}
            </h3>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--accent-rust)] transition hover:underline"
            >
              <RotateCcwIcon className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>

          {filteredTools.length === 0 ? (
            <div className="rounded-[1.75rem] border border-dashed border-[var(--ink-900)]/15 bg-white p-10 text-center sm:p-12">
              <SearchIcon className="mx-auto mb-3 h-10 w-10 text-[var(--ink-700)]/30" />
              <p className="text-lg font-semibold text-[var(--ink-900)]">
                {activeCategory === "Favorites"
                  ? "No favorite tools yet"
                  : "No matching tools found"}
              </p>
              <p className="mx-auto mt-2 max-w-md wrap-anywhere text-sm text-[var(--ink-700)]">
                {activeCategory === "Favorites"
                  ? "Click the star icon (★) on any tool card or in the tool header to save it for quick access."
                  : `We couldn't find any utilities matching "${search}". Try searching by category or task.`}
              </p>
              {activeCategory !== "Favorites" ? (
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <span className="text-xs text-[var(--ink-700)]/70">Popular searches:</span>
                  {suggestedToolQueries.map((keyword) => (
                    <button
                      key={keyword}
                      type="button"
                      onClick={() => setSearch(keyword)}
                      className="rounded-full border border-[var(--ink-900)]/10 bg-[var(--page-cream)] px-2.5 py-0.5 text-xs font-medium text-[var(--ink-800)] transition hover:border-[var(--accent-rust)] hover:bg-white"
                    >
                      {keyword}
                    </button>
                  ))}
                </div>
              ) : null}
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--ink-900)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--ink-800)]"
              >
                <GridIcon className="h-4 w-4" />
                <span>Show all tools</span>
              </button>
            </div>
          ) : (
            <ToolGrid tools={filteredTools} view={viewMode} isFavorite={isFavorite} onToggleFavorite={handleToggleFavorite} />
          )}
        </div>
      )}
    </section>
  )
}
