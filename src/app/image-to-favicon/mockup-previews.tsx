"use client"

import { CSSProperties, useMemo, useState } from "react"
import { ToolPanel } from "@/components/tool-page"

export type MockupMode = "browser" | "ios" | "serp" | "bookmarks"
export type MockupTheme = "light" | "dark"
export type MockupCropMode = "contain" | "cover" | "focus"

interface RealWorldMockupsProps {
  faviconUrl: string
  appleTouchIconUrl?: string
  siteName: string
  shortName: string
  sourceImageUrl?: string
  hasGenerated: boolean
  cropMode?: MockupCropMode
  zoom?: number
  panX?: number
  panY?: number
  containerStyle?: CSSProperties
}

export function RealWorldMockups({
  faviconUrl,
  appleTouchIconUrl,
  siteName,
  shortName,
  sourceImageUrl,
  hasGenerated,
  cropMode = "contain",
  zoom = 1,
  panX = 50,
  panY = 50,
  containerStyle,
}: RealWorldMockupsProps) {
  const [mode, setMode] = useState<MockupMode>("browser")
  const [theme, setTheme] = useState<MockupTheme>("light")
  const [serpDevice, setSerpDevice] = useState<"desktop" | "mobile">("desktop")

  const previewFrameStyle = useMemo((): CSSProperties | undefined => {
    if (hasGenerated) return undefined
    if (cropMode === "cover") {
      return { objectFit: "cover", objectPosition: "center" }
    }
    if (cropMode === "focus") {
      return {
        objectFit: "cover",
        objectPosition: `${panX}% ${panY}%`,
        transform: zoom > 1 ? `scale(${zoom})` : undefined,
        transformOrigin: `${panX}% ${panY}%`,
      }
    }
    return { objectFit: "contain", objectPosition: "center" }
  }, [hasGenerated, cropMode, zoom, panX, panY])

  const cleanDomain = useMemo(() => {
    const raw = siteName.toLowerCase().replace(/[^a-z0-9]/g, "")
    return raw ? `${raw}.com` : "mywebsite.com"
  }, [siteName])

  // Resolve best available icon URL (actual generated icon or source image)
  const activeIconUrl = faviconUrl || sourceImageUrl || ""
  const activeAppleIconUrl = appleTouchIconUrl || sourceImageUrl || activeIconUrl

  const displayTitle = siteName.trim() || "My Website"
  const displayShortName = shortName.trim() || "Website"

  return (
    <ToolPanel>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--ink-900)]/8 pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-rust)]">
            Real-World Preview
          </span>
          <h2 className="text-base sm:text-lg font-bold text-[var(--ink-900)]">
            Interactive Context Mockups
          </h2>
          <p className="text-xs text-[var(--ink-700)]/80 mt-0.5">
            Test legibility, contrast, and scaling across browser tabs, mobile screens, and search results.
          </p>
        </div>

        {/* Mode Selector */}
        <div className="flex flex-wrap items-center rounded-xl border border-[var(--ink-900)]/10 bg-[var(--page-cream)]/60 p-1 shadow-2xs gap-1">
          <button
            type="button"
            onClick={() => setMode("browser")}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              mode === "browser"
                ? "bg-white text-[var(--ink-900)] shadow-xs"
                : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
            }`}
          >
            <TabIcon className="h-3.5 w-3.5" />
            <span>Browser Tab</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("ios")}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              mode === "ios"
                ? "bg-white text-[var(--ink-900)] shadow-xs"
                : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
            }`}
          >
            <MobileIcon className="h-3.5 w-3.5" />
            <span>iOS Home</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("serp")}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              mode === "serp"
                ? "bg-white text-[var(--ink-900)] shadow-xs"
                : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
            }`}
          >
            <SearchIcon className="h-3.5 w-3.5" />
            <span>Google SERP</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("bookmarks")}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              mode === "bookmarks"
                ? "bg-white text-[var(--ink-900)] shadow-xs"
                : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
            }`}
          >
            <StarIcon className="h-3.5 w-3.5" />
            <span>Bookmarks</span>
          </button>
        </div>
      </div>

      {/* Sub-toolbar with Theme / Device Toggles */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          {mode !== "ios" ? (
            <div className="flex items-center rounded-lg border border-[var(--ink-900)]/10 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setTheme("light")}
                className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                  theme === "light"
                    ? "bg-[var(--ink-900)] text-white shadow-2xs"
                    : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
                }`}
              >
                <SunIcon className="h-3 w-3" />
                Light
              </button>
              <button
                type="button"
                onClick={() => setTheme("dark")}
                className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                  theme === "dark"
                    ? "bg-[var(--ink-900)] text-white shadow-2xs"
                    : "text-[var(--ink-700)] hover:text-[var(--ink-900)]"
                }`}
              >
                <MoonIcon className="h-3 w-3" />
                Dark
              </button>
            </div>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--ink-700)]">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Simulating Apple iOS 18+ Squircle Curvature
            </span>
          )}

          {mode === "serp" ? (
            <div className="flex items-center rounded-lg border border-[var(--ink-900)]/10 bg-white p-0.5 ml-1">
              <button
                type="button"
                onClick={() => setSerpDevice("desktop")}
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition ${
                  serpDevice === "desktop"
                    ? "bg-[var(--accent-rust)] text-white shadow-2xs"
                    : "text-[var(--ink-700)]"
                }`}
              >
                Desktop SERP
              </button>
              <button
                type="button"
                onClick={() => setSerpDevice("mobile")}
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition ${
                  serpDevice === "mobile"
                    ? "bg-[var(--accent-rust)] text-white shadow-2xs"
                    : "text-[var(--ink-700)]"
                }`}
              >
                Mobile SERP
              </button>
            </div>
          ) : null}
        </div>

        <div className="text-[11px] text-[var(--ink-700)]/70">
          {!hasGenerated && activeIconUrl
            ? "Showing live source preview (Click Generate for exact 16px raster)"
            : hasGenerated
            ? "Showing generated production favicon raster"
            : "Upload an image to see your icon in context"}
        </div>
      </div>

      {/* Mockup Canvas Container */}
      <div className="mt-4 overflow-hidden rounded-2xl border border-[var(--ink-900)]/10 shadow-sm transition-all duration-200">
        {mode === "browser" && (
          <BrowserTabMockup
            iconUrl={activeIconUrl}
            siteName={displayTitle}
            domain={cleanDomain}
            theme={theme}
            imageStyle={previewFrameStyle}
            containerStyle={!hasGenerated ? containerStyle : undefined}
          />
        )}

        {mode === "ios" && (
          <IosHomeScreenMockup
            iconUrl={activeAppleIconUrl}
            shortName={displayShortName}
            imageStyle={previewFrameStyle}
            containerStyle={!hasGenerated ? containerStyle : undefined}
          />
        )}

        {mode === "serp" && (
          <GoogleSerpMockup
            iconUrl={activeIconUrl}
            siteName={displayTitle}
            domain={cleanDomain}
            theme={theme}
            device={serpDevice}
            imageStyle={previewFrameStyle}
            containerStyle={!hasGenerated ? containerStyle : undefined}
          />
        )}

        {mode === "bookmarks" && (
          <BookmarksBarMockup
            iconUrl={activeIconUrl}
            siteName={displayTitle}
            domain={cleanDomain}
            theme={theme}
            imageStyle={previewFrameStyle}
            containerStyle={!hasGenerated ? containerStyle : undefined}
          />
        )}
      </div>

      {/* Contextual Usability Hint */}
      <div className="mt-3.5 flex items-start gap-2 rounded-xl border border-[var(--ink-900)]/8 bg-[var(--page-cream)]/70 px-3.5 py-2.5 text-xs text-[var(--ink-700)]">
        <span className="text-sm">💡</span>
        <div>
          <strong>Favicon Contrast Pro-Tip:</strong> Check both <strong>Light</strong> and <strong>Dark</strong> browser themes. If your logo has dark elements with a transparent background, it may become invisible when users switch their browser or OS to Dark Mode. Adding 8%–12% padding or a subtle background fill ensures high visibility anywhere.
        </div>
      </div>
    </ToolPanel>
  )
}

