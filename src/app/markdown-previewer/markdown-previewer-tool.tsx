"use client"

import { useMemo, useState } from "react"
import { TextAreaField } from "@/components/form-controls"
import { ActionButton, InfoBox, PanelHeader, SummaryTile, ToolIntro, ToolPanel } from "@/components/tool-page"
import { DropdownMenu } from "@/components/ui/popup"
import { Tabs } from "@/components/ui/tabs"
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
    <>
      <ToolPanel>
        <ToolIntro eyebrow="Text tool" title="Markdown Previewer">
          Draft supported Markdown and inspect the rendered HTML instantly. Use it for notes,
          documentation, README snippets, and layout checks, then copy either the Markdown source
          or the generated HTML for your workflow.
        </ToolIntro>
        <div className="mt-6"><TextAreaField id="markdown-input" label="Markdown input" value={markdown} onChange={(value) => updateMarkdown(value, "Markdown updated.")} rows={18} placeholder="# Heading&#10;&#10;Write Markdown here..." /></div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3"><SummaryTile label="Characters" value={stats.characters} /><SummaryTile label="Words" value={stats.words} /><SummaryTile label="Lines" value={stats.lines} /></div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2"><ActionButton onClick={() => updateMarkdown("", "Workspace cleared.")} variant="secondary">Clear</ActionButton><ActionButton onClick={() => updateMarkdown(sampleMarkdown, "Sample Markdown loaded.")} variant="secondary">Load Sample</ActionButton></div>
      </ToolPanel>

      <ToolPanel>
        <PanelHeader eyebrow="Preview" title="Rendered Output" badge={`${stats.blocks} blocks`} />
        {html !== blockedPreview ? (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <ActionButton onClick={() => setShowRemoteImages(!showRemoteImages)} variant="secondary">
              {showRemoteImages ? "Hide remote images" : "Load remote images"}
            </ActionButton>
            {!showRemoteImages ? (
              <p className="text-sm text-[var(--ink-700)]">Loading images connects your browser to their hosts.</p>
            ) : null}
          </div>
        ) : null}
        <div data-mds-theme="light" className="mt-6 bg-transparent">
          <Tabs
            label="Output view"
            tabs={[
              {
                id: "preview",
                label: "Preview",
                panel: (
                  <div role="region" aria-label="Rendered Markdown preview" className="min-h-[30rem] overflow-auto rounded-[1.2rem] border border-[var(--ink-900)]/10 bg-[var(--page-cream)] px-5 py-4 text-sm leading-7 text-[var(--ink-800)] [&_a]:font-semibold [&_a]:text-[var(--accent-rust)] [&_blockquote]:border-l-4 [&_blockquote]:border-[var(--accent-rust)]/45 [&_blockquote]:pl-4 [&_blockquote]:text-[var(--ink-700)] [&_code]:rounded-md [&_code]:bg-white [&_code]:px-1.5 [&_code]:py-0.5 [&_h1]:mb-4 [&_h1]:text-3xl [&_h1]:font-semibold [&_h2]:mb-3 [&_h2]:mt-5 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:text-xl [&_h3]:font-semibold [&_hr]:my-5 [&_hr]:border-[var(--ink-900)]/10 [&_li]:ml-5 [&_ol]:list-decimal [&_p]:mb-4 [&_pre]:mb-4 [&_pre]:overflow-auto [&_pre]:rounded-[1rem] [&_pre]:bg-white [&_pre]:p-4 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_strong]:font-semibold [&_ul]:list-disc" dangerouslySetInnerHTML={{ __html: preview || "<p>Preview will appear here...</p>" }} />
                ),
              },
              {
                id: "html",
                label: "Generated HTML",
                panelTabStop: false,
                panel: <TextAreaField id="html-output" label="Generated HTML" value={html} readOnly rows={7} placeholder="Generated HTML will appear here..." />,
              },
            ]}
          />
          <div className="mt-5 grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <div role="status"><InfoBox className="leading-normal">{message}</InfoBox></div>
            <DropdownMenu
              label="Copy"
              items={[
                { id: "markdown", label: "Copy Markdown", onSelect: copyMarkdown },
                { id: "html", label: "Copy HTML", onSelect: copyHtml },
              ]}
            />
          </div>
        </div>
      </ToolPanel>
    </>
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
