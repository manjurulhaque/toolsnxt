import { useId, useState } from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Container, Inline, Stack } from "../../src/components/layout/layout-primitives"
import { Accordion } from "../../src/components/ui/accordion"
import { Button } from "../../src/components/ui/button"
import { Dialog } from "../../src/components/ui/dialog"
import { DropdownMenu, Popover } from "../../src/components/ui/popup"
import { Tabs } from "../../src/components/ui/tabs"
import { Tooltip } from "../../src/components/ui/tooltip"

const meta = {
  title: "MDS/Overlays and navigation",
  parameters: { docs: { description: { component: "Dismissal, focus management, and keyboard navigation across MDS primitives." } } },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

function OverlayExample() {
  const titleId = useId()
  const [open, setOpen] = useState(false)
  const [action, setAction] = useState("")
  return (
    <Container size="article" gutters={false}>
      <Stack gap={6}>
        <h1>Overlays and navigation</h1>
        <Inline>
          <Button onClick={() => setOpen(true)}>Open dialog</Button>
          <Popover label="Export settings" trigger="Export settings">
            <Stack>
              <p>Export uses the current settings.</p>
              <Button data-popup-close="">Done</Button>
            </Stack>
          </Popover>
          <DropdownMenu label="Actions" items={[
            { id: "copy", label: "Copy", onSelect: () => setAction("Copied.") },
            { id: "download", label: "Download", onSelect: () => setAction("Download selected.") },
            { id: "reset", label: "Reset", disabled: true, onSelect: () => setAction("Reset selected.") },
          ]} />
          <Tooltip text="Shows keyboard shortcuts." renderTrigger={(descriptionId) =>
            <Button variant="secondary" aria-describedby={descriptionId} onClick={() => setOpen(true)}>Shortcuts</Button>} />
        </Inline>
        <p role="status">{action}</p>
        <Accordion summary="How do I close an overlay?">
          <p>Press Escape to dismiss a dialog, popover, menu, or tooltip.</p>
        </Accordion>
        <Tabs label="Output view" tabs={[
          { id: "preview", label: "Preview", panel: <p>The rendered output appears here.</p> },
          { id: "source", label: "Source", panel: <code>&lt;h1&gt;Report&lt;/h1&gt;</code> },
        ]} />
      </Stack>
      {open ? (
        <Dialog labelledBy={titleId} onClose={() => setOpen(false)} closeOnBackdrop>
          <Stack>
            <h2 id={titleId}>Shortcuts</h2>
            <p>Press Escape to close this dialog.</p>
            <Inline><Button onClick={() => setOpen(false)}>Close</Button></Inline>
          </Stack>
        </Dialog>
      ) : null}
    </Container>
  )
}

export const Interactive: Story = { render: () => <OverlayExample /> }