/* =========================================================================
   1. DESKTOP BROWSER TAB MOCKUP
   ========================================================================= */

interface BrowserTabMockupProps {
  iconUrl: string
  siteName: string
  domain: string
  theme: MockupTheme
  imageStyle?: CSSProperties
  containerStyle?: CSSProperties
}

function BrowserTabMockup({ iconUrl, siteName, domain, theme, imageStyle, containerStyle }: BrowserTabMockupProps) {
  const isDark = theme === "dark"

  const bgWindow = isDark ? "bg-[#1e2022]" : "bg-[#dfe1e5]"
  const bgActiveTab = isDark ? "bg-[#292a2d]" : "bg-white"
  const textActiveTab = isDark ? "text-slate-100" : "text-slate-800"
  const textInactiveTab = isDark ? "text-slate-400" : "text-slate-600"
  const bgToolbar = isDark ? "bg-[#292a2d]" : "bg-white"
  const bgOmnibox = isDark ? "bg-[#202124]" : "bg-[#f1f3f4]"
  const textOmnibox = isDark ? "text-slate-200" : "text-slate-700"
  const borderOmnibox = isDark ? "border-slate-700/60" : "border-slate-300/40"
  const bgWebpage = isDark ? "bg-[#18191b]" : "bg-[#f8fafc]"
  const textWebpage = isDark ? "text-slate-100" : "text-slate-900"
  const textMuted = isDark ? "text-slate-400" : "text-slate-500"

  return (
    <div className={`w-full font-sans select-none transition-colors duration-200 ${bgWindow}`}>
      {/* Window Titlebar & Tab Strip */}
      <div className="flex items-center px-3 pt-2.5 gap-2">
        {/* macOS Window Controls */}
        <div className="flex items-center gap-1.5 mr-2">
          <span className="h-3 w-3 rounded-full bg-[#ff5f56] inline-block shadow-2xs" />
          <span className="h-3 w-3 rounded-full bg-[#ffbd2e] inline-block shadow-2xs" />
          <span className="h-3 w-3 rounded-full bg-[#27c93f] inline-block shadow-2xs" />
        </div>

        {/* Tab Strip */}
        <div className="flex items-center gap-1 flex-1 overflow-x-auto no-scrollbar">
          {/* Active Tab (User's Favicon) */}
          <div
            className={`flex items-center gap-2 rounded-t-xl px-3.5 py-2 text-xs font-semibold shadow-xs max-w-[210px] sm:max-w-[240px] truncate ${bgActiveTab} ${textActiveTab}`}
          >
            {iconUrl ? (
              <span
                className="flex h-4 w-4 shrink-0 items-center justify-center overflow-hidden"
                style={containerStyle}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={iconUrl}
                  alt="Favicon"
                  className="h-full w-full object-contain image-render-auto"
                  style={imageStyle}
                />
              </span>
            ) : (
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded bg-slate-400/20 text-[10px]">
                🌐
              </span>
            )}
            <span className="truncate">{siteName}</span>
            <span className="ml-auto text-xs opacity-50 hover:opacity-100 cursor-default">✕</span>
          </div>

          {/* Inactive Tab 2 */}
          <div
            className={`hidden sm:flex items-center gap-2 rounded-t-xl px-3 py-2 text-xs font-medium max-w-[160px] truncate opacity-70 ${textInactiveTab}`}
          >
            <span className="h-3.5 w-3.5 rounded-full bg-slate-400/40 inline-block shrink-0" />
            <span className="truncate">Google Search</span>
          </div>

          {/* New Tab Button */}
          <button
            type="button"
            className={`p-1.5 rounded-full hover:bg-black/10 transition text-xs ${textInactiveTab}`}
            title="New Tab"
          >
            <PlusIcon className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Navigation Toolbar & URL Omnibox */}
      <div className={`flex items-center gap-2.5 px-3 py-2 border-b border-black/5 ${bgToolbar}`}>
        <div className="flex items-center gap-1.5 opacity-60">
          <ArrowLeftIcon className={`h-3.5 w-3.5 ${textOmnibox}`} />
          <ArrowRightIcon className={`h-3.5 w-3.5 ${textOmnibox}`} />
          <RefreshIcon className={`h-3.5 w-3.5 ${textOmnibox}`} />
        </div>

        {/* Omnibox */}
        <div
          className={`flex items-center gap-2 flex-1 rounded-full px-3 py-1.5 text-xs border ${bgOmnibox} ${borderOmnibox}`}
        >
          <LockIcon className="h-3 w-3 text-emerald-500 shrink-0" />
          <span className={`font-mono text-[11px] truncate ${textOmnibox}`}>
            https://<span className="font-semibold">{domain}</span>/
          </span>
          <StarIcon className="h-3 w-3 ml-auto opacity-50 shrink-0" />
        </div>

        <div className="flex items-center gap-2 opacity-60">
          <ExtensionsIcon className={`h-3.5 w-3.5 ${textOmnibox}`} />
          <div className="h-5 w-5 rounded-full bg-gradient-to-tr from-indigo-500 to-pink-500" />
        </div>
      </div>

      {/* Simulated Webpage Body */}
      <div className={`p-6 sm:p-8 ${bgWebpage} min-h-[170px] flex flex-col justify-center`}>
        <div className="max-w-md mx-auto text-center space-y-3">
          <div className="inline-flex items-center justify-center p-2 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10 shadow-xs">
            {iconUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={iconUrl} alt="Logo preview" className="h-10 w-10 object-contain" />
            ) : (
              <span className="text-2xl">🌐</span>
            )}
          </div>
          <h3 className={`text-base sm:text-lg font-bold ${textWebpage}`}>
            Welcome to {siteName}
          </h3>
          <p className={`text-xs ${textMuted}`}>
            Notice how the small 16×16 icon sits crisply in the browser tab bar above, remaining clear and instantly recognizable.
          </p>
        </div>
      </div>
    </div>
  )
}

