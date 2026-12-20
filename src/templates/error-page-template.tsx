import { useId, type ReactNode } from "react"
import { Container, Inline, Stack } from "@/components/layout/layout-primitives"
import { Card } from "@/components/ui/surface"

export function ErrorPageTemplate({ title, description, icon, actions, children }: {
  title: string
  description: string
  icon?: ReactNode
  actions?: ReactNode
  children?: ReactNode
}) {
  const titleId = useId()

  return (
    <main className="site-theme mds-content-page min-h-[80vh] bg-mds-background font-mds-sans text-mds-body text-mds-foreground">
      <Container size="workspace" className="py-mds-8 lg:py-mds-12">
        <Stack gap={6}>
          <section aria-labelledby={titleId}>
            <Card>
              <Stack>
                <Inline className="items-center">
                  {icon ? (
                    <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-mds-md bg-mds-warning-subtle text-mds-warning-text [&>svg]:size-6">
                      {icon}
                    </span>
                  ) : null}
                  <h1 id={titleId} className="min-w-0">{title}</h1>
                </Inline>
                <p className="max-w-mds-article text-mds-body text-mds-muted-foreground">{description}</p>
                {actions ? <Inline className="items-center">{actions}</Inline> : null}
              </Stack>
            </Card>
          </section>
          {children}
        </Stack>
      </Container>
    </main>
  )
}
