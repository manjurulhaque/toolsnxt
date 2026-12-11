"use client"

import { useId, useMemo, useState } from "react"
import { Grid } from "@/components/layout/layout-primitives"
import { CopyButton } from "@/components/tools/actions"
import { LookupWorkspace } from "@/components/tools/lookup"
import { TextEditor, TextStats } from "@/components/tools/text-processing"
import { ToolHeader } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { FormField, Input } from "@/components/ui/field"
import { getTextStats as getBasicTextStats } from "@/lib/browser-actions"

type RegexFlag = "g" | "i" | "m" | "s" | "u" | "y"
type Match = { value: string; index: number; groups: (string | undefined)[] }
type Segment = { value: string; isMatch: boolean }

const samplePattern = "\\b[A-Z][a-z]+\\b"
const sampleText = [
  "Ada Lovelace wrote notes on the Analytical Engine.",
  "Grace Hopper helped popularize the term debugging.",
  "Katherine Johnson calculated orbital mechanics for NASA.",
].join("\n")
const regexFlags: Array<{ key: RegexFlag; label: string }> = [
  { key: "g", label: "Global" },
  { key: "i", label: "Ignore case" },
  { key: "m", label: "Multiline" },
  { key: "s", label: "Dot all" },
  { key: "u", label: "Unicode" },
  { key: "y", label: "Sticky" },
]

export function RegexTesterTool() {
  const [pattern, setPattern] = useState(samplePattern)
  const [testText, setTestText] = useState(sampleText)
  const [selectedFlags, setSelectedFlags] = useState<RegexFlag[]>(["g"])
  const [feedback, setFeedback] = useState("")
  const errorId = useId()
  const flags = selectedFlags.join("")
  const { error, matches, segments } = useMemo(() => testRegex(pattern, flags, testText), [flags, pattern, testText])
  const { characters, words, lines } = getTextStats(testText)
  const summary = matches.length === 1 ? "1 match" : matches.length + " matches"
  const preview = <MatchPreview segments={segments} />

  function toggleFlag(flag: RegexFlag) {
    setSelectedFlags((currentFlags) =>
      currentFlags.includes(flag) ? currentFlags.filter((currentFlag) => currentFlag !== flag) : [...currentFlags, flag].sort(),
    )
    setFeedback("")
  }

  function clearAll() {
    setPattern("")
    setTestText("")
    setFeedback("Workspace cleared.")
  }

  function loadSample() {
    setPattern(samplePattern)
    setTestText(sampleText)
    setSelectedFlags(["g"])
    setFeedback("Sample regex loaded.")
  }

  return (
    <LookupWorkspace
      header={(
        <ToolHeader
          title="Regex Tester"
          description="Test JavaScript regular expressions against text, inspect highlighted matches and numbered capture groups, and copy matched values. Everything runs in your browser."
        />
      )}
      query={(
        <>
          <FormField
            id="regex-pattern"
            label="Pattern"
            description="Enter a JavaScript pattern without the surrounding slashes."
            describedBy={error ? errorId : undefined}
            renderControl={(attributes) => (
              <div className="flex min-w-0 items-center gap-mds-2 font-mds-mono text-mds-body-sm text-mds-muted-foreground">
                <span aria-hidden="true">/</span>
                <Input
                  {...attributes}
                  aria-invalid={Boolean(error) || undefined}
                  className="font-mds-mono"
                  value={pattern}
                  placeholder="\w+"
                  spellCheck={false}
                  autoCapitalize="off"
                  autoComplete="off"
                  onChange={(event) => { setPattern(event.currentTarget.value); setFeedback("") }}
                />
                <span aria-hidden="true">/{flags}</span>
              </div>
            )}
          />
          <fieldset className="min-w-0 space-y-mds-2">
            <legend className="text-mds-label">Regular expression flags</legend>
            <Grid gap={2} tabletColumns={2}>
              {regexFlags.map(({ key, label }) => (
                <Button
                  key={key}
                  variant={selectedFlags.includes(key) ? "primary" : "secondary"}
                  aria-pressed={selectedFlags.includes(key)}
                  onClick={() => toggleFlag(key)}
                >
                  {key}: {label}
                </Button>
              ))}
            </Grid>
          </fieldset>
          <TextEditor
            id="regex-text"
            label="Test text"
            value={testText}
            onChange={(value) => { setTestText(value); setFeedback("") }}
            placeholder="Paste text to test..."
            rows={13}
          />
          <TextStats stats={[
            { label: "Characters", value: characters },
            { label: "Words", value: words },
            { label: "Lines", value: lines },
          ]} />
        </>
      )}
      queryActions={(
        <>
          <Button variant="secondary" onClick={clearAll}>Clear</Button>
          <Button variant="secondary" onClick={loadSample}>Load Sample</Button>
        </>
      )}
      result={error
        ? { state: "error", summary: "Invalid regex", message: error, errorId }
        : matches.length
          ? { state: "ready", summary, preview, details: <MatchDetails matches={matches} /> }
          : { state: "empty", summary, preview, message: "No matches found." }}
      resultAction={(
        <CopyButton
          label="Copy Matches"
          variant="primary"
          value={matches.map(({ value }) => value).join("\n")}
          allowEmpty={matches.length > 0}
          announce={false}
          onEmpty={() => setFeedback("No matches to copy.")}
          onResult={(copied) => setFeedback(copied ? "Matches copied." : "Copy failed. Select the matches and copy them manually.")}
        />
      )}
      feedback={feedback}
    />
  )
}

