"use client"

import { useMemo, useState } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { ResetButton } from "@/components/tools/actions"
import { TextEditor, TextStats } from "@/components/tools/text-processing"
import { ToolActions, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { DropdownMenu } from "@/components/ui/popup"
import { Tabs } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/surface"
import { copyToClipboard, getTextStats } from "@/lib/browser-actions"
import { SITE_NAME, SITE_URL } from "@/lib/site"

const sampleMarkdown = `# Launch Notes

Write Markdown on the left and preview it on the right.

## Highlights

- Supports headings, lists, quotes, code, links, and images.
- Escapes raw HTML before rendering the preview.
- Copies either the Markdown source or generated HTML.

> Small tools should stay fast, local, and easy to trust.

\`\`\`ts
const tool = "Markdown Previewer"
console.log(tool)
\`\`\`

Visit [${SITE_NAME}](${SITE_URL}) for a sample link.`

export function MarkdownPreviewerTool() {
  const [markdown, setMarkdown] = useState(sampleMarkdown)
  const [showRemoteImages, setShowRemoteImages] = useState(false)
  const [message, setMessage] = useState("Edit Markdown to preview it as formatted HTML.")
  const html = useMemo(() => markdownToHtml(markdown), [markdown])
  const blockedPreview = useMemo(() => markdownToHtml(markdown, false), [markdown])
  const preview = showRemoteImages ? html : blockedPreview
  const stats = useMemo(() => getMarkdownStats(markdown), [markdown])

  async function copyMarkdown() {
    if (!markdown.trim()) { setMessage("Add Markdown before copying."); return }
    const copied = await copyToClipboard(markdown)
    setMessage(copied ? "Markdown copied." : "Copy failed. Select the Markdown and copy it manually.")
  }

  async function copyHtml() {
    if (!html.trim()) { setMessage("Add Markdown before copying HTML."); return }
    const copied = await copyToClipboard(html)
    setMessage(copied ? "HTML copied." : "Copy failed. Select the HTML and copy it manually.")
  }

  function updateMarkdown(value: string, status: string) {
    setMarkdown(value)
    setShowRemoteImages(false)
    setMessage(status)
  }

  return (
    <ToolWorkspace
      settings={(
        <ToolSettings title="Source">
          <TextEditor
            id="markdown-input"
            label="Markdown input"
            value={markdown}
            onChange={(value) => updateMarkdown(value, "Markdown updated.")}
            rows={18}
            mono
            placeholder="# Heading&#10;&#10;Write Markdown here..."
          />
          <TextStats stats={[
            { label: "Characters", value: stats.characters },
            { label: "Words", value: stats.words },
            { label: "Lines", value: stats.lines },
          ]} />
          <ToolActions gap={2}>
            <ResetButton type="button" label="Clear" onClick={() => updateMarkdown("", "Workspace cleared.")} />
            <Button variant="secondary" onClick={() => updateMarkdown(sampleMarkdown, "Sample Markdown loaded.")}>
              Load Sample
            </Button>
          </ToolActions>
        </ToolSettings>
      )}
    >
      <ToolResult title="Rendered Output" actions={<Badge>{stats.blocks} blocks</Badge>}>
        <Stack>
          {html !== blockedPreview ? (
            <ToolActions>
              <Button
                variant="secondary"
                aria-describedby={showRemoteImages ? undefined : "markdown-remote-image-note"}
                onClick={() => setShowRemoteImages(!showRemoteImages)}
              >
                {showRemoteImages ? "Hide remote images" : "Load remote images"}
              </Button>
              {!showRemoteImages ? (
                <p id="markdown-remote-image-note" className="text-mds-body-sm text-mds-muted-foreground">
                  Loading images connects your browser to their hosts.
                </p>
              ) : null}
            </ToolActions>
          ) : null}
          <Tabs
            label="Output view"
            tabs={[
              { id: "preview", label: "Preview", panel: <MarkdownPreview html={preview} /> },
              {
                id: "html",
                label: "Generated HTML",
                panelTabStop: false,
                panel: (
                  <TextEditor
                    id="html-output"
                    label="Generated HTML"
                    value={html}
                    rows={7}
                    mono
                    placeholder="Generated HTML will appear here..."
                  />
                ),
              },
            ]}
          />
          <div className="grid min-w-0 items-center gap-mds-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <p role="status" className="wrap-anywhere rounded-mds-md bg-mds-secondary p-mds-3 text-mds-body-sm text-mds-secondary-foreground">
              {message}
            </p>
            <DropdownMenu
              label="Copy"
              items={[
                { id: "markdown", label: "Copy Markdown", onSelect: copyMarkdown },
                { id: "html", label: "Copy HTML", onSelect: copyHtml },
              ]}
            />
          </div>
        </Stack>
      </ToolResult>
    </ToolWorkspace>
  )
}

function MarkdownPreview({ html }: { html: string }) {
  return (
    <div
      role="region"
      aria-label="Rendered Markdown preview"
      className="min-h-[30rem] min-w-0 wrap-anywhere rounded-mds-md border border-mds-border bg-mds-background p-mds-4 text-mds-body-sm
        [&_a]:font-semibold [&_a]:text-mds-primary [&_a]:underline
        [&_blockquote]:border-s-4 [&_blockquote]:border-mds-input [&_blockquote]:ps-mds-4 [&_blockquote]:text-mds-muted-foreground
        [&_code]:rounded-mds-sm [&_code]:bg-mds-secondary [&_code]:px-mds-1
        [&_h1]:mb-mds-4 [&_h1]:text-mds-h2 [&_h2]:my-mds-3 [&_h2]:text-mds-h3 [&_h3]:my-mds-2 [&_h3]:text-mds-h4
        [&_hr]:my-mds-4 [&_hr]:border-mds-border [&_img]:h-auto [&_img]:max-w-full
        [&_li]:ms-mds-5 [&_ol]:list-decimal [&_p]:mb-mds-4 [&_ul]:list-disc
        [&_pre]:mb-mds-4 [&_pre]:whitespace-pre-wrap [&_pre]:rounded-mds-md [&_pre]:bg-mds-secondary [&_pre]:p-mds-4
        [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_strong]:font-semibold"
      dangerouslySetInnerHTML={{ __html: html || "<p>Preview will appear here...</p>" }}
    />
  )
}

export function markdownToHtml(value: string, showRemoteImages = true) {
  const lines = value.replace(/\r\n/g, "\n").split("\n")
  const htmlBlocks: string[] = []
  let paragraphLines: string[] = []
  let listItems: string[] = []
  let listType: "ul" | "ol" | null = null
  let quoteLines: string[] = []
  let codeLines: string[] = []
  let inCodeBlock = false
  const inline = (line: string) => parseInline(line, showRemoteImages)
  function flushParagraph() { if (paragraphLines.length > 0) { htmlBlocks.push(`<p>${inline(paragraphLines.join(" "))}</p>`); paragraphLines = [] } }
  function flushList() { if (listItems.length > 0 && listType) { htmlBlocks.push(`<${listType}>${listItems.map((item) => `<li>${inline(item)}</li>`).join("")}</${listType}>`); listItems = []; listType = null } }
  function flushQuote() { if (quoteLines.length > 0) { htmlBlocks.push(`<blockquote>${quoteLines.map((line) => `<p>${inline(line)}</p>`).join("")}</blockquote>`); quoteLines = [] } }
  lines.forEach((line) => {
    if (line.trim().startsWith("```")) { if (inCodeBlock) { htmlBlocks.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`); codeLines = []; inCodeBlock = false } else { flushParagraph(); flushList(); flushQuote(); inCodeBlock = true } return }
    if (inCodeBlock) { codeLines.push(line); return }
    const trimmedLine = line.trim()
    if (!trimmedLine) { flushParagraph(); flushList(); flushQuote(); return }
    const headingMatch = trimmedLine.match(/^(#{1,6})\s+(.+)$/)
    if (headingMatch) { flushParagraph(); flushList(); flushQuote(); htmlBlocks.push(`<h${headingMatch[1].length}>${inline(headingMatch[2])}</h${headingMatch[1].length}>`); return }
    if (/^[-*_]{3,}$/.test(trimmedLine)) { flushParagraph(); flushList(); flushQuote(); htmlBlocks.push("<hr>"); return }
    const quoteMatch = trimmedLine.match(/^>\s?(.*)$/)
    if (quoteMatch) { flushParagraph(); flushList(); quoteLines.push(quoteMatch[1]); return }
    const unorderedMatch = trimmedLine.match(/^[-*]\s+(.+)$/)
    const orderedMatch = trimmedLine.match(/^\d+\.\s+(.+)$/)
    if (unorderedMatch || orderedMatch) { const nextType = unorderedMatch ? "ul" : "ol"; flushParagraph(); flushQuote(); if (listType && listType !== nextType) flushList(); listType = nextType; listItems.push(unorderedMatch?.[1] ?? orderedMatch?.[1] ?? ""); return }
    flushList(); flushQuote(); paragraphLines.push(trimmedLine)
  })
  if (inCodeBlock) htmlBlocks.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`)
  flushParagraph(); flushList(); flushQuote()
  return htmlBlocks.join("\n")
}

function parseInline(value: string, showRemoteImages: boolean) {
  // Tokens stay opaque while emphasis is applied, including inside URLs and attributes.
  value = value.replace(/\0/g, "\uFFFD")
  const fragments: string[] = []
  const tokens = value.matchAll(/`([^`]+)`|(!?)\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)/g)
  let text = ""
  let offset = 0

  for (const match of tokens) {
    const [token, code, image, label, url] = match
    text += value.slice(offset, match.index) + `\0${fragments.length}\0`
    if (code !== undefined) {
      fragments.push(`<code>${escapeHtml(code)}</code>`)
    } else if (image) {
      const alt = escapeHtml(label)
      fragments.push(showRemoteImages
        ? `<img src="${escapeHtml(url)}" alt="${alt}" referrerpolicy="no-referrer">`
        : `<span>Remote image hidden${alt ? ` (${alt})` : ""}</span>`)
    } else {
      fragments.push(`<a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${formatInlineText(label)}</a>`)
    }
    offset = match.index + token.length
  }

  return formatInlineText(text + value.slice(offset)).replace(/\0(\d+)\0/g, (_, index) => fragments[Number(index)])
}

function formatInlineText(value: string) {
  return escapeHtml(value).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/__([^_]+)__/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>").replace(/_([^_]+)_/g, "<em>$1</em>")
}

function escapeHtml(value: string) { return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;") }

function getMarkdownStats(value: string) {
  const trimmedValue = value.trim()
  const textStats = getTextStats(value)
  return { ...textStats, words: trimmedValue ? trimmedValue.split(/\s+/).length : 0, blocks: trimmedValue ? trimmedValue.split(/\n\s*\n/).length : 0 }
}
