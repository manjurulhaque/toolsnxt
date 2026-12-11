"use client"

import { useId, type ComponentProps } from "react"
import { TextProcessingWorkspace } from "@/components/tools/text-processing"

type TextWorkspaceProps = ComponentProps<typeof TextProcessingWorkspace>

export function CodeEditorWorkspace({ header, source, result, validation }: Omit<TextWorkspaceProps, "result"> & {
  result: Omit<TextWorkspaceProps["result"], "modeLabel" | "badgeTone" | "message" | "messageId">
  validation: { state: "valid" | "invalid" | "empty"; label: string; message: string }
}) {
  const messageId = useId()
  const invalid = validation.state === "invalid"
  return (
    <TextProcessingWorkspace
      header={header}
      source={{
        ...source,
        field: {
          ...source.field,
          mono: true,
          invalid,
          describedBy: invalid
            ? [source.field.describedBy, messageId].filter(Boolean).join(" ")
            : source.field.describedBy,
        },
      }}
      result={{
        ...result,
        field: { ...result.field, mono: true },
        modeLabel: validation.label,
        badgeTone: validation.state === "valid" ? "success" : invalid ? "destructive" : "neutral",
        message: validation.message,
        messageId,
      }}
    />
  )
}
