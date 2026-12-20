"use client"

import { useMemo, useState } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { CopyButton, ResetButton } from "@/components/tools/actions"
import { EmptyState } from "@/components/tools/states"
import { TextEditor, TextStats } from "@/components/tools/text-processing"
import { ToolActions, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/selection-controls"
import { Badge } from "@/components/ui/surface"
import { SITE_NAME } from "@/lib/site"

const sampleText = `${SITE_NAME} keeps small browser utilities close at hand.

Paste text here to count words, characters, sentences, paragraphs, and reading time. The keyword table helps spot repeated terms quickly.`

export function WordCharacterCounterTool() {
  const [text, setText] = useState(sampleText)
  const [excludeSpaces, setExcludeSpaces] = useState(false)
  const [message, setMessage] = useState("Paste text to analyze it locally.")

  const stats = useMemo(() => analyzeText(text, excludeSpaces), [excludeSpaces, text])

  const summary = [
    `Words: ${stats.words}`,
    `Characters: ${stats.characters}`,
    `Sentences: ${stats.sentences}`,
    `Paragraphs: ${stats.paragraphs}`,
    `Reading time: ${stats.readingTime} min`,
  ].join("\n")

  function clearText() {
    setText("")
    setMessage("Text cleared.")
  }

  function loadSample() {
    setText(sampleText)
    setExcludeSpaces(false)
    setMessage("Sample text loaded.")
  }

  return (
    <ToolWorkspace
      settings={(
        <ToolSettings title="Source">
          <TextEditor
            id="counter-input"
            label="Text input"
            value={text}
            onChange={(value) => {
              setText(value)
              setMessage("Text updated.")
            }}
            rows={17}
            placeholder="Type or paste text here..."
          />
          <Checkbox
            label="Exclude spaces from character count"
            checked={excludeSpaces}
            onChange={(event) => {
              setExcludeSpaces(event.currentTarget.checked)
              setMessage("Character counting updated.")
            }}
          />
          <ToolActions gap={2}>
            <ResetButton type="button" label="Clear" onClick={clearText} />
            <Button variant="secondary" onClick={loadSample}>Load Sample</Button>
            <CopyButton
              label="Copy Stats"
              variant="primary"
              value={summary}
              announce={false}
              onResult={(copied) => setMessage(copied ? "Summary copied." : "Copy failed. Select the stats and copy them manually.")}
            />
          </ToolActions>
        </ToolSettings>
      )}
    >
      <Stack>
        <ToolResult title="Text Stats" actions={<Badge>{stats.readingTime} min read</Badge>}>
          <Stack>
            <TextStats stats={[
              { label: "Words", value: stats.words },
              { label: "Characters", value: stats.characters },
              { label: "No Spaces", value: stats.charactersNoSpaces },
              { label: "Sentences", value: stats.sentences },
              { label: "Paragraphs", value: stats.paragraphs },
              { label: "Lines", value: stats.lines },
            ]} />
            <p role="status" className="wrap-anywhere rounded-mds-md bg-mds-secondary p-mds-3 text-mds-body-sm text-mds-secondary-foreground">
              {message}
              <span className="sr-only"> {stats.words} words. {stats.characters} characters.</span>
            </p>
          </Stack>
        </ToolResult>
        <ToolResult title="Top Keywords" actions={<Badge>Top 10</Badge>}>
          {stats.keywords.length ? (
            <div className="min-w-0 rounded-mds-md border border-mds-border">
              <table className="w-full table-fixed text-mds-body-sm">
                <caption className="sr-only">Keyword density</caption>
                <colgroup>
                  <col />
                  <col className="w-1/4" />
                  <col className="w-1/4" />
                </colgroup>
                <thead className="bg-mds-secondary text-mds-caption text-mds-secondary-foreground">
                  <tr>
                    <th scope="col" className="wrap-anywhere p-mds-2 text-start">Keyword</th>
                    <th scope="col" className="wrap-anywhere p-mds-2 text-end">Count</th>
                    <th scope="col" className="wrap-anywhere p-mds-2 text-end">Share</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.keywords.map(({ word, count, percent }) => (
                    <tr key={word} className="border-t border-mds-border align-top">
                      <th scope="row" className="wrap-anywhere p-mds-2 text-start font-medium">{word}</th>
                      <td className="wrap-anywhere p-mds-2 text-end tabular-nums">{count}</td>
                      <td className="wrap-anywhere p-mds-2 text-end tabular-nums">{percent}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <EmptyState title="Keyword density appears after you add words." />}
        </ToolResult>
      </Stack>
    </ToolWorkspace>
  )
}

function analyzeText(value: string, excludeSpaces: boolean) {
  const trimmedValue = value.trim()
  const words = trimmedValue.match(/[A-Za-z0-9']+/g) ?? []
  const keywordCounts = words.reduce<Record<string, number>>((counts, word) => {
    const normalizedWord = word.toLowerCase().replace(/^'+|'+$/g, "")
    if (normalizedWord.length < 3) {
      return counts
    }

    counts[normalizedWord] = (counts[normalizedWord] ?? 0) + 1
    return counts
  }, {})
  const keywords = Object.entries(keywordCounts)
    .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))
    .slice(0, 10)
    .map(([word, count]) => ({
      word,
      count,
      percent: words.length ? ((count / words.length) * 100).toFixed(1) : "0.0",
    }))

  return {
    words: words.length,
    characters: excludeSpaces ? value.replace(/\s/g, "").length : value.length,
    charactersNoSpaces: value.replace(/\s/g, "").length,
    sentences: trimmedValue ? (trimmedValue.match(/[.!?]+(?:\s|$)/g) ?? [trimmedValue]).length : 0,
    paragraphs: trimmedValue ? trimmedValue.split(/\n\s*\n/).length : 0,
    lines: trimmedValue ? value.split(/\r\n|\r|\n/).length : 0,
    readingTime: Math.max(1, Math.ceil(words.length / 200)),
    keywords,
  }
}
