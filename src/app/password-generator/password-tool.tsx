"use client"

import { useState } from "react"
import { Grid, Stack } from "@/components/layout/layout-primitives"
import { CopyButton } from "@/components/tools/actions"
import { GeneratorWorkspace } from "@/components/tools/generator"
import { ToolNumberField } from "@/components/tools/number-field"
import { EmptyState } from "@/components/tools/states"
import { ToolActions, ToolResult, ToolSettings } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { FormField, Input, Textarea } from "@/components/ui/field"
import { Checkbox, Slider } from "@/components/ui/selection-controls"
import { effWords } from "./eff-wordlist"

type Mode = "password" | "passphrase"
type GeneratedValue = { value: string; entropyBits: number }

const modes = [
  { value: "password", label: "Password" },
  { value: "passphrase", label: "Passphrase" },
] as const

const presets = [
  { value: "standard", label: "16 Chars" },
  { value: "high-security", label: "24 Chars (Max)" },
  { value: "passphrase", label: "4-Word Phrase" },
  { value: "pin", label: "6-Digit PIN" },
] as const

const lowercase = "abcdefghijklmnopqrstuvwxyz"
const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
const numbers = "0123456789"
const symbols = "!@#$%^&*()-_=+[]{};:,.?/|~"

export function PasswordTool() {
  const [mode, setMode] = useState<Mode>("password")
  const [length, setLength] = useState("18")
  const [wordCount, setWordCount] = useState("4")
  const [separator, setSeparator] = useState("-")
  const [useLowercase, setUseLowercase] = useState(true)
  const [useUppercase, setUseUppercase] = useState(true)
  const [useNumbers, setUseNumbers] = useState(true)
  const [useSymbols, setUseSymbols] = useState(true)
  const [avoidAmbiguous, setAvoidAmbiguous] = useState(true)
  const [generated, setGenerated] = useState<GeneratedValue | null>(null)
  const [history, setHistory] = useState<string[]>([])
  const [message, setMessage] = useState("Generate a strong password locally in your browser.")

  const strength = generated ? estimateStrength(generated.entropyBits) : null
  const safeLength = clampNumber(length, 8, 128, 18)

  function recordGenerated(result: GeneratedValue, status: string) {
    setGenerated(result)
    setHistory((current) => [result.value, ...current.filter((item) => item !== result.value)].slice(0, 6))
    setMessage(status)
  }

  function applyPreset(presetName: (typeof presets)[number]["value"]) {
    if (presetName === "standard") {
      setMode("password")
      setLength("16")
      setUseLowercase(true)
      setUseUppercase(true)
      setUseNumbers(true)
      setUseSymbols(true)
      setAvoidAmbiguous(true)
      recordGenerated(generatePassword(16, true, true, true, true, true), "Standard (16 chars) preset applied.")
    } else if (presetName === "high-security") {
      setMode("password")
      setLength("24")
      setUseLowercase(true)
      setUseUppercase(true)
      setUseNumbers(true)
      setUseSymbols(true)
      setAvoidAmbiguous(false)
      recordGenerated(generatePassword(24, true, true, true, true, false), "High Security (24 chars) preset applied.")
    } else if (presetName === "passphrase") {
      setMode("passphrase")
      setWordCount("4")
      setSeparator("-")
      recordGenerated(generatePassphrase(4, "-"), "4-Word Passphrase preset applied.")
    } else if (presetName === "pin") {
      setMode("password")
      setLength("6")
      setUseLowercase(false)
      setUseUppercase(false)
      setUseNumbers(true)
      setUseSymbols(false)
      setAvoidAmbiguous(false)
      recordGenerated(generatePassword(6, false, false, true, false, false), "6-Digit PIN preset applied.")
    }
  }

  function generateNext() {
    try {
      const nextValue =
        mode === "password"
          ? generatePassword(
              safeLength,
              useLowercase,
              useUppercase,
              useNumbers,
              useSymbols,
              avoidAmbiguous,
            )
          : generatePassphrase(clampNumber(wordCount, 3, 10, 4), separator)

      recordGenerated(nextValue, "New value generated.")
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not generate a password.")
    }
  }

  function handleCopyResult(copied: boolean) {
    setMessage(copied ? "Copied to clipboard." : "Copy failed. Select the value and copy it manually.")
  }

  function clearHistory() {
    setHistory([])
    setMessage("History cleared.")
  }

  return (
    <GeneratorWorkspace
      settings={(
        <ToolSettings title="Generation settings">
          <ToolActions role="group" aria-label="Generation mode" gap={2}>
            {modes.map(({ value, label }) => (
              <Button
                key={value}
                variant={mode === value ? "primary" : "secondary"}
                aria-pressed={mode === value}
                onClick={() => {
                  setMode(value)
                  setMessage(`${label} mode selected.`)
                }}
              >
                {label}
              </Button>
            ))}
          </ToolActions>
          <Stack gap={2}>
            <p id="password-presets-label" className="text-mds-label">Presets</p>
            <ToolActions role="group" aria-labelledby="password-presets-label" gap={2}>
              {presets.map(({ value, label }) => (
                <Button key={value} variant="secondary" onClick={() => applyPreset(value)}>{label}</Button>
              ))}
            </ToolActions>
          </Stack>
          {mode === "password" ? (
            <Stack>
              <FormField
                id="password-length"
                label={<>Length <span aria-hidden="true">{safeLength}</span></>}
                renderControl={(attributes) => (
                  <Slider
                    {...attributes}
                    min={8}
                    max={128}
                    value={safeLength}
                    aria-valuetext={`${safeLength} characters`}
                    onChange={(event) => setLength(event.currentTarget.value)}
                  />
                )}
              />
              <Grid gap={2} tabletColumns={2} role="group" aria-label="Character sets and exclusions">
                <Checkbox label="Lowercase" checked={useLowercase} onChange={(event) => setUseLowercase(event.currentTarget.checked)} />
                <Checkbox label="Uppercase" checked={useUppercase} onChange={(event) => setUseUppercase(event.currentTarget.checked)} />
                <Checkbox label="Numbers" checked={useNumbers} onChange={(event) => setUseNumbers(event.currentTarget.checked)} />
                <Checkbox label="Symbols" checked={useSymbols} onChange={(event) => setUseSymbols(event.currentTarget.checked)} />
                <Checkbox label="Avoid ambiguous" checked={avoidAmbiguous} onChange={(event) => setAvoidAmbiguous(event.currentTarget.checked)} />
              </Grid>
            </Stack>
          ) : (
            <Grid gap={3} tabletColumns={2}>
              <ToolNumberField id="word-count" label="Words" min={3} max={10} step={1} value={wordCount} onChange={setWordCount} />
              <FormField id="separator" label="Separator" renderControl={(attributes) => (
                <Input {...attributes} value={separator} maxLength={3} onChange={(event) => setSeparator(event.currentTarget.value)} />
              )} />
            </Grid>
          )}
          <ToolActions>
            <Button onClick={generateNext}>Generate</Button>
          </ToolActions>
        </ToolSettings>
      )}
      preview={{
        title: "Generated Value",
        badge: strength?.label,
        framed: false,
        emptyTitle: "Select Generate or choose a preset to create a value.",
        content: generated && strength ? (
          <Stack gap={3}>
            <Textarea
              id="password-output"
              aria-label="Generated value"
              aria-describedby="password-strength"
              value={generated.value}
              readOnly
              spellCheck={false}
              rows={3}
              className="font-mds-mono break-all"
            />
            <div className="h-2 overflow-hidden rounded-mds-full bg-mds-secondary" aria-hidden="true">
              <div className={`h-full ${strength.color}`} style={{ width: `${Math.min(100, generated.entropyBits)}%` }} />
            </div>
            <p id="password-strength" className="text-mds-body-sm text-mds-muted-foreground">
              {strength.label} strength · {Math.floor(generated.entropyBits)} estimated bits of entropy
            </p>
          </Stack>
        ) : null,
      }}
      actions={(
        <ToolActions gap={2}>
          <CopyButton value={generated?.value ?? ""} announce={false} onResult={handleCopyResult} />
          <Button variant="accent" onClick={generateNext} disabled={!generated}>Regenerate</Button>
        </ToolActions>
      )}
      message={message}
      details={(
        <ToolResult title="Session History">
          <Stack gap={3}>
            {history.length ? (
              <ul className="grid min-w-0 gap-mds-2">
                {history.map((item) => (
                  <li key={item} className="min-w-0">
                    <CopyButton
                      label={item}
                      value={item}
                      announce={false}
                      onResult={handleCopyResult}
                      className="w-full justify-start! wrap-anywhere text-start! font-mds-mono"
                    />
                  </li>
                ))}
              </ul>
            ) : <EmptyState title="Generated values will appear here for this session." />}
            <ToolActions>
              <Button variant="secondary" onClick={clearHistory}>Clear History</Button>
            </ToolActions>
          </Stack>
        </ToolResult>
      )}
    />
  )
}

