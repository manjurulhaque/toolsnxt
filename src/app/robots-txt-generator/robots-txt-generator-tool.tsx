"use client"

import { useMemo, useState } from "react"
import { Grid, Stack } from "@/components/layout/layout-primitives"
import { CopyButton, DownloadButton, ResetButton } from "@/components/tools/actions"
import { GeneratorWorkspace } from "@/components/tools/generator"
import { TextEditor, TextStats } from "@/components/tools/text-processing"
import { ToolActions, ToolSettings } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { FormField, Input, Textarea } from "@/components/ui/field"
import { SITE_URL } from "@/lib/site"

const presets = [
  { id: "public", label: "Public" },
  { id: "block-all", label: "Block All" },
  { id: "admin-private", label: "Private" },
] as const

type Preset = (typeof presets)[number]["id"]

const sampleAllow = "/"
const sampleDisallow = ["/admin", "/api", "/private"].join("\n")

export function RobotsTxtGeneratorTool() {
  const [userAgent, setUserAgent] = useState("*")
  const [allowText, setAllowText] = useState(sampleAllow)
  const [disallowText, setDisallowText] = useState(sampleDisallow)
  const [sitemapUrl, setSitemapUrl] = useState(`${SITE_URL}/sitemap.xml`)
  const [hostUrl, setHostUrl] = useState(SITE_URL)
  const [crawlDelay, setCrawlDelay] = useState("")
  const [message, setMessage] = useState("Add crawler rules to generate robots.txt.")

  const robotsText = useMemo(
    () =>
      generateRobotsTxt({
        userAgent,
        allowText,
        disallowText,
        sitemapUrl,
        hostUrl,
        crawlDelay,
      }),
    [allowText, crawlDelay, disallowText, hostUrl, sitemapUrl, userAgent],
  )
  const stats = useMemo(() => getRobotsStats(robotsText), [robotsText])

  const file = useMemo(() => ({
    blob: new Blob([robotsText], { type: "text/plain;charset=utf-8" }),
    name: "robots.txt",
  }), [robotsText])

  function loadPreset(preset: Preset) {
    if (preset === "public") {
      setUserAgent("*")
      setAllowText("/")
      setDisallowText("")
      setMessage("Public site preset loaded.")
    }

    if (preset === "block-all") {
      setUserAgent("*")
      setAllowText("")
      setDisallowText("/")
      setMessage("Block all preset loaded.")
    }

    if (preset === "admin-private") {
      setUserAgent("*")
      setAllowText("/")
      setDisallowText(sampleDisallow)
      setMessage("Private admin preset loaded.")
    }
  }

  function clearAll() {
    setUserAgent("*")
    setAllowText("")
    setDisallowText("")
    setSitemapUrl("")
    setHostUrl("")
    setCrawlDelay("")
    setMessage("Workspace cleared.")
  }

  return (
    <GeneratorWorkspace
      settings={(
        <ToolSettings title="Crawler rules">
          <ToolActions role="group" aria-label="Rule presets" gap={2}>
            {presets.map(({ id, label }) => (
              <Button key={id} variant="secondary" onClick={() => loadPreset(id)}>{label}</Button>
            ))}
          </ToolActions>
          <Grid gap={3} tabletColumns={2}>
            <TextInput id="robots-agent" label="User-agent" value={userAgent} onChange={setUserAgent} />
            <TextInput id="crawl-delay" label="Crawl delay" value={crawlDelay} onChange={setCrawlDelay} placeholder="Optional seconds" />
          </Grid>
          <Grid gap={3} tabletColumns={2}>
            <PathList
              id="allow-paths"
              label="Allow paths"
              value={allowText}
              onChange={(value) => {
                setAllowText(value)
                setMessage("Allow rules updated.")
              }}
              placeholder={"/\n/public"}
            />
            <PathList
              id="disallow-paths"
              label="Disallow paths"
              value={disallowText}
              onChange={(value) => {
                setDisallowText(value)
                setMessage("Disallow rules updated.")
              }}
              placeholder={"/admin\n/api"}
            />
          </Grid>
          <TextInput
            id="sitemap-url"
            label="Sitemap URL"
            value={sitemapUrl}
            onChange={setSitemapUrl}
            placeholder={`${SITE_URL}/sitemap.xml`}
          />
          <TextInput id="host-url" label="Host" value={hostUrl} onChange={setHostUrl} placeholder={SITE_URL} />
          <ToolActions gap={2}>
            <ResetButton type="button" label="Clear" onClick={clearAll} />
            <Button variant="secondary" onClick={() => loadPreset("admin-private")}>Load Sample</Button>
          </ToolActions>
        </ToolSettings>
      )}
      preview={{
        title: "Generated robots.txt",
        badge: `${stats.directives} ${stats.directives === 1 ? "directive" : "directives"}`,
        framed: false,
        content: (
          <Stack>
            <TextEditor
              id="robots-output"
              label="robots.txt output"
              value={robotsText}
              rows={21}
              mono
              placeholder="Generated robots.txt will appear here..."
            />
            <TextStats stats={[
              { label: "Allow", value: stats.allow },
              { label: "Disallow", value: stats.disallow },
              { label: "Lines", value: stats.lines },
            ]} />
            <Stack gap={2}>
              <h3 className="text-mds-h4">Summary</h3>
              <p className="text-mds-body-sm text-mds-muted-foreground">
                {stats.disallow === 0
                  ? "No blocked paths are listed."
                  : `${stats.disallow} blocked path${stats.disallow === 1 ? "" : "s"} listed.`}{" "}
                {sitemapUrl.trim() ? "A sitemap reference is included." : "No sitemap reference is included."}
              </p>
            </Stack>
          </Stack>
        ),
      }}
      actions={(
        <ToolActions gap={2}>
          <CopyButton
            value={robotsText}
            announce={false}
            onResult={(copied) => setMessage(copied ? "robots.txt copied." : "Copy failed. Select the robots.txt output and copy it manually.")}
          />
          <DownloadButton
            variant="primary"
            file={file}
            announce={false}
            onResult={(started) => setMessage(started ? "robots.txt download started." : "Could not start the robots.txt download.")}
          />
        </ToolActions>
      )}
      message={message}
    />
  )
}

