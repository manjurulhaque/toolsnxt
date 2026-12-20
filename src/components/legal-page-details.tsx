import { Grid, Inline, Stack } from "@/components/layout/layout-primitives"
import type { LegalStat } from "@/components/legal-page-layout"
import { Badge, Card } from "@/components/ui/surface"

export function LegalPageDetails({ effectiveDate, lastModifiedDate, stats }: {
  effectiveDate: string
  lastModifiedDate: string
  stats: readonly LegalStat[]
}) {
  const modifiedLabel = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" })
    .format(new Date(lastModifiedDate))

  return (
    <Stack>
      <Inline gap={2}>
        <Badge tone="information">Official Transparency Notice</Badge>
        <Badge>Effective: {effectiveDate}</Badge>
        <Badge><span>Last modified: <time dateTime={lastModifiedDate}>{modifiedLabel}</time></span></Badge>
      </Inline>
      <Grid gap={3} tabletColumns={2} desktopColumns={4} role="list" aria-label="Document highlights">
        {stats.map(({ label, value, description, icon }) => (
          <Card key={label} role="listitem" className="wrap-anywhere bg-mds-background">
            <dl className="space-y-mds-2">
              <dt className="flex items-center gap-mds-2 text-mds-caption text-mds-muted-foreground">
                {icon ? <span aria-hidden="true" className="shrink-0 text-mds-primary">{icon}</span> : null}
                {label}
              </dt>
              <dd className="space-y-mds-1">
                <p className="text-mds-label">{value}</p>
                <p className="text-mds-body-sm text-mds-muted-foreground">{description}</p>
              </dd>
            </dl>
          </Card>
        ))}
      </Grid>
    </Stack>
  )
}
