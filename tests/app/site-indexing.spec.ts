import { expect, test } from "@playwright/test"

test("the sitemap publishes stable dates for pages with maintained dates", async ({ request }) => {
  const response = await request.get("/sitemap.xml")
  expect(response.ok()).toBe(true)
  const sitemap = await response.text()
  const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, entry]) => {
    const location = entry.match(/<loc>([^<]+)<\/loc>/)?.[1] ?? ""
    return {
      path: new URL(location).pathname,
      modified: entry.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1],
    }
  })

  const paths = entries.map(({ path }) => path)
  expect(new Set(paths).size).toBe(paths.length)
  expect(paths).toEqual(expect.arrayContaining(["/", "/about", "/contact", "/image-to-pdf"]))
  expect(paths).not.toContain("/offline")
  expect(entries.filter(({ modified }) => modified).map(({ path }) => path))
    .toEqual(["/about", "/privacy", "/terms", "/disclaimer", "/cookies", "/contact"])
  for (const entry of entries.filter(({ modified }) => modified)) {
    expect(entry.modified).toBe("2026-12-20T00:00:00.000Z")
    const document = await request.get(entry.path)
    expect(document.ok()).toBe(true)
    expect(await document.text()).toContain('"dateModified":"2026-12-20"')
  }
})

test("homepage structured data describes the website without advertising a search endpoint", async ({ page }) => {
  await page.goto("/")
  const structuredData = await page.locator('script[type="application/ld+json"]').evaluateAll(
    (scripts) => scripts.map((script) => JSON.parse(script.textContent ?? "")),
  )
  const website = structuredData.flatMap((entry) => entry["@graph"] ?? [entry])
    .find((entry) => entry["@type"] === "WebSite")

  expect(website).toMatchObject({
    "@type": "WebSite",
    url: expect.stringMatching(/^https?:\/\//),
    publisher: { "@type": "Organization" },
  })
  expect(website.potentialAction).toBeUndefined()
})
