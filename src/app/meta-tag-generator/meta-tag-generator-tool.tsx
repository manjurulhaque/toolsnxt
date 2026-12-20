"use client"

/* eslint-disable @next/next/no-img-element */

import { useMemo, useState } from "react"
import { Grid, Stack } from "@/components/layout/layout-primitives"
import { CopyButton, ResetButton } from "@/components/tools/actions"
import { TextEditor } from "@/components/tools/text-processing"
import { ToolActions, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { FormField, Input, Select, Textarea } from "@/components/ui/field"
import { RadioGroup } from "@/components/ui/selection-controls"
import { Badge } from "@/components/ui/surface"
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
  const tags = useMemo(() => generateMetaTags({ title, description, url, siteName, imageUrl, robots, twitterCard }), [description, imageUrl, robots, siteName, title, twitterCard, url])
  const stats = useMemo(() => getMetaStats(title, description), [description, title])

  function clearAll() {
    setTitle(""); setDescription(""); setUrl(""); setSiteName(""); setImageUrl("")
    setRobots("index, follow"); setTwitterCard("summary_large_image"); setMessage("Workspace cleared.")
  }

  function loadSample() {
    setTitle(sample.title); setDescription(sample.description); setUrl(sample.url); setSiteName(sample.siteName)
    setImageUrl(sample.imageUrl); setRobots(sample.robots); setTwitterCard("summary_large_image")
    setMessage("Sample metadata loaded.")
  }

  return (
    <ToolWorkspace
      settings={(
        <ToolSettings title="Page details">
          <TextInput id="meta-title" label="Title" value={title} onChange={setTitle} />
          <FormField
            id="meta-description"
            label="Description"
            renderControl={(attributes) => (
              <Textarea
                {...attributes}
                value={description}
                onChange={(event) => {
                  setDescription(event.currentTarget.value)
                  setMessage("Description updated.")
                }}
                rows={4}
                placeholder="Describe the page..."
              />
            )}
          />
          <TextInput id="meta-url" label="Canonical URL" value={url} onChange={setUrl} />
          <Grid gap={3} tabletColumns={2}>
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
          </Grid>
          <TextInput id="meta-image" label="Social image URL" value={imageUrl} onChange={setImageUrl} />
          <RadioGroup
            name="twitter-card"
            legend="Twitter card type"
            options={twitterCardOptions}
            value={twitterCard}
            onValueChange={(card) => {
              setTwitterCard(card)
              setMessage("Twitter card updated.")
            }}
          />
          <ToolActions gap={2}>
            <ResetButton type="button" label="Clear" onClick={clearAll} />
            <Button variant="secondary" onClick={loadSample}>Load sample</Button>
          </ToolActions>
        </ToolSettings>
      )}
    >
      <Stack>
        <ToolResult title="Search Result" actions={<Badge>{stats.titleLength}/{stats.descriptionLength}</Badge>}>
          <Stack>
            <section aria-label="Search result preview" className="min-w-0 space-y-mds-2 wrap-anywhere rounded-mds-md border border-mds-border bg-mds-background p-mds-4">
              <p className="text-mds-caption text-mds-muted-foreground">{url || `${SITE_URL}/page`}</p>
              <h3 className="text-mds-h4 text-mds-primary">{title || "Page title preview"}</h3>
              <p className="text-mds-body-sm text-mds-muted-foreground">{description || "Meta description preview will appear here."}</p>
            </section>
            <section aria-label="Social card preview" className="min-w-0 space-y-mds-2 wrap-anywhere rounded-mds-md border border-mds-border bg-mds-background p-mds-3">
              <div className="aspect-[1.91/1] overflow-hidden rounded-mds-md border border-mds-border bg-mds-surface">
                {imageUrl ? <img src={imageUrl} alt="" className="h-full w-full object-cover" /> : null}
              </div>
              <p className="text-mds-caption text-mds-muted-foreground">{siteName || "Site name"}</p>
              <h3 className="text-mds-h4">{title || "Social title preview"}</h3>
              <p className="text-mds-body-sm text-mds-muted-foreground">{description || "Social description preview will appear here."}</p>
            </section>
          </Stack>
        </ToolResult>
        <ToolResult title="Generated Tags" actions={<Badge tone="information">{tags.split("\n").filter(Boolean).length} tags</Badge>}>
          <Stack>
            <TextEditor
              id="generated-meta-tags"
              label="Generated meta tags"
              value={tags}
              rows={14}
              mono
              placeholder="Generated meta tags will appear here..."
            />
            <ToolActions>
              <CopyButton
                label="Copy tags"
                variant="primary"
                value={tags}
                onEmpty={() => setMessage("Add page details before copying.")}
                onResult={(copied) => setMessage(copied ? "Meta tags copied." : "Copy failed. Select the tags and copy them manually.")}
              />
            </ToolActions>
            <p role="status" className="wrap-anywhere text-mds-body-sm text-mds-muted-foreground">{message}</p>
          </Stack>
        </ToolResult>
      </Stack>
    </ToolWorkspace>
  )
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
