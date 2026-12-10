import type { Meta, StoryObj } from "@storybook/react-vite"
import { Container, Grid, Inline, PageShell, Section, Stack } from "../../src/components/layout/layout-primitives"
import { Badge, Card, Separator } from "../../src/components/ui/surface"

const meta = {
  title: "MDS/Foundations",
  parameters: { docs: { description: { component: "Semantic color roles, typography, and responsive layout primitives." } } },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const swatches = [
  ["Background", "border-mds-input bg-mds-background text-mds-foreground"],
  ["Surface", "border-mds-input bg-mds-surface text-mds-foreground"],
  ["Primary", "border-transparent bg-mds-primary text-mds-primary-foreground"],
  ["Selected", "border-mds-input bg-mds-selected text-mds-selected-foreground"],
  ["Warning", "border-mds-warning-border bg-mds-warning-subtle text-mds-warning-text"],
  ["PDF category", "border-mds-input bg-mds-category-pdf-background text-mds-category-pdf-foreground"],
] as const

export const TokenRoles: Story = {
  render: () => (
    <Container size="workspace" gutters={false}>
      <Stack gap={6}>
        <h1>Foundations</h1>
        <Grid tabletColumns={2} desktopColumns={3}>
          {swatches.map(([label, classes]) => (
            <div key={label} className={`rounded-mds-md border p-mds-4 text-mds-label ${classes}`}>{label}</div>
          ))}
        </Grid>
        <Separator />
        <Stack gap={2}>
          <p className="text-mds-h2">Heading typography</p>
          <p className="text-mds-body">Body text follows the application’s text scale.</p>
          <code className="font-mds-mono text-mds-code">const result = 1250.50</code>
        </Stack>
      </Stack>
    </Container>
  ),
}

export const Layout: Story = {
  render: () => (
    <PageShell header={<p className="text-mds-label">Page header</p>} footer={<p className="text-mds-label">Page footer</p>}>
      <Container size="workspace">
        <Section aria-labelledby="layout-title">
          <Stack gap={6}>
            <h1 id="layout-title">Workspace layout</h1>
            <Inline><Badge tone="information">Responsive</Badge><Badge tone="success">Ready</Badge></Inline>
            <Grid tabletColumns={2} desktopColumns={3}>
              {["Inputs", "Settings", "Results"].map((title) => <Card key={title}><h2>{title}</h2></Card>)}
            </Grid>
          </Stack>
        </Section>
      </Container>
    </PageShell>
  ),
}
