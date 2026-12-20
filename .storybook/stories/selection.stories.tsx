import { useId, useState } from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Container, Grid, Stack } from "../../src/components/layout/layout-primitives"
import { Combobox } from "../../src/components/ui/combobox"
import { FormField, FormLabel, Select } from "../../src/components/ui/field"
import { Checkbox, RadioGroup, Slider, Switch } from "../../src/components/ui/selection-controls"
import { Card } from "../../src/components/ui/surface"

const meta = {
  title: "MDS/Selection",
  parameters: { docs: { description: { component: "Native selection controls and a searchable combobox for committed values." } } },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const zones = [
  { value: "UTC", label: "UTC" },
  { value: "Europe/London", label: "Europe/London" },
  { value: "Asia/Kolkata", label: "Asia/Kolkata" },
]

function SelectionExample() {
  const id = useId()
  const [zone, setZone] = useState("UTC")
  const [quality, setQuality] = useState(80)

  return (
    <Container size="workspace" gutters={false}>
      <Stack gap={6}>
        <h1>Selection controls</h1>
        <Grid tabletColumns={2}>
          <Card>
            <Stack>
              <h2>Options</h2>
              <Checkbox label="Sort results" defaultChecked />
              <Switch label="Preserve transparency" defaultChecked />
              <Checkbox label="Include archived files" disabled />
              <RadioGroup
                name={`${id}-encoding`}
                legend="Encoding"
                defaultValue="lossless"
                options={[
                  { value: "lossless", label: "Lossless" },
                  { value: "lossy", label: "Lossy" },
                  { value: "raw", label: "Raw", disabled: true },
                ]}
              />
            </Stack>
          </Card>
          <Card>
            <Stack>
              <h2>Values</h2>
              <FormField id={`${id}-format`} label="Output format"
                renderControl={(attributes) => <Select {...attributes}><option>PNG</option><option>WebP</option></Select>} />
              <FormField id={`${id}-zone`} label="Time zone"
                renderControl={(attributes) => <Combobox {...attributes} options={zones} value={zone} onValueChange={setZone} />} />
              <Stack gap={2}>
                <FormLabel htmlFor={`${id}-quality`}>Quality</FormLabel>
                <Slider id={`${id}-quality`} min={1} max={100} value={quality} aria-valuetext={`${quality}%`}
                  onChange={(event) => setQuality(event.currentTarget.valueAsNumber)} />
              </Stack>
            </Stack>
          </Card>
        </Grid>
      </Stack>
    </Container>
  )
}

export const Interactive: Story = { render: () => <SelectionExample /> }
