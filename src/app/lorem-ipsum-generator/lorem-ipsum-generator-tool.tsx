"use client"

import { useMemo, useState, useSyncExternalStore } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { CopyButton, DownloadButton } from "@/components/tools/actions"
import { GeneratorWorkspace } from "@/components/tools/generator"
import { ToolNumberField } from "@/components/tools/number-field"
import { TextEditor, TextStats } from "@/components/tools/text-processing"
import { ToolActions, ToolSettings } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { FormField, Select } from "@/components/ui/field"
import { Checkbox } from "@/components/ui/selection-controls"
import { getTextStats as getBasicTextStats } from "@/lib/browser-actions"

type OutputMode = "paragraphs" | "sentences" | "words"
type WordSet = "classic" | "product" | "editorial"

const wordSets: Record<WordSet, string[]> = {
  classic: ["lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit", "sed", "do", "eiusmod", "tempor", "incididunt", "labore", "dolore", "magna", "aliqua", "ut", "enim", "minim", "veniam", "quis", "nostrud", "exercitation", "ullamco", "laboris", "nisi", "aliquip", "commodo", "consequat"],
  product: ["dashboard", "workflow", "insight", "metric", "customer", "pipeline", "report", "automation", "workspace", "integration", "launch", "conversion", "segment", "journey", "feature", "platform", "strategy", "growth", "signal", "profile", "campaign", "team", "review", "release"],
  editorial: ["story", "archive", "culture", "essay", "chapter", "voice", "journal", "context", "dispatch", "reader", "column", "notebook", "portrait", "season", "memory", "scene", "detail", "letter", "record", "volume", "edition", "passage", "feature", "review"],
}

const modeOptions: Array<{ key: OutputMode; label: string }> = [
  { key: "paragraphs", label: "Paragraphs" },
  { key: "sentences", label: "Sentences" },
  { key: "words", label: "Words" },
]

const wordSetOptions: Array<{ value: WordSet; label: string }> = [
  { value: "classic", label: "Classic lorem" },
  { value: "product", label: "Product UI" },
  { value: "editorial", label: "Editorial" },
]

const presets = [
  { label: "1 Paragraph", mode: "paragraphs", count: "1", wordSet: "classic" },
  { label: "3 Paragraphs", mode: "paragraphs", count: "3", wordSet: "classic" },
  { label: "5 Paragraphs", mode: "paragraphs", count: "5", wordSet: "classic" },
  { label: "50 Words", mode: "words", count: "50", wordSet: "classic" },
  { label: "Product UI", mode: "paragraphs", count: "3", wordSet: "product" },
] as const

const downloadName = "lorem-ipsum.txt"
const subscribeToBrowser = () => () => {}

