"use client"

import { useMemo, useState, useSyncExternalStore } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { TextEditor, TextStats } from "@/components/tools/text-processing"
import { ToolActions, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/surface"
import { copyToClipboard } from "@/lib/browser-actions"

type ReadingItem = {
  id: string
  type: string
  announcement: string
}

const sampleMarkup = `<main>
  <header>
    <h1>Quarterly Report</h1>
    <nav aria-label="Report sections">
      <a href="#summary">Summary</a>
      <a href="#details">Details</a>
    </nav>
  </header>

  <section aria-labelledby="summary">
    <h2 id="summary">Executive summary</h2>
    <p>Revenue grew across three product lines.</p>
    <button>Download report</button>
  </section>

  <img src="chart.png" alt="Bar chart showing steady revenue growth" />
</main>`

const subscribeToBrowser = () => () => {}

export function ScreenReaderSimulatorTool() {
  const [markup, setMarkup] = useState(sampleMarkup)
  const [message, setMessage] = useState("Paste HTML to inspect its likely reading order.")

  const browserReady = useSyncExternalStore(subscribeToBrowser, () => true, () => false)
  const readingItems = useMemo(() => browserReady ? parseReadingOrder(markup) : [], [browserReady, markup])
  const transcript = useMemo(
    () => readingItems.map((item, index) => `${index + 1}. ${item.announcement}`).join("\n"),
    [readingItems],
  )
  const stats = useMemo(() => getStats(readingItems), [readingItems])

  async function copyTranscript() {
    if (!transcript) {
      setMessage("Add content before copying.")
      return
    }

    try {
      await copyToClipboard(transcript)
      setMessage("Reading transcript copied.")
    } catch {
      setMessage("Copy failed. Select the transcript and copy it manually.")
    }
  }

  function speakTranscript() {
    if (!transcript) {
      setMessage("Add content before playing.")
      return
    }

    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setMessage("Speech playback is not available in this browser.")
      return
    }

    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(
      readingItems.map((item) => item.announcement).join(". "),
    )
    utterance.rate = 0.92
    window.speechSynthesis.speak(utterance)
    setMessage("Playing simulated screen reader output.")
  }

  function stopSpeech() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel()
    }

    setMessage("Playback stopped.")
  }

  function clearMarkup() {
    setMarkup("")
    setMessage("Markup cleared.")
  }

  function loadSample() {
    setMarkup(sampleMarkup)
    setMessage("Sample markup loaded.")
  }

  return (
    <ToolWorkspace settings={(
      <ToolSettings title="Source">
        <TextEditor
          id="markup"
          label="HTML markup"
          value={markup}
          onChange={(value) => {
            setMarkup(value)
            setMessage("Markup updated.")
          }}
          mono
          rows={17}
          placeholder="<main><h1>Page title</h1><p>Intro text</p></main>"
        />
        <ToolActions>
          <Button variant="secondary" onClick={clearMarkup}>Clear</Button>
          <Button variant="secondary" onClick={loadSample}>Load Sample</Button>
        </ToolActions>
        <p className="text-mds-body-sm text-mds-muted-foreground">
          This is a planning aid for reading order and labels. Always test important interfaces
          with real assistive technology.
        </p>
      </ToolSettings>
    )}>
      <Stack gap={4}>
        <ToolResult title="Reading Order" actions={<Badge tone="neutral">{readingItems.length} stops</Badge>}>
          <Stack>
            <TextStats stats={[
              { label: "Headings", value: stats.headings },
              { label: "Links", value: stats.links },
              { label: "Controls", value: stats.controls },
              { label: "Images", value: stats.images },
            ]} />
            {readingItems.length === 0 ? (
              <p className="rounded-mds-md border border-dashed border-mds-border p-mds-4 text-mds-body-sm text-mds-muted-foreground">
                Simulated announcements will appear here.
              </p>
            ) : (
              <ol role="list" className="space-y-mds-2">
                {readingItems.map((item, index) => (
                  <li key={item.id} className="rounded-mds-md border border-mds-border p-mds-3">
                    <p className="text-mds-caption text-mds-muted-foreground">{index + 1} / {item.type}</p>
                    <p className="mt-mds-1 wrap-anywhere text-mds-body-sm">{item.announcement}</p>
                  </li>
                ))}
              </ol>
            )}
          </Stack>
        </ToolResult>
        <ToolResult title="Simulated Speech">
          <Stack>
            <TextEditor
              id="simulator-transcript"
              label="Simulated screen reader transcript"
              value={transcript}
              rows={8}
              placeholder="Transcript will appear here..."
            />
            <ToolActions>
              <Button variant="secondary" onClick={copyTranscript}>Copy</Button>
              <Button onClick={speakTranscript}>Play</Button>
              <Button variant="secondary" onClick={stopSpeech}>Stop</Button>
            </ToolActions>
            <p role="status" className="text-mds-body-sm text-mds-muted-foreground">{message}</p>
          </Stack>
        </ToolResult>
      </Stack>
    </ToolWorkspace>
  )
}

