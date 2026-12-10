"use client"

/* eslint-disable @next/next/no-img-element */

import { useMemo, useState } from "react"
import { PanelHeader, ToolIntro, ToolPanel } from "@/components/tool-page"
import { Button } from "@/components/ui/button"
import { FormField, Input, Select, Textarea } from "@/components/ui/field"
import { RadioGroup } from "@/components/ui/selection-controls"
import { Badge, Card, Separator } from "@/components/ui/surface"
import { copyToClipboard } from "@/lib/browser-actions"
import { SITE_NAME, SITE_URL } from "@/lib/site"

type TwitterCard = "summary" | "summary_large_image"

const twitterCardOptions: { value: TwitterCard; label: string }[] = [
  { value: "summary_large_image", label: "Large image" },
  { value: "summary", label: "Summary" },
]

const sample = {
  title: `${SITE_NAME} - Fast Browser Utilities`,
  description: "A compact collection of practical calculators, converters, and generators.",
  url: `${SITE_URL}/tools`,
  siteName: SITE_NAME,
  imageUrl: `${SITE_URL}/og-image.png`,
  robots: "index, follow",
}

export function MetaTagGeneratorTool() {
  const [title, setTitle] = useState(sample.title)
  const [description, setDescription] = useState(sample.description)
  const [url, setUrl] = useState(sample.url)
  const [siteName, setSiteName] = useState(sample.siteName)
  const [imageUrl, setImageUrl] = useState(sample.imageUrl)
  const [robots, setRobots] = useState(sample.robots)
  const [twitterCard, setTwitterCard] = useState<TwitterCard>("summary_large_image")
  const [message, setMessage] = useState("Fill in page details to generate SEO and social tags.")
  const [copying, setCopying] = useState(false)
  const tags = useMemo(() => generateMetaTags({ title, description, url, siteName, imageUrl, robots, twitterCard }), [description, imageUrl, robots, siteName, title, twitterCard, url])
  const stats = useMemo(() => getMetaStats(title, description), [description, title])

  async function copyTags() {
    if (!tags.trim()) { setMessage("Add page details before copying."); return }
    setCopying(true)
    const copied = await copyToClipboard(tags)
    setCopying(false)
    setMessage(copied ? "Meta tags copied." : "Copy failed. Select the tags and copy them manually.")
  }

  function clearAll() {
    setTitle(""); setDescription(""); setUrl(""); setSiteName(""); setImageUrl("")
    setRobots("index, follow"); setTwitterCard("summary_large_image"); setMessage("Workspace cleared.")
  }

  function loadSample() {
    setTitle(sample.title); setDescription(sample.description); setUrl(sample.url); setSiteName(sample.siteName)
    setImageUrl(sample.imageUrl); setRobots(sample.robots); setTwitterCard("summary_large_image")
    setMessage("Sample metadata loaded.")
  }

  return <>
    <Card data-mds-theme="light">
      <ToolIntro eyebrow="SEO tool" title="Meta Tag Generator">Create page title, description, robots, canonical, Open Graph, and Twitter card tags in one browser-based workspace. Review search and social previews while preparing metadata for a website page, article, product, or documentation page.</ToolIntro>
      <div className="mt-6 grid gap-4">
        <TextInput id="meta-title" label="Title" value={title} onChange={setTitle} />
        <FormField
          id="meta-description"
          label="Description"
          renderControl={(attributes) => (
            <Textarea
              {...attributes}
              value={description}
              onChange={(event) => { setDescription(event.target.value); setMessage("Description updated.") }}
              rows={4}
              placeholder="Describe the page..."
            />
          )}
        />
        <TextInput id="meta-url" label="Canonical URL" value={url} onChange={setUrl} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput id="meta-site" label="Site name" value={siteName} onChange={setSiteName} />
          <FormField
            id="meta-robots"
            label="Robots"
            renderControl={(attributes) => (
              <Select
                {...attributes}
                value={robots}
                onChange={(event) => {
                  setRobots(event.currentTarget.value)
                  setMessage("Robots setting updated.")
                }}
              >
                <option value="index, follow">index, follow</option>
                <option value="noindex, follow">noindex, follow</option>
                <option value="index, nofollow">index, nofollow</option>
                <option value="noindex, nofollow">noindex, nofollow</option>
              </Select>
            )}
          />
        </div>
        <TextInput id="meta-image" label="Social image URL" value={imageUrl} onChange={setImageUrl} />
      </div>
      <RadioGroup
        className="mt-5"
        name="twitter-card"
        legend="Twitter card type"
        options={twitterCardOptions}
        value={twitterCard}
        onValueChange={(card) => {
          setTwitterCard(card)
          setMessage("Twitter card updated.")
        }}
      />
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <Button variant="secondary" onClick={clearAll}>Clear</Button>
        <Button variant="secondary" onClick={loadSample}>Load sample</Button>
      </div>
    </Card>
    <div className="space-y-6">
      <ToolPanel><PanelHeader eyebrow="Preview" title="Search Result" badge={`${stats.titleLength}/${stats.descriptionLength}`} /><section aria-label="Search result preview" className="mt-6 rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)] p-5"><p className="break-all text-xs text-[var(--ink-700)]">{url || `${SITE_URL}/page`}</p><h2 className="mt-2 text-xl font-semibold text-blue-700">{title || "Page title preview"}</h2><p className="mt-2 text-sm leading-6 text-[var(--ink-700)]">{description || "Meta description preview will appear here."}</p></section><section aria-label="Social card preview" className="mt-5 rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)] p-4"><div className="aspect-[1.91/1] overflow-hidden rounded-[1rem] border border-[var(--ink-900)]/10 bg-white">{imageUrl ? <img src={imageUrl} alt="" className="h-full w-full object-cover" /> : null}</div><p className="mt-3 text-xs uppercase tracking-[0.16em] text-[var(--ink-700)]">{siteName || "Site name"}</p><h2 className="mt-1 text-lg font-semibold">{title || "Social title preview"}</h2><p className="mt-1 text-sm leading-6 text-[var(--ink-700)]">{description || "Social description preview will appear here."}</p></section></ToolPanel>
      <Card data-mds-theme="light">
        <PanelHeader eyebrow="Markup" title="Generated Tags" />
        <Badge className="mt-2" tone="information">{tags.split("\n").filter(Boolean).length} tags</Badge>
        <div className="mt-5">
          <FormField
            id="generated-meta-tags"
            label="Generated meta tags"
            renderControl={(attributes) => (
              <Textarea
                {...attributes}
                value={tags}
                readOnly
                rows={14}
                spellCheck={false}
                className="font-mds-mono"
                placeholder="Generated meta tags will appear here..."
              />
            )}
          />
        </div>
        <Separator className="my-mds-4" />
        <div className="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
          <p className="text-mds-body-sm text-mds-muted-foreground" role="status">{message}</p>
          <Button onClick={copyTags} loading={copying}>Copy tags</Button>
        </div>
      </Card>
    </div>
  </>
}

