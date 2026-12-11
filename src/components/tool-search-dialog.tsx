"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button, IconButton } from "@/components/ui/button"
import { toolCategories, tools } from "@/lib/tools"
import { useToolPreferences } from "@/lib/user-preferences"
import {
  CategoryIcon,
  ClockHistoryIcon,
  GridIcon,
  RotateCcwIcon,
  StarIcon,
  XIcon,
} from "@/components/icons"

type ToolSearchDialogProps = {
  isOpen: boolean
  onClose: () => void
}

function ToolSearchModal({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [activeCategory, setActiveCategory] = useState("All")
  const [highlightedIndex, setHighlightedIndex] = useState(0)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const { favorites, recents, isFavorite, toggleFavorite } = useToolPreferences()

  const recentTools = useMemo(() => {
    return recents
      .map((href) => tools.find((t) => t.href === href))
      .filter((t): t is (typeof tools)[number] => Boolean(t))
  }, [recents])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const opener = document.activeElement
    const originalOverflow = document.body.style.overflow
    dialog.showModal()
    inputRef.current?.focus()
    document.body.style.overflow = "hidden"
    return () => {
      dialog.close()
      document.body.style.overflow = originalOverflow
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true })
    }
  }, [])

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase()
    const base = tools.filter((tool) => {
      const matchesCategory =
        activeCategory === "All" ||
        (activeCategory === "Favorites"
          ? favorites.includes(tool.href)
          : tool.category.toLowerCase() === activeCategory.toLowerCase())
      if (!matchesCategory) return false

      if (!q) return true
      return (
        tool.title.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q)
      )
    })

    // On initial view without search, pin favorites to top
    if (!q && activeCategory === "All") {
      const favs = base.filter((t) => favorites.includes(t.href))
      const others = base.filter((t) => !favorites.includes(t.href))
      return [...favs, ...others]
    }

    return base
  }, [query, activeCategory, favorites])

  const safeHighlightedIndex = Math.min(
    Math.max(0, highlightedIndex),
    Math.max(0, filteredTools.length - 1),
  )

  function handleQueryChange(value: string) {
    setQuery(value)
    setHighlightedIndex(0)
  }

  function handleCategoryChange(cat: string) {
    setActiveCategory(cat)
    setHighlightedIndex(0)
  }

  function handleInputKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      const delta = e.key === "ArrowDown" ? 1 : -1
      const next = Math.max(0, Math.min(safeHighlightedIndex + delta, filteredTools.length - 1))
      setHighlightedIndex(next)
      scrollToItem(next)
    } else if (e.key === "Enter") {
      e.preventDefault()
      const targetTool = filteredTools[safeHighlightedIndex]
      if (targetTool) {
        navigateToTool(targetTool.href)
      }
    }
  }

  function scrollToItem(index: number) {
    if (!listRef.current) return
    const items = listRef.current.querySelectorAll<HTMLElement>("[data-tool-item]")
    const target = items[index]
    if (target) {
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      target.scrollIntoView({ block: "nearest", behavior: reducedMotion ? "auto" : "smooth" })
    }
  }

  function navigateToTool(href: string) {
    onClose()
    router.push(href)
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Search tools"
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-visible rounded-mds-xl border border-mds-border bg-mds-surface text-mds-foreground shadow-mds-dialog backdrop:bg-mds-scrim/60"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.currentTarget !== event.target) return
        const rect = event.currentTarget.getBoundingClientRect()
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
          onClose()
        }
      }}
    >
      <div className="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col p-mds-2 sm:p-mds-3">
        <div className="flex items-center gap-mds-2">
          <input
            ref={inputRef}
            type="search"
            aria-label="Search by tool name, category, or task"
            aria-describedby="tool-search-keys"
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search by name or task"
            className="min-h-[var(--mds-button-height-md)] min-w-0 flex-1 rounded-mds-md border border-mds-input bg-mds-background px-mds-3 text-mds-body text-mds-foreground placeholder:text-mds-muted-foreground"
          />
          {query ? (
            <IconButton
              icon={<RotateCcwIcon />}
              aria-label="Clear search"
              onClick={() => {
                handleQueryChange("")
                inputRef.current?.focus()
              }}
            />
          ) : null}
          <IconButton icon={<XIcon />} aria-label="Close tool search" onClick={onClose} />
        </div>

        <div role="group" aria-label="Filter by category" className="mt-mds-2 flex shrink-0 gap-mds-2 overflow-x-auto p-1">
          <Button
            icon={<GridIcon />}
            size="small"
            variant={activeCategory === "All" ? "accent" : "secondary"}
            aria-pressed={activeCategory === "All"}
            onClick={() => handleCategoryChange("All")}
            className="shrink-0"
          >
            All tools
          </Button>
          {favorites.length > 0 || activeCategory === "Favorites" ? (
            <Button
              icon={<StarIcon />}
              size="small"
              variant={activeCategory === "Favorites" ? "accent" : "secondary"}
              aria-pressed={activeCategory === "Favorites"}
              onClick={() => handleCategoryChange("Favorites")}
              className="shrink-0"
            >
              Favorites ({favorites.length})
            </Button>
          ) : null}
          {toolCategories.map((category) => {
            const count = tools.filter((tool) => tool.category === category).length
            const selected = activeCategory === category
            return (
              <Button
                key={category}
                icon={<CategoryIcon category={category} />}
                size="small"
                variant={selected ? "accent" : "secondary"}
                aria-pressed={selected}
                onClick={() => handleCategoryChange(category)}
                className="shrink-0"
              >
                {category} ({count})
              </Button>
            )
          })}
        </div>

        {recentTools.length > 0 && !query ? (
          <div className="flex shrink-0 items-center gap-mds-2 overflow-x-auto border-t border-mds-border p-1 text-mds-caption">
            <span className="inline-flex shrink-0 items-center gap-mds-1 text-mds-muted-foreground">
              <ClockHistoryIcon className="size-4" aria-hidden="true" /> Recent
            </span>
            {recentTools.slice(0, 5).map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                onNavigate={onClose}
                prefetch={false}
                className="inline-flex min-h-9 shrink-0 items-center rounded-mds-sm px-mds-2 text-mds-foreground hover:bg-mds-secondary"
              >
                {tool.title}
              </Link>
            ))}
          </div>
        ) : null}

        <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-y border-mds-border p-1">
          {filteredTools.length === 0 ? (
            <div className="px-mds-2 py-mds-6 text-center">
              <p className="text-mds-label">No tools found</p>
              <p className="mt-mds-1 wrap-anywhere text-mds-body-sm text-mds-muted-foreground">
                No matching tools for &ldquo;{query}&rdquo;
                {activeCategory !== "All" ? ` in category "${activeCategory}"` : ""}.
              </p>
              <div className="mt-mds-3 flex flex-wrap justify-center gap-mds-2">
                {["pdf", "json", "image", "calculator", "minifier", "converter"].map((keyword) => (
                  <Button
                    key={keyword}
                    size="small"
                    variant="secondary"
                    onClick={() => {
                      handleQueryChange(keyword)
                      handleCategoryChange("All")
                      inputRef.current?.focus()
                    }}
                  >
                    {keyword}
                  </Button>
                ))}
              </div>
              <Button
                size="small"
                variant="secondary"
                icon={<RotateCcwIcon />}
                className="mt-mds-3"
                onClick={() => {
                  handleQueryChange("")
                  handleCategoryChange("All")
                  inputRef.current?.focus()
                }}
              >
                Reset filters
              </Button>
            </div>
          ) : (
            <ul className="space-y-mds-1">
              {filteredTools.map((tool, index) => {
                const highlighted = index === safeHighlightedIndex
                const favorited = isFavorite(tool.href)
                return (
                  <li
                    key={tool.href}
                    data-tool-item
                    onMouseEnter={() => setHighlightedIndex(index)}
                    className={`flex items-center gap-mds-2 rounded-mds-md p-mds-2 ${highlighted ? "bg-mds-selected ring-1 ring-inset ring-mds-input" : "hover:bg-mds-secondary"}`}
                  >
                    <Link
                      href={tool.href}
                      onNavigate={onClose}
                      onFocus={() => setHighlightedIndex(index)}
                      prefetch={false}
                      className="flex min-w-0 flex-1 items-center gap-mds-2 rounded-mds-sm"
                    >
                      <span aria-hidden="true" className="hidden size-9 shrink-0 items-center justify-center rounded-mds-md bg-mds-accent text-mds-accent-foreground sm:flex">
                        <CategoryIcon category={tool.category} className="size-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="wrap-anywhere text-mds-label">{tool.title}</p>
                        <p className="line-clamp-1 text-mds-caption text-mds-muted-foreground">{tool.description}</p>
                        <p className="text-mds-caption text-mds-muted-foreground">{tool.category}</p>
                      </div>
                    </Link>
                    <IconButton
                      icon={<StarIcon filled={favorited} />}
                      onClick={() => {
                        if (activeCategory === "Favorites") inputRef.current?.focus()
                        toggleFavorite(tool.href)
                      }}
                      aria-label={`Favorite ${tool.title}`}
                      aria-pressed={favorited}
                      title={favorited ? "Remove from favorites" : "Add to favorites"}
                      className="aria-pressed:bg-mds-selected aria-pressed:text-mds-selected-foreground"
                    />
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="flex flex-wrap justify-between gap-mds-2 px-1 pt-mds-2 text-mds-caption text-mds-muted-foreground">
          <p id="tool-search-keys" className="sr-only sm:not-sr-only">Use arrows to browse, Enter to open, or Esc to close.</p>
          <p role="status">
            {filteredTools.length} {filteredTools.length === 1 ? "match" : "matches"}
            <span className="sr-only">
              {filteredTools[safeHighlightedIndex] ? `. Selected: ${filteredTools[safeHighlightedIndex].title}` : ""}
            </span>
          </p>
        </div>
      </div>
    </dialog>
  )
}

export function ToolSearchDialog({ isOpen, onClose }: ToolSearchDialogProps) {
  if (!isOpen) return null
  return <ToolSearchModal onClose={onClose} />
}