function TextInput({ id, label, value, onChange, placeholder }: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
}) {
  return (
    <FormField id={id} label={label} renderControl={(attributes) => (
      <Input {...attributes} value={value} onChange={(event) => onChange(event.currentTarget.value)} placeholder={placeholder} />
    )} />
  )
}

function PathList({ id, label, value, onChange, placeholder }: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder: string
}) {
  return (
    <FormField id={id} label={label} renderControl={(attributes) => (
      <Textarea
        {...attributes}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        rows={7}
        spellCheck={false}
        placeholder={placeholder}
        className="font-mds-mono"
      />
    )} />
  )
}

function generateRobotsTxt({
  userAgent,
  allowText,
  disallowText,
  sitemapUrl,
  hostUrl,
  crawlDelay,
}: {
  userAgent: string
  allowText: string
  disallowText: string
  sitemapUrl: string
  hostUrl: string
  crawlDelay: string
}) {
  const lines = [`User-agent: ${userAgent.trim() || "*"}`]
  const allowPaths = getPaths(allowText)
  const disallowPaths = getPaths(disallowText)
  const delay = Number(crawlDelay)

  allowPaths.forEach((path) => lines.push(`Allow: ${path}`))
  disallowPaths.forEach((path) => lines.push(`Disallow: ${path}`))

  if (crawlDelay.trim() && Number.isFinite(delay) && delay >= 0) {
    lines.push(`Crawl-delay: ${delay}`)
  }

  if (sitemapUrl.trim()) {
    lines.push("", `Sitemap: ${sitemapUrl.trim()}`)
  }

  if (hostUrl.trim()) {
    lines.push(`Host: ${hostUrl.trim()}`)
  }

  return lines.join("\n")
}

function getPaths(value: string) {
  return Array.from(
    new Set(
      value
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((path) => (path.startsWith("/") || path === "*" ? path : `/${path}`)),
    ),
  )
}

function getRobotsStats(value: string) {
  const lines = value.split(/\r?\n/).filter(Boolean)

  return {
    lines: lines.length,
    allow: lines.filter((line) => line.startsWith("Allow:")).length,
    disallow: lines.filter((line) => line.startsWith("Disallow:")).length,
    directives: lines.filter((line) => line.includes(":")).length,
  }
}
