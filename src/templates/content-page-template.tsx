import { useId, type ReactNode } from "react"
import { Container, Grid, Stack } from "@/components/layout/layout-primitives"
import { SiteBreadcrumbs } from "@/components/site-breadcrumbs"
import { Card } from "@/components/ui/surface"

export type ContentSection = {
  id: string
  title: string
  navigationTitle?: string
  content: ReactNode
}

type ContentPageTemplateProps = {
  title: string
  description?: string
  breadcrumbSection?: string
  headerDetails?: ReactNode
  sections: readonly ContentSection[]
  articleClassName?: string
  articleFooter?: ReactNode
}

export function ContentPageTemplate({
  title,
  description,
  breadcrumbSection,
  headerDetails,
  sections,
  articleClassName = "",
  articleFooter,
}: ContentPageTemplateProps) {
  const titleId = useId()
  const contentsId = useId()
  const showContents = sections.length > 1

  return (
    <main className="site-theme mds-content-page min-h-screen bg-mds-background font-mds-sans text-mds-body text-mds-foreground">
      <header className="border-b border-mds-border bg-mds-surface">
        <Container size="workspace" className="py-mds-8 lg:py-mds-12">
          <Stack>
            {breadcrumbSection ? <SiteBreadcrumbs section={breadcrumbSection} title={title} /> : null}
            <div className="space-y-mds-3">
              <h1 id={titleId}>{title}</h1>
              {description ? <p className="max-w-mds-article text-mds-body text-mds-muted-foreground">{description}</p> : null}
            </div>
            {headerDetails}
          </Stack>
        </Container>
      </header>

      <Container size={showContents ? "workspace" : "article"} className="py-mds-6 lg:py-mds-8">
        <Grid gap={4} className={showContents ? "items-start lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]" : ""}>
          {showContents ? (
            <nav aria-labelledby={contentsId} className="min-w-0 lg:sticky lg:top-mds-4 lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto">
              <Card>
                <p id={contentsId} className="text-mds-label">On This Page</p>
                <ol className="mt-mds-2 list-decimal space-y-mds-1 ps-mds-5 text-mds-body-sm marker:text-mds-muted-foreground">
                  {sections.map(({ id, title: sectionTitle, navigationTitle }) => (
                    <li key={id}>
                      <a href={"#" + id} className="inline-flex min-h-[var(--mds-target-size)] items-center rounded-mds-sm py-mds-1 text-mds-primary wrap-anywhere underline-offset-4 hover:underline">
                        {navigationTitle ?? sectionTitle}
                      </a>
                    </li>
                  ))}
                </ol>
              </Card>
            </nav>
          ) : null}

          <Card>
            <article aria-labelledby={titleId} className={`wrap-anywhere space-y-mds-6 ${articleClassName}`}>
              {sections.map(({ id, title: sectionTitle, content }) => {
                const headingId = `${id}-heading`
                return (
                  <section
                    key={id}
                    id={id}
                    tabIndex={-1}
                    aria-labelledby={headingId}
                    className="scroll-mt-mds-4 space-y-mds-3 border-mds-border not-first:border-t not-first:pt-mds-6"
                  >
                    <h2 id={headingId}>{sectionTitle}</h2>
                    {content}
                  </section>
                )
              })}
              {articleFooter}
            </article>
          </Card>
        </Grid>
      </Container>
    </main>
  )
}
