"use client"

import { useId, useRef, useState, type DragEvent, type ReactNode, type Ref } from "react"
import { FileTextIcon, XIcon } from "@/components/icons"
import { IconButton } from "@/components/ui/button"
import { FormField, Input } from "@/components/ui/field"

type FilePickerProps = {
  id?: string
  label: string
  description?: string
  error?: string
  accept?: string
  multiple?: boolean
  disabled?: boolean
  inputRef?: Ref<HTMLInputElement>
  onFiles: (files: File[]) => void
}

export function FilePicker({
  id,
  label,
  description,
  error,
  accept,
  multiple = false,
  disabled,
  inputRef,
  onFiles,
}: FilePickerProps) {
  const generatedId = useId()
  const dragDepth = useRef(0)
  const [dragging, setDragging] = useState(false)

  function choose(files: File[]) {
    if (!disabled && files.length) onFiles(multiple ? files : files.slice(0, 1))
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    if (!event.dataTransfer.types.includes("Files")) return
    event.preventDefault()
    event.dataTransfer.dropEffect = disabled ? "none" : "copy"
  }

  return (
    <div
      className={`min-w-0 rounded-mds-md border border-dashed p-mds-3 ${dragging && !disabled ? "border-mds-focus-ring bg-mds-accent" : "border-mds-input bg-mds-background"}`}
      onDragOver={handleDragOver}
      onDragEnter={(event) => {
        if (!event.dataTransfer.types.includes("Files")) return
        dragDepth.current += 1
        setDragging(true)
      }}
      onDragLeave={() => {
        dragDepth.current = Math.max(0, dragDepth.current - 1)
        if (!dragDepth.current) setDragging(false)
      }}
      onDrop={(event) => {
        if (!event.dataTransfer.types.includes("Files")) return
        event.preventDefault()
        dragDepth.current = 0
        setDragging(false)
        choose(Array.from(event.dataTransfer.files))
      }}
    >
      <FormField
        id={id ?? generatedId}
        label={label}
        description={description}
        error={error}
        renderControl={(attributes) => (
          <Input
            {...attributes}
            ref={inputRef}
            type="file"
            accept={accept}
            multiple={multiple}
            disabled={disabled}
            className="file:me-mds-2 file:rounded-mds-sm file:bg-mds-secondary file:px-mds-2 file:py-mds-1 file:text-mds-secondary-foreground"
            onChange={(event) => {
              const files = Array.from(event.currentTarget.files ?? [])
              event.currentTarget.value = ""
              choose(files)
            }}
          />
        )}
      />
    </div>
  )
}

export type FileListItem = {
  id: string
  file: Pick<File, "name" | "size">
  status?: ReactNode
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KiB`
  return `${(bytes / 1024 ** 2).toFixed(1)} MiB`
}

export function FileList({ label, items, onRemove, disabled }: {
  label: string
  items: readonly FileListItem[]
  onRemove?: (id: string) => void
  disabled?: boolean
}) {
  const list = useRef<HTMLUListElement>(null)
  return (
    <ul ref={list} aria-label={label} tabIndex={-1} className="grid min-w-0 gap-mds-2">
      {items.map(({ id, file, status }) => (
        <li key={id} className="flex min-w-0 items-center gap-mds-2 rounded-mds-md border border-mds-border bg-mds-surface p-mds-2">
          <FileTextIcon className="size-5 shrink-0 text-mds-muted-foreground" />
          <div className="min-w-0 flex-1">
            <p className="wrap-anywhere text-mds-label">{file.name}</p>
            <p className="text-mds-caption text-mds-muted-foreground">{formatSize(file.size)}</p>
            {status}
          </div>
          {onRemove ? (
            <IconButton
              aria-label={`Remove ${file.name}`}
              icon={<XIcon />}
              disabled={disabled}
              onClick={(event) => {
                if (document.activeElement === event.currentTarget) list.current?.focus({ preventScroll: true })
                onRemove(id)
              }}
            />
          ) : null}
        </li>
      ))}
    </ul>
  )
}