/* =========================================================================
   2. iOS / iPADOS HOME SCREEN MOCKUP
   ========================================================================= */

interface IosHomeScreenMockupProps {
  iconUrl: string
  shortName: string
  imageStyle?: CSSProperties
  containerStyle?: CSSProperties
}

function IosHomeScreenMockup({ iconUrl, shortName, imageStyle, containerStyle }: IosHomeScreenMockupProps) {
  return (
    <div className="relative w-full bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 p-5 sm:p-7 text-white select-none font-sans">
      {/* iOS Status Bar */}
      <div className="flex items-center justify-between px-3 text-[11px] font-semibold text-white/90">
        <span>9:41</span>
        {/* Dynamic Island / Speaker Pill */}
        <div className="h-4 w-20 rounded-full bg-black/60 shadow-inner flex items-center justify-end px-2">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
        </div>
        <div className="flex items-center gap-1.5">
          <SignalIcon className="h-3 w-3" />
          <span className="text-[10px] font-bold">5G</span>
          <BatteryIcon className="h-3.5 w-3.5" />
        </div>
      </div>

      {/* iOS App Grid */}
      <div className="mt-7 grid grid-cols-4 gap-y-6 gap-x-3 sm:gap-x-6 max-w-sm mx-auto text-center">
        {/* App 1: Messages */}
        <MockupAppItem
          name="Messages"
          gradient="from-emerald-400 to-green-600"
          icon="💬"
          badge="2"
        />

        {/* App 2: Photos */}
        <MockupAppItem
          name="Photos"
          gradient="from-rose-400 via-amber-300 to-sky-400"
          icon="🌸"
        />

        {/* App 3: Camera */}
        <MockupAppItem
          name="Camera"
          gradient="from-slate-700 to-slate-900"
          icon="📷"
        />

        {/* App 4: User's Generated Apple Touch Icon */}
        <div className="flex flex-col items-center">
          <div className="group relative">
            <div
              className="h-14 w-14 sm:h-16 sm:w-16 rounded-[22%] bg-white p-2 shadow-[0_6px_20px_rgba(0,0,0,0.35)] ring-1 ring-white/20 transition transform group-hover:scale-105 flex items-center justify-center overflow-hidden"
              style={
                containerStyle
                  ? { ...containerStyle, borderRadius: "22%" }
                  : {
                      backgroundImage: "repeating-conic-gradient(#f1f5f9 0% 25%, #ffffff 0% 50%)",
                      backgroundSize: "8px 8px",
                    }
              }
            >
              {iconUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={iconUrl}
                  alt={`${shortName} home icon`}
                  className="h-full w-full object-contain"
                  style={imageStyle}
                />
              ) : (
                <span className="text-xl">✨</span>
              )}
            </div>
            {/* Gloss highlight */}
            <div className="pointer-events-none absolute inset-0 rounded-[22%] bg-gradient-to-b from-white/25 via-transparent to-transparent" />
          </div>
          <span className="mt-1.5 block max-w-[70px] truncate text-[11px] font-semibold text-white drop-shadow-md">
            {shortName}
          </span>
        </div>

        {/* App 5: Maps */}
        <MockupAppItem
          name="Maps"
          gradient="from-amber-400 to-orange-500"
          icon="🧭"
        />

        {/* App 6: Weather */}
        <MockupAppItem
          name="Weather"
          gradient="from-sky-400 to-blue-600"
          icon="☀️"
        />

        {/* App 7: Notes */}
        <MockupAppItem
          name="Notes"
          gradient="from-amber-200 to-yellow-500"
          icon="📝"
        />

        {/* App 8: Settings */}
        <MockupAppItem
          name="Settings"
          gradient="from-slate-400 to-slate-600"
          icon="⚙️"
        />
      </div>

      {/* iOS Pagination Dots */}
      <div className="mt-6 flex justify-center items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-white" />
        <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
        <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
      </div>

      {/* iOS Translucent Frosted Dock */}
      <div className="mt-4 max-w-xs mx-auto rounded-3xl bg-white/20 backdrop-blur-xl border border-white/20 px-4 py-2.5 shadow-lg">
        <div className="grid grid-cols-4 gap-3 text-center">
          <MockupAppItem name="" gradient="from-emerald-400 to-emerald-600" icon="📞" />
          <MockupAppItem name="" gradient="from-sky-400 to-blue-600" icon="🧭" />
          <MockupAppItem name="" gradient="from-indigo-400 to-purple-600" icon="✉️" />
          <MockupAppItem name="" gradient="from-pink-500 to-rose-600" icon="🎵" />
        </div>
      </div>
    </div>
  )
}

