"use client"

import { useSyncExternalStore } from "react"
import { GoogleAnalytics } from "@next/third-parties/google"
import { Analytics } from "@vercel/analytics/next"
import { analyticsAllowed } from "@/lib/analytics"
import { GA_MEASUREMENT_ID } from "@/lib/site"

function subscribeToPrivacySignals(onChange: () => void) {
  function refresh() {
    if (GA_MEASUREMENT_ID) Reflect.set(window, `ga-disable-${GA_MEASUREMENT_ID}`, !analyticsAllowed())
    onChange()
  }

  window.addEventListener("pageshow", refresh)
  window.addEventListener("focus", refresh)
  document.addEventListener("visibilitychange", refresh)
  return () => {
    window.removeEventListener("pageshow", refresh)
    window.removeEventListener("focus", refresh)
    document.removeEventListener("visibilitychange", refresh)
  }
}

export function SiteAnalytics() {
  const allowed = useSyncExternalStore(subscribeToPrivacySignals, analyticsAllowed, () => false)
  if (!allowed) return null

  return (
    <>
      <Analytics beforeSend={(event) => analyticsAllowed() ? event : null} />
      {GA_MEASUREMENT_ID ? <GoogleAnalytics gaId={GA_MEASUREMENT_ID} /> : null}
    </>
  )
}
