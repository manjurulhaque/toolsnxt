import type { ReactNode } from "react"
import { Container, Inline, Stack } from "@/components/layout/layout-primitives"

export function HomePageTemplate({ title, description, actions, quickLinks, directory, children }: {
  title: string
  description: string
  actions?: ReactNode
  quickLinks?: ReactNode
  directory: ReactNode
  children?: ReactNode
}) {
  return (
    <main className="site-theme bg-mds-background font-mds-sans text-mds-foreground">
      <Container size="content" className="py-mds-6 lg:py-mds-8">
        <Stack gap={8}>
          <div className="grid min-w-0 gap-mds-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            <header className="min-w-0 rounded-mds-xl border border-mds-border bg-mds-accent p-mds-6 text-mds-accent-foreground sm:p-mds-8 lg:p-mds-10">
              <Stack gap={5} className="items-start">
                <h1 className="max-w-[17ch] wrap-anywhere text-balance text-mds-h2 leading-tight sm:text-mds-h1">{title}</h1>
                <p className="max-w-[46ch] text-mds-body-lg text-mds-muted-foreground">{description}</p>
                {actions ? <Inline className="items-center">{actions}</Inline> : null}
              </Stack>
            </header>
            {quickLinks}
          </div>
          {directory}
          {children}
        </Stack>
      </Container>
    </main>
  )
}