function MockupAppItem({
  name,
  gradient,
  icon,
  badge,
}: {
  name: string
  gradient: string
  icon: string
  badge?: string
}) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <div
          className={`h-14 w-14 sm:h-16 sm:w-16 rounded-[22%] bg-gradient-to-tr ${gradient} shadow-[0_6px_20px_rgba(0,0,0,0.25)] flex items-center justify-center text-2xl ring-1 ring-white/10`}
        >
          <span>{icon}</span>
        </div>
        {badge ? (
          <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-xs">
            {badge}
          </span>
        ) : null}
      </div>
      {name ? (
        <span className="mt-1.5 block max-w-[70px] truncate text-[11px] font-medium text-white drop-shadow-md">
          {name}
        </span>
      ) : null}
    </div>
  )
}

/* =========================================================================
   3. GOOGLE SEARCH (SERP) RESULT MOCKUP
   ========================================================================= */

interface GoogleSerpMockupProps {
  iconUrl: string
  siteName: string
  domain: string
  theme: MockupTheme
  device: "desktop" | "mobile"
  imageStyle?: CSSProperties
  containerStyle?: CSSProperties
}

function GoogleSerpMockup({ iconUrl, siteName, domain, theme, device, imageStyle, containerStyle }: GoogleSerpMockupProps) {
  const isDark = theme === "dark"
  const isMobile = device === "mobile"

  const bgSerp = isDark ? "bg-[#202124]" : "bg-white"
  const textTitle = isDark ? "text-[#8ab4f8]" : "text-[#1a0dab]"
  const textDomain = isDark ? "text-[#bdc1c6]" : "text-[#202124]"
  const textUrl = isDark ? "text-[#9aa0a6]" : "text-[#4d5156]"
  const textSnippet = isDark ? "text-[#bdc1c6]" : "text-[#4d5156]"
  const borderFavicon = isDark ? "border-slate-700 bg-[#303134]" : "border-slate-200 bg-[#f1f3f4]"

  return (
    <div className={`w-full p-5 sm:p-7 font-sans select-none transition-colors duration-200 ${bgSerp}`}>
      {/* Mock Search Bar */}
      <div
        className={`flex items-center gap-3 rounded-full border px-4 py-2 text-xs mb-6 max-w-xl ${
          isDark
            ? "border-slate-700 bg-[#303134] text-slate-300"
            : "border-slate-200 bg-white text-slate-700 shadow-xs"
        }`}
      >
        <SearchIcon className="h-4 w-4 opacity-50" />
        <span className="font-medium truncate">{siteName} official site</span>
        <span className="ml-auto opacity-40 font-mono text-[11px]">⌘K</span>
      </div>

      {/* Search Result Card */}
      <div className={`max-w-2xl ${isMobile ? "max-w-sm mx-auto rounded-2xl border p-4 shadow-sm" : ""}`}>
        {/* Header line with Favicon, Site Name, and Breadcrumbs */}
        <div className="flex items-center gap-2.5">
          <div
            className={`flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full border p-1 overflow-hidden ${borderFavicon}`}
            style={containerStyle ? { ...containerStyle, borderRadius: "9999px" } : undefined}
          >
            {iconUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={iconUrl}
                alt="SERP Favicon"
                className="h-4 w-4 sm:h-5 sm:w-5 object-contain image-render-auto"
                style={imageStyle}
              />
            ) : (
              <span className="text-xs">🌐</span>
            )}
          </div>

          <div className="flex flex-col min-w-0">
            <span className={`text-xs font-medium truncate ${textDomain}`}>{siteName}</span>
            <span className={`text-[11px] truncate ${textUrl}`}>
              https://www.{domain}
            </span>
          </div>

          <button
            type="button"
            className="ml-auto text-xs opacity-40 hover:opacity-100 p-1"
            title="More info"
          >
            ⋮
          </button>
        </div>

        {/* Clickable Search Result Title */}
        <h3
          className={`mt-2 font-medium leading-snug cursor-pointer hover:underline ${textTitle} ${
            isMobile ? "text-base" : "text-lg sm:text-xl"
          }`}
        >
          {siteName} - Official Website & Free Online Tools
        </h3>

        {/* Snippet Description */}
        <p className={`mt-1.5 text-xs sm:text-sm leading-relaxed ${textSnippet}`}>
          Explore the official website of {siteName}. Fast, secure, privacy-first web utilities, online generators, and modern developer tools designed for high performance and clean aesthetics.
        </p>

        {/* Rich sitelinks for Desktop */}
        {!isMobile ? (
          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
            <span className={`cursor-pointer hover:underline font-medium ${textTitle}`}>
              Web Tools
            </span>
            <span className={`cursor-pointer hover:underline font-medium ${textTitle}`}>
              Documentation
            </span>
            <span className={`cursor-pointer hover:underline font-medium ${textTitle}`}>
              About Us
            </span>
            <span className={`cursor-pointer hover:underline font-medium ${textTitle}`}>
              Contact
            </span>
          </div>
        ) : null}
      </div>
    </div>
  )
}