export function LoremIpsumGeneratorTool() {
  const [mode, setMode] = useState<OutputMode>("paragraphs")
  const [wordSet, setWordSet] = useState<WordSet>("classic")
  const [count, setCount] = useState("4")
  const [startWithLorem, setStartWithLorem] = useState(true)
  const [message, setMessage] = useState("Generate placeholder copy for layouts and mockups.")

  // Generate the random sample after the first client render matches the prerendered page.
  const browserReady = useSyncExternalStore(subscribeToBrowser, () => true, () => false)
  const output = useMemo(
    () => browserReady ? generateLorem({ mode, wordSet, count: clampCount(count, mode), startWithLorem }) : "",
    [browserReady, count, mode, startWithLorem, wordSet],
  )
  const file = useMemo(() => output ? { blob: new Blob([output], { type: "text/plain;charset=utf-8" }), name: downloadName } : null, [output])
  const stats = useMemo(() => getTextStats(output), [output])

  function applyPreset(nextMode: OutputMode, nextCount: string, nextWordSet: WordSet) {
    setMode(nextMode)
    setCount(nextCount)
    setWordSet(nextWordSet)
    setMessage(`Preset: ${nextCount} ${nextMode} (${nextWordSet}) loaded.`)
  }

  return (
    <GeneratorWorkspace
      settings={(
        <ToolSettings title="Generation settings">
          <Stack gap={2}>
            <p id="lorem-mode-label" className="text-mds-label">Output mode</p>
            <ToolActions role="group" aria-labelledby="lorem-mode-label" gap={2}>
              {modeOptions.map(({ key, label }) => (
                <Button
                  key={key}
                  variant={mode === key ? "primary" : "secondary"}
                  aria-pressed={mode === key}
                  onClick={() => {
                    setMode(key)
                    setMessage(`${capitalize(key)} mode selected.`)
                  }}
                >
                  {label}
                </Button>
              ))}
            </ToolActions>
          </Stack>
          <Stack gap={2}>
            <p id="lorem-presets-label" className="text-mds-label">Presets</p>
            <ToolActions role="group" aria-labelledby="lorem-presets-label" gap={2}>
              {presets.map((preset) => (
                <Button key={preset.label} variant="secondary" onClick={() => applyPreset(preset.mode, preset.count, preset.wordSet)}>
                  {preset.label}
                </Button>
              ))}
            </ToolActions>
          </Stack>
          <ToolNumberField
            id="lorem-count"
            label="Quantity"
            min={1}
            max={mode === "words" ? 500 : 50}
            step={1}
            value={count}
            onChange={(value) => {
              setCount(value)
              setMessage("Quantity updated.")
            }}
          />
          <FormField id="word-set" label="Word set" renderControl={(attributes) => (
            <Select {...attributes} value={wordSet} onChange={(event) => {
              setWordSet(event.currentTarget.value as WordSet)
              setMessage("Word set updated.")
            }}>
              {wordSetOptions.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </Select>
          )} />
          <Checkbox
            label="Start with lorem ipsum"
            checked={startWithLorem}
            onChange={(event) => {
              setStartWithLorem(event.currentTarget.checked)
              setMessage("Opening phrase updated.")
            }}
          />
        </ToolSettings>
      )}
      preview={{
        title: "Generated Text",
        badge: `${stats.words} words`,
        framed: false,
        content: (
          <Stack>
            <TextEditor
              id="lorem-output"
              label="Generated text"
              value={output}
              rows={20}
              placeholder="Generated placeholder text will appear here..."
            />
            <TextStats stats={[
              { label: "Characters", value: stats.characters },
              { label: "Sentences", value: stats.sentences },
              { label: "Paragraphs", value: stats.paragraphs },
            ]} />
          </Stack>
        ),
      }}
      actions={(
        <ToolActions gap={2}>
          <CopyButton
            label="Copy Text"
            value={output}
            announce={false}
            onEmpty={() => setMessage("Generate text before copying.")}
            onResult={(copied) => setMessage(copied ? "Placeholder text copied." : "Copy failed. Select the text and copy it manually.")}
          />
          <DownloadButton
            variant="primary"
            file={file}
            announce={false}
            onEmpty={() => setMessage("Generate text before downloading.")}
            onResult={(started) => setMessage(started ? `${downloadName} download started.` : "Could not start the text download.")}
          />
        </ToolActions>
      )}
      message={message}
    />
  )
}

function generateLorem({ mode, wordSet, count, startWithLorem }: { mode: OutputMode; wordSet: WordSet; count: number; startWithLorem: boolean }) {
  const words = wordSets[wordSet]
  if (mode === "words") return buildWords(words, count, startWithLorem).join(" ")
  if (mode === "sentences") return Array.from({ length: count }, (_, index) => buildSentence(words, index === 0 && startWithLorem)).join(" ")
  return Array.from({ length: count }, (_, paragraphIndex) => {
    const sentenceCount = 3 + (paragraphIndex % 3)
    return Array.from({ length: sentenceCount }, (_, sentenceIndex) => buildSentence(words, paragraphIndex === 0 && sentenceIndex === 0 && startWithLorem)).join(" ")
  }).join("\n\n")
}

function buildSentence(words: string[], startWithLorem: boolean) {
  const count = 8 + Math.floor(Math.random() * 8)
  const sentenceWords = buildWords(words, count, startWithLorem)
  sentenceWords[0] = capitalize(sentenceWords[0])
  return `${sentenceWords.join(" ")}.`
}

function buildWords(words: string[], count: number, startWithLorem: boolean) {
  const output = Array.from({ length: count }, (_, index) => words[(index * 7 + count * 3) % words.length])
  if (startWithLorem && words === wordSets.classic && count >= 2) { output[0] = "lorem"; output[1] = "ipsum" }
  return output
}

function clampCount(value: string, mode: OutputMode) {
  const numberValue = Number(value)
  const max = mode === "words" ? 500 : 50
  if (!Number.isFinite(numberValue)) return 1
  return Math.min(Math.max(Math.floor(numberValue), 1), max)
}

function getTextStats(value: string) {
  const trimmedValue = value.trim()
  const basicStats = getBasicTextStats(value)
  return { ...basicStats, words: trimmedValue ? trimmedValue.split(/\s+/).length : 0, sentences: (value.match(/[.!?]/g) ?? []).length, paragraphs: trimmedValue ? trimmedValue.split(/\n\s*\n/).length : 0 }
}

function capitalize(value: string) { return `${value.charAt(0).toUpperCase()}${value.slice(1)}` }
