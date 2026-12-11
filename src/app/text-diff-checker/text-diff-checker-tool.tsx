"use client"

import { useMemo, useState } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { SiteBreadcrumbs } from "@/components/site-breadcrumbs"
import { CopyButton, ResetButton } from "@/components/tools/actions"
import { ComparisonTable, ComparisonWorkspace, type ComparisonRow } from "@/components/tools/comparison"
import { TextEditor, TextStats } from "@/components/tools/text-processing"
import { ToolActions, ToolHeader } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/selection-controls"
import { Badge } from "@/components/ui/surface"
import { SITE_NAME } from "@/lib/site"

const sampleLeft = `${SITE_NAME}

Fast browser utilities for everyday work.
- JSON Formatter
- CSV to JSON
- Regex Tester`

const sampleRight = `${SITE_NAME}

Fast local browser utilities for everyday work.
- JSON Formatter
- CSV to JSON Converter
- Regex Tester
- Text Diff Checker`

export function TextDiffCheckerTool() {
  const [leftText, setLeftText] = useState(sampleLeft)
  const [rightText, setRightText] = useState(sampleRight)
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false)
  const [ignoreCase, setIgnoreCase] = useState(false)
  const [message, setMessage] = useState("Paste two text blocks to compare them line by line.")

  const diff = useMemo(
    () => buildLineDiff(leftText, rightText, { ignoreWhitespace, ignoreCase }),
    [ignoreCase, ignoreWhitespace, leftText, rightText],
  )
  const summary = useMemo(() => getDiffSummary(diff), [diff])
  const patchText = useMemo(() => createPatchText(diff), [diff])

  function clearAll() {
    setLeftText("")
    setRightText("")
    setMessage("Workspace cleared.")
  }

  function loadSample() {
    setLeftText(sampleLeft)
    setRightText(sampleRight)
    setIgnoreWhitespace(false)
    setIgnoreCase(false)
    setMessage("Sample diff loaded.")
  }

  return (
    <ComparisonWorkspace
      header={
        <Stack gap={3}>
          <SiteBreadcrumbs section="Text tool" title="Text Diff Checker" />
          <ToolHeader
            title="Text Diff Checker"
            description="Compare two text blocks locally, inspect added, removed, and changed lines, then copy a compact plain-text diff."
            actions={<Badge tone="success">100% In-Browser</Badge>}
          />
          <TextStats stats={[
            { label: "Added", value: summary.added },
            { label: "Removed", value: summary.removed },
            { label: "Changed", value: summary.changed },
          ]} />
        </Stack>
      }
      original={
        <TextEditor
          id="left-text"
          label="Original text"
          value={leftText}
          rows={15}
          mono
          placeholder="Paste text here..."
          onChange={(value) => {
            setLeftText(value)
            setMessage("Original text updated.")
          }}
        />
      }
      changed={
        <TextEditor
          id="right-text"
          label="Changed text"
          value={rightText}
          rows={15}
          mono
          placeholder="Paste text here..."
          onChange={(value) => {
            setRightText(value)
            setMessage("Changed text updated.")
          }}
        />
      }
      summary={`${summary.same} unchanged`}
      controls={
        <Stack gap={2}>
          <ToolActions role="group" aria-label="Comparison options" gap={3}>
            <Checkbox
              label="Ignore whitespace"
              checked={ignoreWhitespace}
              onChange={(event) => {
                setIgnoreWhitespace(event.currentTarget.checked)
                setMessage("Whitespace setting updated.")
              }}
            />
            <Checkbox
              label="Ignore case"
              checked={ignoreCase}
              onChange={(event) => {
                setIgnoreCase(event.currentTarget.checked)
                setMessage("Case setting updated.")
              }}
            />
          </ToolActions>
          <ToolActions gap={2}>
            <ResetButton type="button" label="Clear" onClick={clearAll} />
            <Button variant="secondary" onClick={loadSample}>Load Sample</Button>
            <CopyButton
              label="Copy Diff"
              variant="primary"
              value={patchText}
              announce={false}
              onEmpty={() => setMessage("Add text before copying a diff.")}
              onResult={(copied) => setMessage(copied ? "Diff copied." : "Copy failed. Select the diff and copy it manually.")}
            />
          </ToolActions>
        </Stack>
      }
      result={<ComparisonTable rows={diff} emptyMessage="Diff output will appear here." />}
      message={message}
    />
  )
}

function buildLineDiff(
  leftText: string,
  rightText: string,
  options: { ignoreWhitespace: boolean; ignoreCase: boolean },
): ComparisonRow[] {
  const leftLines = leftText ? leftText.split(/\r\n|\r|\n/) : []
  const rightLines = rightText ? rightText.split(/\r\n|\r|\n/) : []
  const maxLength = Math.max(leftLines.length, rightLines.length)

  return Array.from({ length: maxLength }, (_, index) => {
    const left = leftLines[index] ?? ""
    const right = rightLines[index] ?? ""
    const hasLeft = index < leftLines.length
    const hasRight = index < rightLines.length

    if (!hasLeft && hasRight) {
      return { type: "added", left, right, index }
    }

    if (hasLeft && !hasRight) {
      return { type: "removed", left, right, index }
    }

    if (normalizeLine(left, options) === normalizeLine(right, options)) {
      return { type: "same", left, right, index }
    }

    return { type: "changed", left, right, index }
  })
}

function normalizeLine(value: string, options: { ignoreWhitespace: boolean; ignoreCase: boolean }) {
  let normalizedValue = value

  if (options.ignoreWhitespace) {
    normalizedValue = normalizedValue.replace(/\s+/g, " ").trim()
  }

  if (options.ignoreCase) {
    normalizedValue = normalizedValue.toLowerCase()
  }

  return normalizedValue
}

function getDiffSummary(diff: ComparisonRow[]) {
  return diff.reduce(
    (summary, row) => ({
      ...summary,
      [row.type]: summary[row.type] + 1,
    }),
    { same: 0, added: 0, removed: 0, changed: 0 },
  )
}

function createPatchText(diff: ComparisonRow[]) {
  return diff
    .filter((row) => row.type !== "same")
    .map((row) => {
      if (row.type === "added") {
        return `+ ${row.right}`
      }

      if (row.type === "removed") {
        return `- ${row.left}`
      }

      return [`- ${row.left}`, `+ ${row.right}`].join("\n")
    })
    .join("\n")
}