/* =========================================================================
   4. BROWSER BOOKMARKS BAR MOCKUP
   ========================================================================= */

interface BookmarksBarMockupProps {
  iconUrl: string
  siteName: string
  domain: string
  theme: MockupTheme
  imageStyle?: CSSProperties
  containerStyle?: CSSProperties
}

function BookmarksBarMockup({ iconUrl, siteName, theme, imageStyle, containerStyle }: BookmarksBarMockupProps) {
  const isDark = theme === "dark"

  const bgBar = isDark ? "bg-[#292a2d]" : "bg-[#f1f3f4]"
  const bgItem = isDark ? "hover:bg-white/10" : "hover:bg-black/5"
  const textItem = isDark ? "text-slate-200" : "text-slate-700"
  const bgContent = isDark ? "bg-[#18191b]" : "bg-white"
  const textContent = isDark ? "text-slate-300" : "text-slate-600"

  return (
    <div className={`w-full font-sans select-none transition-colors duration-200 ${bgBar}`}>
      {/* Bookmarks Bar strip */}
      <div className="flex items-center gap-1.5 px-3 py-1.5 overflow-x-auto no-scrollbar border-b border-black/5">
        {/* User's Bookmark (Highlighted) */}
        <div
          className={`flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold shadow-2xs transition ${bgItem} ${textItem}`}
        >
          {iconUrl ? (
            <span
              className="flex h-3.5 w-3.5 shrink-0 items-center justify-center overflow-hidden"
              style={containerStyle}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={iconUrl}
                alt="Favicon bookmark"
                className="h-full w-full object-contain shrink-0 image-render-auto"
                style={imageStyle}
              />
            </span>
          ) : (
            <span className="text-[10px]">🌐</span>
          )}
          <span className="truncate max-w-[120px]">{siteName}</span>
        </div>

        {/* GitHub Bookmark */}
        <div className={`flex items-center gap-1.5 rounded-md px-2 py-1 text-xs transition ${bgItem} ${textItem}`}>
          <span className="text-[11px]">🐙</span>
          <span className="truncate">GitHub</span>
        </div>

        {/* Stack Overflow Bookmark */}
        <div className={`flex items-center gap-1.5 rounded-md px-2 py-1 text-xs transition ${bgItem} ${textItem}`}>
          <span className="text-[11px]">🥞</span>
          <span className="truncate">Stack Overflow</span>
        </div>

        {/* Figma Bookmark */}
        <div className={`flex items-center gap-1.5 rounded-md px-2 py-1 text-xs transition ${bgItem} ${textItem}`}>
          <span className="text-[11px]">🎨</span>
          <span className="truncate">Figma</span>
        </div>

        {/* Analytics Bookmark */}
        <div className={`hidden sm:flex items-center gap-1.5 rounded-md px-2 py-1 text-xs transition ${bgItem} ${textItem}`}>
          <span className="text-[11px]">📊</span>
          <span className="truncate">Analytics</span>
        </div>
      </div>

      {/* Page Content area */}
      <div className={`p-8 text-center ${bgContent} min-h-[140px] flex items-center justify-center`}>
        <div className="space-y-1.5">
          <p className={`text-xs font-semibold ${textItem}`}>Bookmarks Bar Simulation</p>
          <p className={`text-xs ${textContent}`}>
            Favicons appear at 16×16 px in the browser bookmarks toolbar. Check that your mark remains sharp next to other bookmarks.
          </p>
        </div>
      </div>
    </div>
  )
}

