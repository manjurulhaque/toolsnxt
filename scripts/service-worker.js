/* The /sw.js route prepends the build ID and the URLs to precache. */
/* global OFFLINE_BUILD, OFFLINE_PAGES, OFFLINE_ASSETS */

const pagePrefix = "webtools-pages-"
const assetPrefix = "webtools-assets-"
const pageCache = pagePrefix + OFFLINE_BUILD
const assetCache = assetPrefix + OFFLINE_BUILD
const assetPaths = new Set(OFFLINE_ASSETS)

async function precache(name, urls) {
  const cache = await caches.open(name)
  const batchSize = 12
  for (let index = 0; index < urls.length; index += batchSize) {
    await cache.addAll(urls.slice(index, index + batchSize).map(
      (path) => new Request(new URL(path, self.location.origin), { cache: "reload", redirect: "error" }),
    ))
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    try {
      await precache(assetCache, OFFLINE_ASSETS)
      await precache(pageCache, OFFLINE_PAGES)
    } catch (error) {
      await Promise.all([caches.delete(assetCache), caches.delete(pageCache)])
      throw error
    }
  })())
})

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    // Keep one previous asset cache for tabs still using the previous build.
    const previousAssets = names.filter((name) => name.startsWith(assetPrefix) && name !== assetCache).at(-1)
    const stale = names.filter((name) =>
      (name.startsWith(pagePrefix) && name !== pageCache)
      || (name.startsWith(assetPrefix) && name !== assetCache && name !== previousAssets)
      || name.startsWith("webtools-static-")
      || name.startsWith("webtools-runtime-"),
    )
    await Promise.all(stale.map((name) => caches.delete(name)))
    await self.clients.claim()
  })())
})

async function navigate(request, url) {
  try {
    return await fetch(request)
  } catch {
    const cache = await caches.open(pageCache)
    const path = url.pathname.replace(/\/$/, "") || "/"
    const page = await cache.match(path)
    if (page) return page

    const fallback = await cache.match("/offline")
    return new Response(fallback?.body ?? "You are offline.", {
      status: 503,
      headers: fallback?.headers ?? { "Content-Type": "text/plain; charset=utf-8" },
    })
  }
}

async function serveAsset(request) {
  const cache = await caches.open(assetCache)
  // Deployment query strings may be added to the same fingerprinted asset URL.
  const cached = await cache.match(request, { ignoreSearch: true })
  if (cached) return cached

  // An already open tab may still request a hashed asset from the previous build.
  const names = await caches.keys()
  for (const name of names) {
    if (name === assetCache || !name.startsWith(assetPrefix)) continue
    const previous = await caches.match(request, { cacheName: name, ignoreSearch: true })
    if (previous) return previous
  }

  return fetch(request)
}

self.addEventListener("fetch", (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== "GET" || url.origin !== self.location.origin) return

  if (request.mode === "navigate") {
    event.respondWith(navigate(request, url))
  } else if (!request.headers.has("range") && (
    assetPaths.has(url.pathname) || url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/pdf-assets/")
  )) {
    event.respondWith(serveAsset(request))
  }
  // Next.js falls back to a document navigation when an RSC request fails offline.
})

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") event.waitUntil(self.skipWaiting())
})