function parseReadingOrder(markup: string): ReadingItem[] {
  if (!markup.trim()) {
    return []
  }

  const parser = new DOMParser()
  const document = parser.parseFromString(markup, "text/html")
  const items: ReadingItem[] = []
  let index = 0

  function add(type: string, announcement: string) {
    const normalizedAnnouncement = normalizeWhitespace(announcement)
    if (!normalizedAnnouncement) {
      return
    }

    items.push({
      id: `${type}-${index}`,
      type,
      announcement: normalizedAnnouncement,
    })
    index += 1
  }

  function walk(element: Element) {
    if (isHidden(element)) {
      return
    }

    const tagName = element.tagName.toLowerCase()
    const role = element.getAttribute("role")

    if (tagName === "nav" || tagName === "main" || tagName === "aside" || tagName === "header" || tagName === "footer" || tagName === "section" || role) {
      const landmarkName = getAccessibleName(element)
      const landmarkType = role ?? tagName
      if (["nav", "main", "aside", "header", "footer", "section", "banner", "contentinfo", "search", "region"].includes(landmarkType)) {
        add("landmark", `${landmarkType}${landmarkName ? `, ${landmarkName}` : ""}`)
      }
    }

    if (/^h[1-6]$/.test(tagName)) {
      add("heading", `Heading level ${tagName.slice(1)}, ${getText(element)}`)
      return
    }

    if (tagName === "a") {
      add("link", `Link, ${getAccessibleName(element) || getText(element) || "unlabeled link"}`)
      return
    }

    if (tagName === "button") {
      add("button", `Button, ${getAccessibleName(element) || getText(element) || "unlabeled button"}`)
      return
    }

    if (tagName === "img") {
      const alt = element.getAttribute("alt")
      add("image", alt === "" ? "Decorative image" : `Image, ${alt || "missing alt text"}`)
      return
    }

    if (["input", "textarea", "select"].includes(tagName)) {
      add("control", describeControl(element))
      return
    }

    if (tagName === "li") {
      add("list item", `List item, ${getDirectText(element) || getText(element)}`)
    } else if (["p", "blockquote", "figcaption", "dt", "dd"].includes(tagName)) {
      add("text", getDirectText(element) || getText(element))
    }

    Array.from(element.children).forEach(walk)
  }

  Array.from(document.body.children).forEach(walk)
  return items.length > 0 ? items : textFallback(document.body.textContent || markup)
}

function textFallback(value: string): ReadingItem[] {
  return normalizeWhitespace(value)
    .split(/\n+/)
    .map((line) => normalizeWhitespace(line))
    .filter(Boolean)
    .map((line, index) => ({
      id: `text-${index}`,
      type: "text",
      announcement: line,
    }))
}

function getStats(items: ReadingItem[]) {
  return {
    headings: items.filter((item) => item.type === "heading").length,
    links: items.filter((item) => item.type === "link").length,
    controls: items.filter((item) => item.type === "button" || item.type === "control").length,
    images: items.filter((item) => item.type === "image").length,
  }
}

function describeControl(element: Element) {
  const tagName = element.tagName.toLowerCase()
  const inputType = element.getAttribute("type") || (tagName === "select" ? "select" : "text")
  const name = getAccessibleName(element) || "unlabeled field"

  if (tagName === "textarea") {
    return `Text area, ${name}`
  }

  if (tagName === "select") {
    return `Select, ${name}`
  }

  return `${inputType} input, ${name}`
}

function getAccessibleName(element: Element) {
  const ariaLabel = element.getAttribute("aria-label")
  if (ariaLabel) {
    return ariaLabel
  }

  const title = element.getAttribute("title")
  if (title) {
    return title
  }

  const id = element.getAttribute("id")
  if (id) {
    const label = element.ownerDocument.querySelector(`label[for="${CSS.escape(id)}"]`)
    if (label?.textContent) {
      return normalizeWhitespace(label.textContent)
    }
  }

  return ""
}

function getText(element: Element) {
  return normalizeWhitespace(element.textContent || "")
}

function getDirectText(element: Element) {
  const text = Array.from(element.childNodes)
    .filter((node) => node.nodeType === Node.TEXT_NODE)
    .map((node) => node.textContent || "")
    .join(" ")

  return normalizeWhitespace(text)
}

function isHidden(element: Element) {
  return (
    element.getAttribute("aria-hidden") === "true" ||
    element.hasAttribute("hidden") ||
    element.getAttribute("style")?.toLowerCase().includes("display: none") === true
  )
}

function normalizeWhitespace(value: string) {
  return value.replace(/\s+/g, " ").trim()
}