/* =========================================================================
   SVG ICONS
   ========================================================================= */

function TabIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 8 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
    </svg>
  )
}

function MobileIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
      <path d="M12 18h.01" />
    </svg>
  )
}

function SearchIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  )
}

function StarIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  )
}

function SunIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  )
}

function MoonIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  )
}

function LockIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  )
}

function ArrowLeftIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="m12 19-7-7 7-7" />
      <path d="M19 12H5" />
    </svg>
  )
}

function ArrowRightIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  )
}

function RefreshIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
      <path d="M16 21h5v-5" />
    </svg>
  )
}

function PlusIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  )
}

function ExtensionsIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M19.439 7.85c0-1.57.802-2.54 2.061-2.85V3.5h-4.32c-.31 1.26-1.28 2.06-2.85 2.06s-2.54-.8-2.85-2.06H7.16v4.35c1.26.31 2.06 1.28 2.06 2.85s-.8 2.54-2.06 2.85v4.35h4.32c.31-1.26 1.28-2.06 2.85-2.06s2.54.8 2.85 2.06h4.32v-4.35c-1.26-.31-2.06-1.28-2.06-2.85z" />
    </svg>
  )
}

function SignalIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <rect x="2" y="16" width="3" height="6" rx="1" />
      <rect x="7" y="12" width="3" height="10" rx="1" />
      <rect x="12" y="8" width="3" height="14" rx="1" />
      <rect x="17" y="4" width="3" height="18" rx="1" />
    </svg>
  )
}

function BatteryIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="16" height="10" x="2" y="7" rx="2" ry="2" />
      <line x1="22" x2="22" y1="11" y2="13" />
      <rect width="10" height="6" x="4" y="9" rx="1" fill="currentColor" />
    </svg>
  )
}
