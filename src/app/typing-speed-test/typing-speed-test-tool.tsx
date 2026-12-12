"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Inline, Stack } from "@/components/layout/layout-primitives"
import { CopyButton, ResetButton } from "@/components/tools/actions"
import { ToolActions, ToolDetails, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/feedback"
import { FormLabel, Textarea } from "@/components/ui/field"
import { Badge } from "@/components/ui/surface"

const durations = [30, 60, 120] as const
type Duration = (typeof durations)[number]
type TestStatus = "idle" | "running" | "finished"

const passages = [
  "Small tools should feel quick, calm, and close at hand. A focused workspace helps everyday tasks move without friction.",
  "Clear writing is built one sentence at a time. When the interface gets out of the way, attention can stay with the work.",
  "Typing practice rewards steady rhythm more than raw speed. Accuracy first, pace second, and the numbers become useful.",
  "Browser utilities are best when they are private, immediate, and simple enough to trust during a busy day.",
]

export function TypingSpeedTestTool() {
  const [duration, setDuration] = useState<Duration>(60)
  const [passageIndex, setPassageIndex] = useState(0)
  const [typedText, setTypedText] = useState("")
  const [secondsLeft, setSecondsLeft] = useState(60)
  const [status, setStatus] = useState<TestStatus>("idle")
  const [message, setMessage] = useState("Start typing to begin the test.")
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const passage = passages[passageIndex]
  const stats = useMemo(
    () => calculateStats(passage, typedText, duration, secondsLeft, status),
    [duration, passage, secondsLeft, status, typedText],
  )
  const progress = Math.min(100, Math.round((typedText.length / passage.length) * 100))

  useEffect(() => {
    if (status !== "running") {
      return
    }

    const interval = window.setInterval(() => {
      setSecondsLeft((currentSeconds) => {
        if (currentSeconds <= 1) {
          window.clearInterval(interval)
          setStatus("finished")
          setMessage("Test finished.")
          return 0
        }

        return currentSeconds - 1
      })
    }, 1000)

    return () => window.clearInterval(interval)
  }, [status])

  function handleTyping(value: string) {
    if (status === "finished") {
      return
    }

    const nextTypedText = value.slice(0, passage.length)

    if (status === "idle") {
      setStatus("running")
      setMessage("Test running.")
    }

    setTypedText(nextTypedText)

    if (nextTypedText.length >= passage.length) {
      setStatus("finished")
      setMessage("Passage completed.")
    }
  }

  function resetTest(nextDuration = duration, nextPassageIndex = passageIndex) {
    setDuration(nextDuration)
    setSecondsLeft(nextDuration)
    setPassageIndex(nextPassageIndex)
    setTypedText("")
    setStatus("idle")
    setMessage("Start typing to begin the test.")
    window.setTimeout(() => inputRef.current?.focus(), 0)
  }

  function nextPassage() {
    resetTest(duration, (passageIndex + 1) % passages.length)
  }

  const summary = [
    `WPM: ${stats.wpm}`,
    `Accuracy: ${stats.accuracy}%`,
    `Correct characters: ${stats.correctCharacters}`,
    `Mistakes: ${stats.mistakes}`,
    `Duration: ${duration} seconds`,
  ].join("\n")

  return (
    <ToolWorkspace
      settings={(
        <Stack>
          <ToolSettings title="Test settings">
            <ToolActions role="group" aria-label="Test duration" gap={2}>
              {durations.map((option) => (
                <Button
                  key={option}
                  variant={duration === option ? "primary" : "secondary"}
                  aria-pressed={duration === option}
                  onClick={() => resetTest(option)}
                >
                  {option}s
                </Button>
              ))}
            </ToolActions>
            <ToolActions gap={2}>
              <ResetButton type="button" label="Restart" onClick={() => resetTest()} />
              <Button variant="secondary" onClick={nextPassage}>New Text</Button>
            </ToolActions>
          </ToolSettings>
          <ToolResult title="Results">
            <Stack>
              <ToolDetails details={[
                { label: "Time", value: formatSeconds(secondsLeft) },
                { label: "WPM", value: String(stats.wpm) },
                { label: "Accuracy", value: `${stats.accuracy}%` },
                { label: "Mistakes", value: String(stats.mistakes) },
                { label: "Status", value: getStatusLabel(status) },
              ]} />
              <ToolActions>
                <CopyButton
                  label="Copy Results"
                  variant="primary"
                  value={summary}
                  announce={false}
                  onResult={(copied) => setMessage(copied ? "Results copied." : "Copy failed. Select the results and copy them manually.")}
                />
              </ToolActions>
            </Stack>
          </ToolResult>
        </Stack>
      )}
    >
      <ToolResult title="Passage" actions={<Badge>{stats.correctCharacters} correct chars</Badge>}>
        <Stack>
          <p
            aria-hidden="true"
            className="wrap-anywhere rounded-mds-md border border-mds-border bg-mds-background p-mds-4 font-mds-mono text-mds-body leading-relaxed"
          >
            {passage.split("").map((character, index) => {
              const typedCharacter = typedText[index]
              const state = typedCharacter === undefined ? "pending" : typedCharacter === character ? "correct" : "wrong"

              return (
                <span
                  key={index}
                  className={
                    state === "correct"
                      ? "bg-mds-success-subtle text-mds-success-text"
                      : state === "wrong"
                        ? "bg-mds-destructive-subtle text-mds-destructive-text underline decoration-wavy"
                        : index === typedText.length
                          ? "border-b-2 border-mds-primary forced-colors:border-[Highlight]"
                          : "text-mds-muted-foreground"
                  }
                >
                  {character}
                </span>
              )
            })}
          </p>
          <p id="typing-passage-text" className="sr-only">{passage}</p>
          <Stack gap={2}>
            <Inline className="justify-between text-mds-label">
              <span id="typing-progress-label">Progress</span>
              <span aria-hidden="true" className="tabular-nums">{progress}%</span>
            </Inline>
            <Progress value={progress} max={100} aria-labelledby="typing-progress-label" />
          </Stack>
          <Stack gap={2}>
            <FormLabel htmlFor="typing-input">Type here</FormLabel>
            <Textarea
              ref={inputRef}
              id="typing-input"
              aria-describedby="typing-passage-text"
              value={typedText}
              onChange={(event) => handleTyping(event.currentTarget.value)}
              rows={7}
              disabled={status === "finished"}
              spellCheck={false}
              placeholder="Start typing the passage above..."
            />
          </Stack>
          <p role="status" className="rounded-mds-md bg-mds-secondary p-mds-3 text-mds-body-sm text-mds-secondary-foreground">
            {message}
          </p>
        </Stack>
      </ToolResult>
    </ToolWorkspace>
  )
}

function calculateStats(
  passage: string,
  typedText: string,
  duration: Duration,
  secondsLeft: number,
  status: TestStatus,
) {
  const elapsedSeconds =
    status === "idle" ? 0 : Math.max(1, Math.min(duration, duration - secondsLeft))
  let correctCharacters = 0
  let mistakes = 0

  for (let index = 0; index < typedText.length; index += 1) {
    if (typedText[index] === passage[index]) {
      correctCharacters += 1
    } else {
      mistakes += 1
    }
  }

  const grossWords = typedText.length / 5
  const correctWords = correctCharacters / 5
  const minutes = elapsedSeconds / 60
  const wpm = minutes > 0 ? Math.round(correctWords / minutes) : 0
  const rawWpm = minutes > 0 ? Math.round(grossWords / minutes) : 0
  const accuracy = typedText.length > 0 ? Math.round((correctCharacters / typedText.length) * 100) : 100

  return {
    wpm,
    rawWpm,
    accuracy,
    mistakes,
    correctCharacters,
  }
}

function formatSeconds(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
}

function getStatusLabel(status: TestStatus) {
  if (status === "running") {
    return "Running"
  }

  if (status === "finished") {
    return "Done"
  }

  return "Ready"
}
