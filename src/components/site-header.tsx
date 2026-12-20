"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { GridIcon, KeyboardIcon, SearchIcon, StarIcon } from "@/components/icons"
import { openShortcutsDialog } from "@/components/keyboard-shortcuts-dialog"
import { Container } from "@/components/layout/layout-primitives"
import { SiteBrand } from "@/components/site-brand"
import { TextSizeControl } from "@/components/text-size-control"
import { ThemeControl } from "@/components/theme-control"
import { showToast } from "@/components/toast"
import { ToolSearchDialog } from "@/components/tool-search-dialog"
import { Button, IconButton } from "@/components/ui/button"
import { useCharacterShortcuts, useToolPreferences } from "@/lib/user-preferences"
import { getToolByHref } from "@/lib/tools"

export function SiteHeader() {
  const pathname = usePathname()
  const [searchOpen, setSearchOpen] = useState(false)
  const { isFavorite, toggleFavorite, recordRecent } = useToolPreferences()
  const { enabled: characterShortcuts } = useCharacterShortcuts()
  const isToolPage = Boolean(getToolByHref(pathname))
  const favorited = isToolPage && isFavorite(pathname)

  useEffect(() => {
    if (isToolPage) recordRecent(pathname)
  }, [isToolPage, pathname, recordRecent])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.isComposing) return
      if (!searchOpen && document.querySelector("dialog[open]")) return

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setSearchOpen(!searchOpen)
        return
      }

      if (characterShortcuts && event.key === "/" && !searchOpen && !event.metaKey && !event.ctrlKey && !event.altKey) {
        const target = event.target
        if (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select, [role='textbox']"))) return
        event.preventDefault()
        setSearchOpen(true)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [characterShortcuts, searchOpen])

  return (
    <div className="site-theme">
      <header className="border-b border-mds-border bg-mds-surface text-mds-foreground">
        <Container size="shell" className="flex flex-wrap items-center justify-between gap-x-mds-5 gap-y-mds-3 py-mds-3">
          <Link href="/" className="inline-flex min-w-0 items-center gap-mds-2 rounded-mds-sm">
            <SiteBrand compact={pathname !== "/"} />
          </Link>

          <nav aria-label="Primary" className="flex min-w-0 flex-wrap items-center gap-mds-2">
            <Link href="/#tool-directory" className="inline-flex min-h-[var(--mds-button-height-md)] items-center gap-mds-1 rounded-mds-md px-mds-2 text-mds-label hover:bg-mds-secondary">
              <GridIcon className="size-4 shrink-0" aria-hidden="true" />
              All tools
            </Link>
            <Button variant="secondary" icon={<SearchIcon />} onClick={() => setSearchOpen(true)} aria-haspopup="dialog"
              aria-keyshortcuts={characterShortcuts ? "Control+K Meta+K /" : "Control+K Meta+K"}>
              Search tools
            </Button>
            {isToolPage ? (
              <IconButton
                icon={<StarIcon filled={favorited} />}
                onClick={() => {
                  const added = toggleFavorite(pathname)
                  showToast(added ? "Pinned to favorites" : "Removed from favorites", "info")
                }}
                aria-pressed={favorited}
                aria-label="Favorite this tool"
                title={favorited ? "Remove from favorites" : "Add to favorites"}
                className="aria-pressed:bg-mds-selected aria-pressed:text-mds-selected-foreground"
              />
            ) : null}
            <TextSizeControl />
            <ThemeControl />
            <IconButton
              icon={<KeyboardIcon />}
              onClick={openShortcutsDialog}
              aria-label="Keyboard shortcuts"
              aria-haspopup="dialog"
              title={characterShortcuts ? "Keyboard shortcuts (?)" : "Keyboard shortcuts"}
              aria-keyshortcuts={characterShortcuts ? "?" : undefined}
            />
          </nav>
        </Container>
      </header>

      <ToolSearchDialog isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}
