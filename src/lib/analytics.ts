"use client"

export function hasPrivacyOptOut(
  navigator: { globalPrivacyControl?: boolean; doNotTrack?: string | null; msDoNotTrack?: string | null },
  windowDoNotTrack?: string | null,
) {
  const signals = [navigator.doNotTrack, navigator.msDoNotTrack, windowDoNotTrack]
  return navigator.globalPrivacyControl === true || signals.some((signal) => signal === "1" || signal === "yes")
}

export function analyticsAllowed() {
  if (typeof window === "undefined") return false

  const browser = window.navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string }
  const legacyWindow = window as Window & { doNotTrack?: string }
  return !hasPrivacyOptOut(browser, legacyWindow.doNotTrack)
}
