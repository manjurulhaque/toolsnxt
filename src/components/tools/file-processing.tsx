"use client"

import { useRef, type ReactNode } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { FileList, FilePicker, type FileListItem } from "@/components/tools/files"
import { ErrorState, LoadingState } from "@/components/tools/states"
import { ToolSettings } from "@/components/tools/workspace"

export function FileProcessingWorkspace({
  sourceTitle,
  pickerLabel,
  description,
  accept,
  onFile,
  selectedFile,
  onClear,
  openingLabel,
  error,
  children,
}: {
  sourceTitle: string
  pickerLabel: string
  description: string
  accept: string
  onFile: (file: File) => void
  selectedFile?: FileListItem
  onClear: () => void
  openingLabel?: string
  error?: string
  children?: ReactNode
}) {
  const picker = useRef<HTMLInputElement>(null)
  return (
    <Stack gap={6}>
      <ToolSettings title={sourceTitle}>
        <FilePicker
          inputRef={picker}
          label={pickerLabel}
          description={description}
          accept={accept}
          disabled={Boolean(openingLabel)}
          onFiles={([file]) => {
            if (file) onFile(file)
          }}
        />
        {selectedFile ? (
          <FileList
            label="Selected file"
            items={[selectedFile]}
            disabled={Boolean(openingLabel)}
            onRemove={() => {
              picker.current?.focus({ preventScroll: true })
              onClear()
            }}
          />
        ) : null}
        {openingLabel ? <LoadingState label={openingLabel} /> : null}
        {error ? <ErrorState title={error} /> : null}
      </ToolSettings>
      {children}
    </Stack>
  )
}