function MatchPreview({ segments }: { segments: Segment[] }) {
  return (
    <section
      aria-label="Highlighted regular expression matches"
      className="min-h-24 wrap-anywhere rounded-mds-md border border-mds-border bg-mds-background p-mds-3 font-mds-mono text-mds-body-sm whitespace-pre-wrap"
    >
      {segments.length === 0 ? (
        <span className="text-mds-muted-foreground">Highlighted matches will appear here...</span>
      ) : segments.map(({ value, isMatch }, index) =>
        isMatch
          ? <mark key={index} className="rounded-mds-sm bg-mds-warning-subtle text-mds-warning-text">{value}</mark>
          : <span key={index}>{value}</span>,
      )}
    </section>
  )
}

function MatchDetails({ matches }: { matches: Match[] }) {
  const headingId = useId()

  return (
    <div className="space-y-mds-2">
      <h3 id={headingId} className="text-mds-label">Match Details</h3>
      <section aria-labelledby={headingId} tabIndex={0} className="max-h-[21rem] overflow-auto rounded-mds-md">
        <ol role="list" className="grid gap-mds-2">
          {matches.map(({ value, index, groups }) => (
            <li key={index} className="min-w-0 space-y-mds-2 rounded-mds-md border border-mds-border bg-mds-background p-mds-3">
              <div className="flex flex-wrap justify-between gap-mds-2">
                <code className="min-w-0 wrap-anywhere whitespace-pre-wrap font-mds-mono text-mds-body-sm">{value || "(empty match)"}</code>
                <span className="text-mds-caption text-mds-muted-foreground">index {index}</span>
              </div>
              {groups.map((group, groupIndex) => (
                <div key={groupIndex} className="wrap-anywhere rounded-mds-sm bg-mds-secondary p-mds-2 font-mds-mono text-mds-body-sm whitespace-pre-wrap text-mds-secondary-foreground">
                  {"$" + (groupIndex + 1) + ": " + (group || "(empty)")}
                </div>
              ))}
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}

function testRegex(pattern: string, flags: string, text: string) {
  if (!pattern.trim() || !text) return { error: null, matches: [], segments: [] }
  try {
    const globalFlags = flags.includes("g") ? flags : flags + "g"
    const regex = new RegExp(pattern, globalFlags)
    const matches: Match[] = []
    const segments: Segment[] = []
    let lastIndex = 0
    let match: RegExpExecArray | null

    while ((match = regex.exec(text)) !== null) {
      const [value, ...groups] = match
      const index = match.index
      if (index > lastIndex) segments.push({ value: text.slice(lastIndex, index), isMatch: false })
      segments.push({ value, isMatch: true })
      matches.push({ value, index, groups })
      lastIndex = index + value.length
      if (value.length === 0) {
        const codePoint = regex.unicode ? text.codePointAt(regex.lastIndex) : undefined
        regex.lastIndex += codePoint !== undefined && codePoint > 0xffff ? 2 : 1
      }
    }

    if (lastIndex < text.length) segments.push({ value: text.slice(lastIndex), isMatch: false })
    return { error: null, matches, segments }
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Invalid regular expression.", matches: [], segments: [] }
  }
}

function getTextStats(value: string) {
  const trimmedValue = value.trim()
  const basicStats = getBasicTextStats(value)
  return { ...basicStats, words: trimmedValue ? trimmedValue.split(/\s+/).length : 0 }
}
