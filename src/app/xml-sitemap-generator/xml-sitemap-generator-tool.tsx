"use client"

import { useMemo, useState, useSyncExternalStore } from "react"
import { Grid } from "@/components/layout/layout-primitives"
import { CopyButton, DownloadButton, ResetButton } from "@/components/tools/actions"
import { GeneratorWorkspace } from "@/components/tools/generator"
import { ToolNumberField } from "@/components/tools/number-field"
import { TextEditor } from "@/components/tools/text-processing"
import { ToolActions, ToolSettings } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { FormField, Input, Select } from "@/components/ui/field"
import { Checkbox } from "@/components/ui/selection-controls"
import { SITE_URL } from "@/lib/site"

type ChangeFrequency = "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never"

const samplePaths = ["/", "/about", "/tools/image-converter", "/blog/first-post"].join("\n")
const downloadName = "sitemap.xml"
const subscribeToDate = () => () => {}
const getUtcDate = () => new Date().toISOString().slice(0, 10)
const changeFrequencies: ChangeFrequency[] = [
  "always",
  "hourly",
  "daily",
  "weekly",
  "monthly",
  "yearly",
  "never",
]

export function XmlSitemapGeneratorTool() {
  const [baseUrl, setBaseUrl] = useState(SITE_URL)
  const [pathsText, setPathsText] = useState(samplePaths)
  const [changeFrequency, setChangeFrequency] = useState<ChangeFrequency>("weekly")
  const [priority, setPriority] = useState("0.8")
  const [includeLastModified, setIncludeLastModified] = useState(true)
  const [lastModified, setLastModified] = useState<string | null>(null)
  const [message, setMessage] = useState("Add URLs or paths to generate a sitemap.xml file.")

  const defaultDate = useSyncExternalStore(subscribeToDate, getUtcDate, () => "")
  const date = lastModified ?? defaultDate
  const urls = useMemo(() => buildUrlEntries(baseUrl, pathsText), [baseUrl, pathsText])
  const sitemapXml = useMemo(
    () =>
      generateSitemapXml({
        urls,
        changeFrequency,
        priority,
        lastModified: includeLastModified ? date : "",
      }),
    [changeFrequency, date, includeLastModified, priority, urls],
  )

  const hasEntries = urls.length > 0
  const file = useMemo(() => hasEntries ? {
    blob: new Blob([sitemapXml], { type: "application/xml;charset=utf-8" }),
    name: downloadName,
  } : null, [hasEntries, sitemapXml])

  function clearForm() {
    setPathsText("")
    setMessage("URL list cleared.")
  }

  function loadSample() {
    setBaseUrl(SITE_URL)
    setPathsText(samplePaths)
    setChangeFrequency("weekly")
    setPriority("0.8")
    setIncludeLastModified(true)
    setLastModified(null)
    setMessage("Sample sitemap loaded.")
  }

  return (
    <GeneratorWorkspace
      settings={(
        <ToolSettings title="Sitemap settings">
          <FormField
            id="base-url"
            label="Base URL"
            renderControl={(attributes) => (
              <Input
                {...attributes}
                type="url"
                value={baseUrl}
                onChange={(event) => {
                  setBaseUrl(event.currentTarget.value)
                  setMessage("Base URL updated.")
                }}
                placeholder={SITE_URL}
              />
            )}
          />
          <TextEditor
            id="paths"
            label="URLs or paths"
            value={pathsText}
            onChange={(value) => {
              setPathsText(value)
              setMessage("URL list updated.")
            }}
            rows={10}
            mono
            placeholder={`/\n/pricing\n${SITE_URL}/contact`}
          />
          <Grid gap={3} tabletColumns={2}>
            <FormField id="change-frequency" label="Change frequency" renderControl={(attributes) => (
              <Select
                {...attributes}
                value={changeFrequency}
                onChange={(event) => setChangeFrequency(event.currentTarget.value as ChangeFrequency)}
              >
                {changeFrequencies.map((frequency) => <option key={frequency} value={frequency}>{frequency}</option>)}
              </Select>
            )} />
            <ToolNumberField id="priority" label="Priority" min={0} max={1} step={0.1} value={priority} onChange={setPriority} />
          </Grid>
          <Grid gap={3} tabletColumns={2} className="items-end">
            <Checkbox
              label="Last modified"
              checked={includeLastModified}
              onChange={(event) => setIncludeLastModified(event.currentTarget.checked)}
            />
            <FormField id="last-modified" label="Date" renderControl={(attributes) => (
              <Input
                {...attributes}
                type="date"
                value={date}
                disabled={!includeLastModified}
                onChange={(event) => setLastModified(event.currentTarget.value)}
              />
            )} />
          </Grid>
          <ToolActions gap={2}>
            <ResetButton type="button" label="Clear" onClick={clearForm} />
            <Button variant="secondary" onClick={loadSample}>Load Sample</Button>
          </ToolActions>
        </ToolSettings>
      )}
      preview={{
        title: "Generated XML",
        badge: `${urls.length} URLs`,
        framed: false,
        content: <TextEditor id="sitemap-xml" label="Generated XML sitemap" value={sitemapXml} rows={15} mono />,
      }}
      actions={(
        <ToolActions gap={2}>
          <CopyButton
            label="Copy XML"
            value={hasEntries ? sitemapXml : ""}
            announce={false}
            onEmpty={() => setMessage("Add at least one valid URL or path before copying.")}
            onResult={(copied) => setMessage(copied ? "Sitemap XML copied." : "Copy failed. Select the XML and copy it manually.")}
          />
          <DownloadButton
            variant="primary"
            file={file}
            announce={false}
            onEmpty={() => setMessage("Add at least one valid URL or path before downloading.")}
            onResult={(started) => setMessage(started ? "sitemap.xml download started." : "Could not start the sitemap download.")}
          />
        </ToolActions>
      )}
      message={message}
    />
  )
}

