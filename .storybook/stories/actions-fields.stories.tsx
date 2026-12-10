import { useId, useState } from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { CheckIcon } from "../../src/components/icons"
import { Container, Grid, Inline, Stack } from "../../src/components/layout/layout-primitives"
import { Button, IconButton } from "../../src/components/ui/button"
import { FormField, Input, Select, Textarea } from "../../src/components/ui/field"
import { Card } from "../../src/components/ui/surface"

const meta = {
  title: "MDS/Actions and fields",
  parameters: { docs: { description: { component: "Button variants, native input semantics, and accessible field states." } } },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

function FieldExamples() {
  const id = useId()
  return (
    <Grid tabletColumns={2} className="items-start">
      <FormField id={`${id}-title`} label="Title" description="Used in the preview."
        renderControl={(attributes) => <Input {...attributes} defaultValue="Quarterly report" />} />
      <FormField id={`${id}-format`} label="Format"
        renderControl={(attributes) => <Select {...attributes} defaultValue="pdf"><option value="pdf">PDF</option><option value="txt">Text</option></Select>} />
      <FormField id={`${id}-url`} label="Canonical URL" error="Enter a complete URL."
        renderControl={(attributes) => <Input {...attributes} defaultValue="example" />} />
      <FormField id={`${id}-reference`} label="Reference"
        renderControl={(attributes) => <Input {...attributes} value="R-1042" disabled />} />
      <FormField id={`${id}-result`} label="Generated result"
        renderControl={(attributes) => <Textarea {...attributes} value="The report is ready." rows={3} readOnly />} />
    </Grid>
  )
}

export const Variants: Story = {
  render: () => (
    <Container size="workspace" gutters={false}>
      <Stack gap={6}>
        <h1>Actions and fields</h1>
        <Card>
          <Stack gap={4}>
            <h2>Buttons</h2>
            <Inline className="items-center">
              <Button size="small">Small</Button><Button>Primary</Button><Button size="large" variant="secondary">Secondary</Button>
              <Button variant="accent">Accent</Button><Button variant="destructive">Remove</Button>
              <Button disabled>Disabled</Button><Button loading>Saving</Button>
              <IconButton aria-label="Confirm selection" icon={<CheckIcon />} />
            </Inline>
          </Stack>
        </Card>
        <Card><Stack gap={4}><h2>Form fields</h2><FieldExamples /></Stack></Card>
      </Stack>
    </Container>
  ),
}

function Confirmation() {
  const [confirmed, setConfirmed] = useState(false)
  return (
    <Stack>
      <h1>Button interaction</h1>
      <Inline><Button onClick={() => setConfirmed(true)}>Confirm</Button></Inline>
      <p role="status">{confirmed ? "Confirmed." : "Awaiting confirmation."}</p>
    </Stack>
  )
}

export const Interactive: Story = { render: () => <Confirmation /> }
