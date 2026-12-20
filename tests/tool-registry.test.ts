import assert from "node:assert/strict"
import { existsSync } from "node:fs"
import test from "node:test"
import sitemap from "../src/app/sitemap"
import { SITE_URL } from "../src/lib/site"
import { toolCategories } from "../src/lib/tool-categories"
import {
  featuredTools,
  getRecentTools,
  getRelatedTools,
  getToolByHref,
  indexableTools,
  searchTools,
  toolRegistry,
  tools,
  toolsByCategory,
} from "../src/lib/tools"

test("registry IDs, routes and category groups stay consistent", () => {
  assert.equal(new Set(toolRegistry.map((tool) => tool.id)).size, toolRegistry.length)
  assert.equal(new Set(toolRegistry.map((tool) => tool.href)).size, toolRegistry.length)
  assert.equal(new Set(toolCategories.map((category) => category.id)).size, toolCategories.length)
  assert.equal(new Set(toolCategories.map((category) => category.name)).size, toolCategories.length)

  for (const [index, tool] of toolRegistry.entries()) {
    assert.equal(tool.order, index)
    assert.match(tool.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    assert.equal(tool.href, `/${tool.slug}`)
    if (tool.status === "published") {
      assert.ok(existsSync(new URL(`../src/app/${tool.slug}/page.tsx`, import.meta.url)), tool.href)
      assert.equal(getToolByHref(tool.href), tool)
    }
    assert.equal(new Set(tool.relatedToolIds).size, tool.relatedToolIds.length, tool.id)
    assert.ok(!tool.relatedToolIds.includes(tool.id), tool.id)
    if (tool.status === "published") {
      assert.deepEqual(getRelatedTools(tool.id).map((related) => related.id), tool.relatedToolIds)
    }
  }

  assert.equal(toolsByCategory.flatMap((group) => group.tools).length, tools.length)
  for (const group of toolsByCategory) {
    assert.deepEqual(group.tools, tools.filter((tool) => tool.category === group.name))
  }
  assert.equal(getToolByHref("/not-a-tool"), undefined)
  assert.deepEqual(sitemap().slice(7).map((entry) => entry.url), indexableTools.map((tool) => SITE_URL + tool.href))
})

test("featured links keep a separate order and retain contextual labels", () => {
  assert.equal(new Set(featuredTools.map((tool) => tool.order)).size, featuredTools.length)
  assert.deepEqual(featuredTools.slice(0, 3).map((tool) => tool.href), [
    "/pdf-merge", "/image-converter", "/json-formatter",
  ])
  assert.equal(featuredTools.find((tool) => tool.href === "/html-css-js-minifier")?.title, "HTML, CSS & JS Minifier")
})

test("shared search matches aliases, combines filters, and pins favorites only on the dialog's initial view", () => {
  const favorites = ["/percentage-calculator", "/missing-tool", "/pdf-split"]
  assert.deepEqual(searchTools({ query: "  PRETTY PRINT " }).map((tool) => tool.id), ["json-formatter"])
  assert.deepEqual(searchTools({ query: "yml", category: "Developer" }).map((tool) => tool.id), ["yaml-json-converter"])
  assert.deepEqual(searchTools({ query: "yml", category: "PDF" }), [])
  assert.deepEqual(searchTools({ category: "Favorites", favorites }).map((tool) => tool.id), ["pdf-split", "percentage-calculator"])
  assert.deepEqual(searchTools({ query: "calculator", category: "Favorites", favorites }).map((tool) => tool.id), ["percentage-calculator"])
  assert.equal(searchTools({ favorites })[0]?.href, "/image-to-pdf")
  assert.deepEqual(searchTools({ favorites, pinFavorites: true }).slice(0, 3).map((tool) => tool.id), [
    "pdf-split", "percentage-calculator", "image-to-pdf",
  ])
  assert.deepEqual(searchTools({ query: "pdf", favorites, pinFavorites: true }), searchTools({ query: "pdf" }))
  assert.deepEqual(getRecentTools(favorites).map((tool) => tool.id), ["percentage-calculator", "pdf-split"])
})