function generatePassword(
  length: number,
  includeLowercase: boolean,
  includeUppercase: boolean,
  includeNumbers: boolean,
  includeSymbols: boolean,
  avoidAmbiguous: boolean,
) {
  const selectedSets = [
    includeLowercase ? lowercase : "",
    includeUppercase ? uppercase : "",
    includeNumbers ? numbers : "",
    includeSymbols ? symbols : "",
  ].filter(Boolean)

  if (selectedSets.length === 0) {
    throw new Error("Choose at least one character set.")
  }

  const cleanedSets = selectedSets.map((set) => (avoidAmbiguous ? removeAmbiguous(set) : set))
  const pool = cleanedSets.join("")
  const required = cleanedSets.map((set) => randomCharacter(set))
  const remaining = Array.from({ length: Math.max(0, length - required.length) }, () => randomCharacter(pool))

  // For any fixed shuffle, the independent picks give this lower bound on entropy.
  const entropyBits = cleanedSets.reduce((bits, set) => bits + Math.log2(set.length), 0)
    + remaining.length * Math.log2(pool.length)
  return { value: shuffle([...required, ...remaining]).join(""), entropyBits }
}

function generatePassphrase(count: number, separator: string) {
  const selectedWords = Array.from({ length: count }, () => effWords[randomInteger(effWords.length)])
  const joiner = separator || "-"
  const suffix = String(randomInteger(90) + 10)
  const phrase = selectedWords.join(joiner)
  const entropyBits = count * Math.log2(effWords.length) + Math.log2(90)
    - separatorAmbiguity(phrase, joiner, count - 1)
  return { value: `${phrase}${joiner}${suffix}`, entropyBits }
}

