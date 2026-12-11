import type { Meta, StoryObj } from "@storybook/react-vite"
import { useEffect, useRef, useState } from "react"
import { ToastContainer } from "../../src/components/toast"
import { CopyButton, DownloadButton, ResetButton } from "../../src/components/tools/actions"
import { FileList, FilePicker } from "../../src/components/tools/files"
import { EmptyState, ErrorState, LoadingState, ProcessingIndicator } from "../../src/components/tools/states"
import { AdvancedSettings, ToolActions, ToolHeader, ToolResult, ToolSettings, ToolWorkspace } from "../../src/components/tools/workspace"
import { Button } from "../../src/components/ui/button"
import { Skeleton } from "../../src/components/ui/feedback"
import { Checkbox } from "../../src/components/ui/selection-controls"

const meta = {
  title: "MDS/Tool workspaces",
  parameters: { docs: { description: { component: "Shared workspace slots, file selection, and states exercised with a local file report." } } },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

function FileReport() {
  const nextId = useRef(0)
  const [files, setFiles] = useState<{ id: string; file: File }[]>([])
  const [includeSize, setIncludeSize] = useState(false)
  const [error, setError] = useState("")
  const [pending, setPending] = useState<string | null>(null)
  const [output, setOutput] = useState("")

  useEffect(() => {
    if (pending === null) return
    // Keep the pending state available long enough to exercise cancellation in the fixture.
    const timeout = window.setTimeout(() => {
      setOutput(pending)
      setPending(null)
    }, 1500)
    return () => window.clearTimeout(timeout)
  }, [pending])

  function addFiles(selected: File[]) {
    if (selected.some((file) => !file.name.toLowerCase().endsWith(".txt"))) {
      setError("Choose text files ending in .txt.")
      return
    }
    const added = selected.map((file) => ({ id: String(nextId.current++), file }))
    setFiles((current) => [...current, ...added])
    setError("")
    setOutput("")
  }

  const processing = pending !== null
  const download = output ? { blob: new Blob([output], { type: "text/plain" }), name: "file-report.txt" } : null

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (processing || !files.length || error) return
        setOutput("")
        setPending(files.map(({ file }) => includeSize ? `${file.name} (${file.size} B)` : file.name).join("\n"))
      }}
      onReset={() => {
        setFiles([])
        setIncludeSize(false)
        setError("")
        setPending(null)
        setOutput("")
      }}
    >
      <ToolWorkspace
        header={<ToolHeader title="File report" description="List the names of selected text files." />}
        settings={(
          <ToolSettings title="Files and settings">
            <FilePicker
              label="Text files"
              description="Choose or drop .txt files."
              error={error || undefined}
              accept=".txt,text/plain"
              multiple
              disabled={processing}
              onFiles={addFiles}
            />
            <FileList
              label="Selected files"
              items={files}
              disabled={processing}
              onRemove={(id) => {
                setFiles((current) => current.filter((item) => item.id !== id))
                setOutput("")
              }}
            />
            <AdvancedSettings>
              <Checkbox
                label="Include file sizes"
                disabled={processing}
                checked={includeSize}
                onChange={(event) => {
                  setIncludeSize(event.currentTarget.checked)
                  setOutput("")
                }}
              />
            </AdvancedSettings>
            <ToolActions>
              <Button type="submit" disabled={processing || !files.length || Boolean(error)}>Build report</Button>
              <ResetButton />
            </ToolActions>
          </ToolSettings>
        )}
      >
        <ToolResult
          title="Report"
          busy={processing}
          actions={<ToolActions><CopyButton value={output} label="Copy report" /><DownloadButton file={download} label="Download report" /></ToolActions>}
          status={processing ? <ProcessingIndicator label="Building report" action={<Button variant="secondary" onClick={() => setPending(null)}>Cancel</Button>} /> : undefined}
        >
          {error ? <ErrorState title="File selection failed" description="Choose text files to continue." /> : null}
          {output ? <pre className="whitespace-pre-wrap wrap-anywhere text-mds-body-sm">{output}</pre> : null}
          {!output && !error && !processing ? <EmptyState title="No report yet" description="Choose files and build the report." /> : null}
        </ToolResult>
      </ToolWorkspace>
      <ToastContainer />
    </form>
  )
}

export const Interactive: Story = { render: () => <FileReport /> }

export const Feedback: Story = {
  render: () => (
    <ToolWorkspace
      header={<ToolHeader title="Tool feedback" />}
      settings={
        <ToolSettings title="Loading">
          <LoadingState label="Loading preview"><Skeleton className="h-24" /></LoadingState>
        </ToolSettings>
      }
    >
      <ToolResult title="Processing">
        <ProcessingIndicator label="Files processed" value={2} max={5} />
      </ToolResult>
    </ToolWorkspace>
  ),
}
