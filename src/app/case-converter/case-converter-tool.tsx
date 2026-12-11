"use client"

import { useMemo, useState } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { SiteBreadcrumbs } from "@/components/site-breadcrumbs"
import { CopyButton, ResetButton } from "@/components/tools/actions"
import { TextProcessingWorkspace } from "@/components/tools/text-processing"
import { ToolActions, ToolHeader } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/surface"
import { getTextStats } from "@/lib/browser-actions"

type CaseMode =
  | "sentence"
  | "lower"
  | "upper"
  | "title"
  | "camel"
  | "pascal"
  | "snake"
  | "kebab"
  | "constant"

const caseModes: Array<{ key: CaseMode; label: string }> = [
  { key: "sentence", label: "Sentence" },
  { key: "lower", label: "lowercase" },
  { key: "upper", label: "UPPERCASE" },
  { key: "title", label: "Title Case" },
  { key: "camel", label: "camelCase" },
  { key: "pascal", label: "PascalCase" },
  { key: "snake", label: "snake_case" },
  { key: "kebab", label: "kebab-case" },
  { key: "constant", label: "CONSTANT_CASE" },
]

const sampleText = "Make every word land in the right shape."

export function CaseConverterTool() {
  const [inputText, setInputText] = useState(sampleText)
  const [mode, setMode] = useState<CaseMode>("title")
  const [message, setMessage] = useState("Choose a case style to transform your text.")

  const outputText = useMemo(() => convertCase(inputText, mode), [inputText, mode])
  const wordCount = useMemo(() => getWords(inputText).length, [inputText])
  const inputStats = useMemo(() => getTextStats(inputText), [inputText])

  function clearText() {
    setInputText("")
    setMessage("Text cleared.")
  }

  function loadSample() {
    setInputText(sampleText)
    setMessage("Sample text loaded.")
  }

  return (
    <TextProcessingWorkspace
      header={
        <Stack gap={2}>
          <SiteBreadcrumbs section="Text tool" title="Case Converter" />
          <ToolHeader
            title="Case Converter"
            description="Paste text once, then reshape it for headings, code identifiers, filenames, constants, and quick formatting cleanup. Writers, students, developers, editors, designers, marketers, researchers, business users, and content creators can compare supported capitalization styles, review character and word counts, and copy converted text for reuse."
            actions={<Badge tone="success">100% In-Browser</Badge>}
          />
        </Stack>
      }
      source={{
        field: {
          id: "case-input",
          label: "Input text",
          value: inputText,
          placeholder: "Type or paste text here...",
          onChange: (value) => {
            setInputText(value)
            setMessage("Text updated.")
          },
        },
        stats: [
          { label: "Characters", value: inputStats.characters },
          { label: "Words", value: wordCount },
          { label: "Lines", value: inputStats.lines },
        ],
        actions: (
          <ToolActions gap={2}>
            <ResetButton type="button" label="Clear" onClick={clearText} />
            <Button variant="secondary" onClick={loadSample}>Load Sample</Button>
          </ToolActions>
        ),
      }}
      result={{
        field: {
          id: "case-output",
          label: "Converted text",
          value: outputText,
          placeholder: "Converted text will appear here...",
        },
        controls: (
          <ToolActions role="group" aria-label="Case style" gap={2}>
            {caseModes.map(({ key, label }) => (
              <Button
                key={key}
                variant={mode === key ? "primary" : "secondary"}
                aria-pressed={mode === key}
                onClick={() => setMode(key)}
              >
                {label}
              </Button>
            ))}
          </ToolActions>
        ),
        modeLabel: caseModes.find((option) => option.key === mode)?.label ?? "",
        message,
        actions: (
          <ToolActions gap={2}>
            <CopyButton
              label="Copy Result"
              variant="primary"
              value={outputText}
              announce={false}
              onEmpty={() => setMessage("Add text before copying.")}
              onResult={(copied) => setMessage(copied ? "Converted text copied." : "Copy failed. Select the result and copy it manually.")}
            />
          </ToolActions>
        ),
      }}
    />
  )
}

function convertCase(value: string, mode: CaseMode) {
  switch (mode) {
    case "sentence":
      return toSentenceCase(value)
    case "lower":
      return value.toLowerCase()
    case "upper":
      return value.toUpperCase()
    case "title":
      return getWords(value)
        .map(capitalize)
        .join(" ")
    case "camel":
      return getWords(value)
        .map((word, index) => (index === 0 ? word.toLowerCase() : capitalize(word)))
        .join("")
    case "pascal":
      return getWords(value).map(capitalize).join("")
    case "snake":
      return getWords(value).join("_").toLowerCase()
    case "kebab":
      return getWords(value).join("-").toLowerCase()
    case "constant":
      return getWords(value).join("_").toUpperCase()
  }
}

function toSentenceCase(value: string) {
  const lowerText = value.toLowerCase()

  return lowerText.replace(/(^\s*[a-z])|([.!?]\s+[a-z])/g, (match) => match.toUpperCase())
}

function getWords(value: string) {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .match(/[A-Za-z0-9]+/g) ?? []
}

function capitalize(value: string) {
  const lowerValue = value.toLowerCase()
  return `${lowerValue.charAt(0).toUpperCase()}${lowerValue.slice(1)}`
}
