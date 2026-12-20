import type { Meta, StoryObj } from "@storybook/react-vite"
import { ToastContainer, showToast } from "../../src/components/toast"
import { Container, Grid, Inline, Stack } from "../../src/components/layout/layout-primitives"
import { Button } from "../../src/components/ui/button"
import { Alert, Progress, Skeleton } from "../../src/components/ui/feedback"
import { Card } from "../../src/components/ui/surface"

const meta = {
  title: "MDS/Feedback",
  parameters: { docs: { description: { component: "Inline messages, notifications, progress, and layout-stable placeholders." } } },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  render: () => (
    <Container size="workspace" gutters={false}>
      <Stack gap={6}>
        <h1>Feedback states</h1>
        <Grid tabletColumns={2}>
          <Card>
            <Stack>
              <h2>Inline alerts</h2>
              <Alert tone="info">Three files are available.</Alert>
              <Alert tone="success">The report is ready.</Alert>
              <Alert tone="warning">Review image quality before exporting.</Alert>
              <Alert tone="error">The file could not be opened.</Alert>
            </Stack>
          </Card>
          <Card>
            <Stack>
              <h2>Progress and placeholders</h2>
              <Stack gap={2}><p>Compression</p><Progress aria-label="Compression" max={5} value={3} /></Stack>
              <Stack gap={2}><p>Preparing ZIP</p><Progress aria-label="Preparing ZIP" /></Stack>
              <div aria-busy="true" className="grid gap-mds-2"><p>Loading preview</p><Skeleton className="size-16" /></div>
            </Stack>
          </Card>
        </Grid>
      </Stack>
    </Container>
  ),
}

export const Notifications: Story = {
  render: () => (
    <Stack>
      <h1>Notifications</h1>
      <Inline>
        <Button onClick={() => showToast("Report copied.", "success")}>Show success</Button>
        <Button variant="secondary" onClick={() => showToast("Copy failed.", "error")}>Show error</Button>
      </Inline>
      <ToastContainer />
    </Stack>
  ),
}
