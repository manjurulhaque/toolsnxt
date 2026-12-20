"use client"

import { useId, useState, type ChangeEvent, type ComponentProps, type KeyboardEvent, type ReactNode } from "react"
import { MaximizeIcon } from "@/components/icons"
import { Inline, Stack } from "@/components/layout/layout-primitives"
import { ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button, IconButton } from "@/components/ui/button"
import { Dialog } from "@/components/ui/dialog"
import { FormLabel, Textarea } from "@/components/ui/field"
import { Badge } from "@/components/ui/surface"

type TextEditorProps = {
  id: string
  label: string
  value: string
  onChange?: (value: string) => void
  run?: { onSubmit: () => void; pending?: boolean }
  placeholder?: string
  rows?: number
  mono?: boolean
  invalid?: boolean
  describedBy?: string
}

export function TextEditor({ id, label, value, onChange, run, placeholder, rows = 9, mono, invalid, describedBy }: TextEditorProps) {
  const titleId = useId()
  const focusFieldId = useId()
  const [expanded, setExpanded] = useState(false)
  const field = {
    value,
    placeholder,
    readOnly: !onChange,
    spellCheck: false,
    "aria-invalid": invalid || undefined,
    "aria-describedby": describedBy,
    "aria-keyshortcuts": run ? "Control+Enter Meta+Enter" : undefined,
    onChange: onChange ? (event: ChangeEvent<HTMLTextAreaElement>) => onChange(event.currentTarget.value) : undefined,
    onKeyDown: run ? (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter" && !event.nativeEvent.isComposing) {
        event.preventDefault()
        if (!run.pending) run.onSubmit()
      }
    } : undefined,
  }

  return (
    <Stack gap={2}>
      <div className="flex items-center justify-between gap-mds-2">
        <FormLabel htmlFor={id}>{label}</FormLabel>
        <IconButton
          icon={<MaximizeIcon />}
          aria-label={`Expand ${label} to focus mode`}
          aria-haspopup="dialog"
          title="Expand to focus mode"
          onClick={() => setExpanded(true)}
        />
      </div>
      <Textarea {...field} id={id} rows={rows} className={mono ? "font-mds-mono" : undefined} />
      {run ? <p className="text-mds-caption text-mds-muted-foreground">Ctrl or Command + Enter to run</p> : null}
      {expanded ? (
        <Dialog labelledBy={titleId} onClose={() => setExpanded(false)}>
          <Stack>
            <h2 id={titleId} className="text-mds-h3">{label} Focus Mode</h2>
            <FormLabel htmlFor={focusFieldId} className="sr-only">{label}</FormLabel>
            <Textarea {...field} id={focusFieldId} rows={14} className={`max-h-[55dvh] ${mono ? "font-mds-mono" : ""}`} />
            <Inline gap={2}>
              {run ? (
                <Button loading={run.pending} onClick={run.onSubmit}>
                  {run.pending ? "Running..." : "Run (Ctrl+Enter)"}
                </Button>
              ) : null}
              <Button variant="secondary" onClick={() => setExpanded(false)}>Exit focus mode</Button>
            </Inline>
          </Stack>
        </Dialog>
      ) : null}
    </Stack>
  )
}

type TextStat = { label: string; value: number }

export function TextStats({ stats }: { stats: readonly TextStat[] }) {
  return (
    <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-mds-2">
      {stats.map(({ label, value }) => (
        <div key={label} className="min-w-0 space-y-mds-1 rounded-mds-md border border-mds-border p-mds-3">
          <dt className="text-mds-caption text-mds-muted-foreground">{label}</dt>
          <dd className="wrap-anywhere text-mds-label tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function TextProcessingWorkspace({
  header,
  source,
  result,
}: {
  header?: ReactNode
  source: { field: TextEditorProps; stats?: readonly TextStat[]; actions: ReactNode }
  result: {
    field: Omit<TextEditorProps, "onChange" | "run">
    title?: string
    controls?: ReactNode
    modeLabel: string
    badgeTone?: ComponentProps<typeof Badge>["tone"]
    message: string
    messageId?: string
    stats?: readonly TextStat[]
    details?: ReactNode
    actions: ReactNode
  }
}) {
  return (
    <ToolWorkspace
      header={header}
      settings={(
        <ToolSettings title="Source">
          <TextEditor {...source.field} />
          {source.stats?.length ? <TextStats stats={source.stats} /> : null}
          {source.actions}
        </ToolSettings>
      )}
    >
      <ToolResult title={result.title ?? "Output"} actions={<Badge tone={result.badgeTone}>{result.modeLabel}</Badge>}>
        <Stack>
          {result.controls}
          <TextEditor {...result.field} />
          {result.stats?.length ? <TextStats stats={result.stats} /> : null}
          {result.details}
          <p id={result.messageId} role="status" className="wrap-anywhere rounded-mds-md bg-mds-secondary p-mds-3 text-mds-body-sm text-mds-secondary-foreground">
            {result.message}
          </p>
          {result.actions}
        </Stack>
      </ToolResult>
    </ToolWorkspace>
  )
}