function buildUrlEntries(baseUrl: string, pathsText: string) {
  const normalizedBaseUrl = normalizeBaseUrl(baseUrl)

  return Array.from(
    new Set(
      pathsText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => normalizeUrl(line, normalizedBaseUrl))
        .filter((url): url is string => Boolean(url)),
    ),
  )
}

function normalizeBaseUrl(value: string) {
  const trimmedValue = value.trim().replace(/\/+$/, "")
  if (!trimmedValue) {
    return ""
  }

  return /^https?:\/\//i.test(trimmedValue) ? trimmedValue : `https://${trimmedValue}`
}

function normalizeUrl(value: string, baseUrl: string) {
  if (/^https?:\/\//i.test(value)) {
    return value
  }

  if (!baseUrl) {
    return ""
  }

  const path = value.startsWith("/") ? value : `/${value}`
  return `${baseUrl}${path}`
}

function generateSitemapXml({
  urls,
  changeFrequency,
  priority,
  lastModified,
}: {
  urls: string[]
  changeFrequency: ChangeFrequency
  priority: string
  lastModified: string
}) {
  const normalizedPriority = normalizePriority(priority)
  const urlEntries = urls
    .map((url) => {
      const lines = [`    <loc>${escapeXml(url)}</loc>`]

      if (lastModified) {
        lines.push(`    <lastmod>${escapeXml(lastModified)}</lastmod>`)
      }

      lines.push(`    <changefreq>${changeFrequency}</changefreq>`)
      lines.push(`    <priority>${normalizedPriority}</priority>`)

      return `  <url>\n${lines.join("\n")}\n  </url>`
    })
    .join("\n")

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urlEntries,
    "</urlset>",
  ]
    .filter(Boolean)
    .join("\n")
}

function normalizePriority(value: string) {
  const numericValue = Number(value)
  if (!Number.isFinite(numericValue)) {
    return "0.5"
  }

  return Math.min(Math.max(numericValue, 0), 1).toFixed(1)
}

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}