function TextInput({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (value: string) => void }) {
  return (
    <FormField
      id={id}
      label={label}
      renderControl={(attributes) => <Input {...attributes} value={value} onChange={(event) => onChange(event.target.value)} />}
    />
  )
}

function generateMetaTags({ title, description, url, siteName, imageUrl, robots, twitterCard }: { title: string; description: string; url: string; siteName: string; imageUrl: string; robots: string; twitterCard: TwitterCard }) {
  const tags = [title ? `<title>${escapeHtml(title)}</title>` : "", description ? `<meta name="description" content="${escapeHtml(description)}">` : "", robots ? `<meta name="robots" content="${escapeHtml(robots)}">` : "", url ? `<link rel="canonical" href="${escapeHtml(url)}">` : "", title ? `<meta property="og:title" content="${escapeHtml(title)}">` : "", description ? `<meta property="og:description" content="${escapeHtml(description)}">` : "", url ? `<meta property="og:url" content="${escapeHtml(url)}">` : "", siteName ? `<meta property="og:site_name" content="${escapeHtml(siteName)}">` : "", imageUrl ? `<meta property="og:image" content="${escapeHtml(imageUrl)}">` : "", `<meta property="og:type" content="website">`, `<meta name="twitter:card" content="${twitterCard}">`, title ? `<meta name="twitter:title" content="${escapeHtml(title)}">` : "", description ? `<meta name="twitter:description" content="${escapeHtml(description)}">` : "", imageUrl ? `<meta name="twitter:image" content="${escapeHtml(imageUrl)}">` : ""]
  return tags.filter(Boolean).join("\n")
}

function escapeHtml(value: string) { return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;") }
function getMetaStats(title: string, description: string) { return { titleLength: title.length, descriptionLength: description.length } }
