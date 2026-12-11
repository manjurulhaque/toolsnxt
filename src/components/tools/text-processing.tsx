"use client"

import { useId, useState, type ChangeEvent, type ReactNode } from "react"
import { MaximizeIcon } from "@/components/icons"
import { Stack } from "@/components/layout/layout-primitives"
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
  placeholder?: string
}

function TextEditor({ id, label, value, onChange, placeholder }: TextEditorProps) {
  const titleId = useId()
  const focusFieldId = useId()
  const [expanded, setExpanded] = useState(false)
  const field = {
    value,
    placeholder,
    readOnly: !onChange,
    spellCheck: false,
    onChange: onChange ? (event: ChangeEvent<HTMLTextAreaElement>) => onChange(event.currentTarget.value) : undefined,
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
      <Textarea {...field} id={id} rows={9} />
      {expanded ? (
        <Dialog labelledBy={titleId} onClose={() => setExpanded(false)}>
          <Stack>
            <h2 id={titleId} className="text-mds-h3">{label} Focus Mode</h2>
            <FormLabel htmlFor={focusFieldId} className="sr-only">{label}</FormLabel>
            <Textarea {...field} id={focusFieldId} rows={14} className="max-h-[55dvh]" />
            <div>
              <Button variant="secondary" onClick={() => setExpanded(false)}>Exit focus mode</Button>
            </div>
          </Stack>
        </Dialog>
      ) : null}
    </Stack>
  )
}

export function TextProcessingWorkspace({
  header,
  source,
  result,
}: {
  header: ReactNode
  source: { field: TextEditorProps; stats: readonly { label: string; value: number }[]; actions: ReactNode }
  result: {
    field: Omit<TextEditorProps, "onChange">
    controls: ReactNode
    modeLabel: string
    message: string
    actions: ReactNode
  }
}) {
  return (
    <ToolWorkspace
      header={header}
      settings={(
        <ToolSettings title="Source">
          <TextEditor {...source.field} />
          <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-mds-2">
            {source.stats.map(({ label, value }) => (
              <div key={label} className="min-w-0 space-y-mds-1 rounded-mds-md border border-mds-border p-mds-3">
                <dt className="text-mds-caption text-mds-muted-foreground">{label}</dt>
                <dd className="wrap-anywhere text-mds-label tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          {source.actions}
        </ToolSettings>
      )}
    >
      <ToolResult title="Output" actions={<Badge>{result.modeLabel}</Badge>}>
        <Stack>
          {result.controls}
          <TextEditor {...result.field} />
          <p role="status" className="wrap-anywhere rounded-mds-md bg-mds-secondary p-mds-3 text-mds-body-sm text-mds-secondary-foreground">
            {result.message}
          </p>
          {result.actions}
        </Stack>
      </ToolResult>
    </ToolWorkspace>
  )
}
