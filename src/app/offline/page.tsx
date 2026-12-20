import type { Metadata } from "next"
import { ArrowRightIcon, CloudOffIcon } from "@/components/icons"
import { Grid, Stack } from "@/components/layout/layout-primitives"
import { Badge, Card } from "@/components/ui/surface"
import { SITE_NAME } from "@/lib/site"
import { offlineTools } from "@/lib/tools"
import { ErrorPageTemplate } from "@/templates/error-page-template"
import { RetryConnectionButton } from "./retry-connection-button"

export const metadata: Metadata = {
  title: `Offline Mode | ${SITE_NAME}`,
  description: "Open cached tools and use them offline, right in your browser.",
  robots: {
    index: false,
    follow: false,
  },
}

export default function OfflinePage() {
  const cachedTools = offlineTools.slice(0, 12)

  return (
    <ErrorPageTemplate
      title="You Are Browsing Offline"
      description="Open tools already saved in this browser, or reconnect and retry the page you requested."
      icon={<CloudOffIcon />}
      actions={(
        <>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Offline navigation loads cached documents directly. */}
          <a href="/" className="inline-flex min-h-[var(--mds-target-size)] items-center gap-mds-2 rounded-mds-md bg-mds-primary px-mds-4 py-mds-1 text-mds-label text-mds-primary-foreground hover:bg-mds-primary-hover">
            Go to Home Directory
            <ArrowRightIcon aria-hidden="true" className="size-4 shrink-0" />
          </a>
          <RetryConnectionButton />
        </>
      )}
    >
      <nav aria-labelledby="cached-tool-title">
        <Stack>
          <h2 id="cached-tool-title">Cached Offline Utilities</h2>
          <Grid gap={3} tabletColumns={2} desktopColumns={3} role="list">
            {cachedTools.map(({ id, href, title, description, category }) => (
              <Card key={id} role="listitem" className="h-full">
                <a href={href} className="group flex h-full min-w-0 flex-col items-start gap-mds-2 rounded-mds-sm">
                  <h3 className="text-mds-h4 group-hover:underline">{title}</h3>
                  <Badge>{category}</Badge>
                  <p className="wrap-anywhere text-mds-body-sm text-mds-muted-foreground">{description}</p>
                  <ArrowRightIcon aria-hidden="true" className="mt-auto size-4 self-end text-mds-primary" />
                </a>
              </Card>
            ))}
          </Grid>
        </Stack>
      </nav>
    </ErrorPageTemplate>
  )
}
