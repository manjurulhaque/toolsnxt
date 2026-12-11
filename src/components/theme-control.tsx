"use client"

import { useSyncExternalStore } from "react"

const storageKey = "webtools_theme"
const changeEvent = "webtools_theme_change"

function normalizeTheme(value: string | null | undefined) {
  return value === "light" || value === "dark" ? value : "system"
}

function subscribe(callback: () => void) {
  function syncStorage(event: StorageEvent) {
    if (event.storageArea !== localStorage || (event.key !== storageKey && event.key !== null)) return
    document.documentElement.dataset.siteTheme = normalizeTheme(event.newValue)
    callback()
  }

  window.addEventListener("storage", syncStorage)
  window.addEventListener(changeEvent, callback)
  return () => {
    window.removeEventListener("storage", syncStorage)
    window.removeEventListener(changeEvent, callback)
  }
}

function getTheme() {
  return normalizeTheme(document.documentElement.dataset.siteTheme)
}

function getDefaultTheme() {
  return "system"
}

export function ThemeControl() {
  const theme = useSyncExternalStore(subscribe, getTheme, getDefaultTheme)

  return (
    <label className="inline-flex min-w-0 items-center gap-mds-2 text-mds-label">
      <span className="sr-only">Theme</span>
      <select
        className="min-h-[var(--mds-button-height-md)] max-w-full rounded-mds-md border border-mds-input bg-mds-secondary px-mds-2 text-mds-secondary-foreground"
        value={theme}
        onChange={(event) => {
          const value = normalizeTheme(event.currentTarget.value)
          document.documentElement.dataset.siteTheme = value
          try {
            localStorage.setItem(storageKey, value)
          } catch {
            // The current tab can still apply the preference.
          }
          window.dispatchEvent(new Event(changeEvent))
        }}
      >
        <option value="system">System theme</option>
        <option value="light">Light theme</option>
        <option value="dark">Dark theme</option>
      </select>
    </label>
  )
}