function separatorAmbiguity(phrase: string, separator: string, boundaries: number) {
  let occurrences = 0
  for (let index = phrase.indexOf(separator); index !== -1; index = phrase.indexOf(separator, index + 1)) {
    occurrences += 1
  }

  // A separator can also occur inside a word. Allow for every possible choice of boundaries.
  let ambiguityBits = 0
  for (let index = 0; index < boundaries; index += 1) {
    ambiguityBits += Math.log2((occurrences - index) / (index + 1))
  }
  return ambiguityBits
}

function estimateStrength(bits: number) {
  if (bits >= 80) {
    return { label: "Very strong", color: "bg-mds-success" }
  }

  if (bits >= 64) {
    return { label: "Strong", color: "bg-mds-success" }
  }

  if (bits >= 40) {
    return { label: "Moderate", color: "bg-mds-warning" }
  }

  return { label: "Weak", color: "bg-mds-destructive" }
}

function removeAmbiguous(value: string) {
  return value.replace(/[Il1O0]/g, "")
}

function randomCharacter(value: string) {
  return value[randomInteger(value.length)]
}

function shuffle(values: string[]) {
  const nextValues = [...values]

  for (let index = nextValues.length - 1; index > 0; index -= 1) {
    const swapIndex = randomInteger(index + 1)
    ;[nextValues[index], nextValues[swapIndex]] = [nextValues[swapIndex], nextValues[index]]
  }

  return nextValues
}

function randomInteger(max: number) {
  const array = new Uint32Array(1)
  const range = 2 ** 32
  const limit = range - (range % max)
  do {
    crypto.getRandomValues(array)
  } while (array[0] >= limit)
  return array[0] % max
}

function clampNumber(value: string, min: number, max: number, fallback: number) {
  const numericValue = Number(value)

  if (!Number.isFinite(numericValue)) {
    return fallback
  }

  return Math.min(Math.max(Math.floor(numericValue), min), max)
}
