"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { XIcon } from "@/components/icons"
import { Button, IconButton } from "@/components/ui/button"
import { Alert } from "@/components/ui/feedback"
import { showToast } from "@/components/toast"

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>
}

function subscribeOnline(callback: () => void) {
  window.addEventListener("online", callback)
  window.addEventListener("offline", callback)
  return () => {
    window.removeEventListener("online", callback)
    window.removeEventListener("offline", callback)
  }
}

function getOnlineSnapshot() {
  return navigator.onLine
}

function getServerOnlineSnapshot() {
  return true
}

function subscribeStandalone(callback: () => void) {
  const mql = window.matchMedia("(display-mode: standalone)")
  mql.addEventListener("change", callback)
  return () => mql.removeEventListener("change", callback)
}

function getStandaloneSnapshot() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  )
}

function getServerStandaloneSnapshot() {
  return false
}

export function PwaManager() {
  const isOnline = useSyncExternalStore(subscribeOnline, getOnlineSnapshot, getServerOnlineSnapshot)
  const isStandalone = useSyncExternalStore(
    subscribeStandalone,
    getStandaloneSnapshot,
    getServerStandaloneSnapshot
  )
  const isOffline = !isOnline

  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null)
  const requestedUpdate = useRef<ServiceWorker | null>(null)
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isInstallable, setIsInstallable] = useState(false)
  const [dismissedInstall, setDismissedInstall] = useState(false)

  // Sync standalone attribute on root element
  useEffect(() => {
    if (typeof document !== "undefined") {
      if (isStandalone) {
        document.documentElement.setAttribute("data-standalone", "true")
      } else {
        document.documentElement.removeAttribute("data-standalone")
      }
    }
  }, [isStandalone])

  // Service Worker Registration and Install Prompt Listener
  useEffect(() => {
    if (typeof window === "undefined") return

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setIsInstallable(true)
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt)

    if (process.env.NODE_ENV !== "production") {
      // In development, unregister any active service workers on localhost to avoid stale caching,
      // dev server compile storms, and hydration mismatch errors
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.getRegistrations().then((registrations) => {
          for (const registration of registrations) {
            const workers = [registration.active, registration.waiting, registration.installing]
            if (workers.some((worker) => worker?.scriptURL === new URL("/sw.js", location.origin).href)) {
              registration.unregister()
            }
          }
        })
      }
      if ("caches" in window) {
        caches.keys().then((keys) => {
          for (const key of keys.filter((key) => /^webtools-(pages|assets|static|runtime)-/.test(key))) {
            caches.delete(key)
          }
        })
      }
      return () => {
        window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
      }
    }

    const serviceWorker = navigator.serviceWorker
    let stopWatching: (() => void) | undefined
    let disposed = false
    let hasController = Boolean(serviceWorker?.controller)

    function handleControllerChange() {
      const controller = serviceWorker.controller
      if (controller && requestedUpdate.current === controller) {
        window.location.reload()
        return
      }

      if (controller && !hasController) showToast("Your tools are ready to use offline.", "success")
      hasController = Boolean(controller)
      setWaitingWorker(null)
    }

    if (serviceWorker && window.isSecureContext) {
      serviceWorker.addEventListener("controllerchange", handleControllerChange)
      serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .then((registration) => {
          if (disposed) return
          setWaitingWorker(registration.waiting)

          let installing: ServiceWorker | null = null
          const syncWaiting = () => setWaitingWorker(registration.waiting)
          const watchInstalling = () => {
            installing?.removeEventListener("statechange", syncWaiting)
            installing = registration.installing
            installing?.addEventListener("statechange", syncWaiting)
          }
          registration.addEventListener("updatefound", watchInstalling)
          watchInstalling()
          stopWatching = () => {
            registration.removeEventListener("updatefound", watchInstalling)
            installing?.removeEventListener("statechange", syncWaiting)
          }
        })
        .catch((err) => {
          console.warn("[PWA Manager] Service Worker registration failed:", err)
        })
    }

    return () => {
      disposed = true
      stopWatching?.()
      serviceWorker?.removeEventListener("controllerchange", handleControllerChange)
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
    }
  }, [])

  // Trigger service worker update reload
  const handleUpdate = () => {
    if (waitingWorker) {
      if (waitingWorker.state === "activated") {
        window.location.reload()
      } else {
        requestedUpdate.current = waitingWorker
        waitingWorker.postMessage({ type: "SKIP_WAITING" })
      }
    }
  }

  // Trigger PWA install prompt
  const handleInstallClick = async () => {
    if (!deferredPrompt) return
    await deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === "accepted") {
      setIsInstallable(false)
      setDeferredPrompt(null)
    }
  }

  return (
    <>
      <div role="status" className="sr-only">
        {isOffline ? "Offline mode active. Your tools run locally in your browser." : ""}
      </div>
      {isOffline ? (
        <Alert tone="warning" className="pointer-events-auto shadow-mds-popover">
          <p className="font-semibold">Offline mode active</p>
          <p>Your tools run locally in your browser.</p>
        </Alert>
      ) : null}

      {waitingWorker ? (
        <Alert tone="info" className="pointer-events-auto shadow-mds-popover">
          <div role="alert">
            <p className="font-semibold">Update ready</p>
            <p>Save your work before reloading this tab.</p>
          </div>
          <Button size="small" onClick={handleUpdate} className="mt-mds-2">
            Update and reload
          </Button>
        </Alert>
      ) : null}

      {isInstallable && !isStandalone && !dismissedInstall && !isOffline ? (
        <Alert className="pointer-events-auto hidden shadow-mds-popover sm:flex">
          <div className="flex flex-wrap items-center justify-between gap-mds-2">
            <p className="font-semibold">Install for offline access</p>
            <div className="flex items-center gap-mds-2">
              <Button size="small" onClick={handleInstallClick}>Install</Button>
              <IconButton
                icon={<XIcon />}
                aria-label="Dismiss install banner"
                onClick={() => setDismissedInstall(true)}
              />
            </div>
          </div>
        </Alert>
      ) : null}
    </>
  )
}
