import type { ComponentProps, ReactNode } from "react"
import { Container, Stack } from "@/components/layout/layout-primitives"
import { SiteBreadcrumbs } from "@/components/site-breadcrumbs"
import { ToolHeader } from "@/components/tools/workspace"

type ToolPageTemplateProps = {
  title: string
  category: string
  description: string
  icon?: ReactNode
  headerActions?: ReactNode
  workspace: ReactNode
  workspaceId: string
  workspaceSize?: ComponentProps<typeof Container>["size"]
  relatedTools?: ReactNode
  instructions?: ReactNode
  children?: ReactNode
  faq?: ReactNode
}

export function ToolPageTemplate({
  title,
  category,
  description,
  icon,
  headerActions,
  workspace,
  workspaceId,
  workspaceSize = "workspace",
  relatedTools,
  instructions,
  children,
  faq,
}: ToolPageTemplateProps) {
  return (
    <main className="bg-[var(--page-cream)] text-[var(--ink-900)]">
      <Container size={workspaceSize} data-mds-theme="light" className="bg-transparent py-mds-8 lg:py-mds-12">
        <Stack gap={6}>
          <Stack gap={2}>
            <SiteBreadcrumbs section={category} title={title} />
            <ToolHeader
              eyebrow={(
                <span className="inline-flex items-center gap-mds-2">
                  {icon ? <span aria-hidden="true" className="shrink-0 [&>svg]:size-4">{icon}</span> : null}
                  {category}
                </span>
              )}
              title={title}
              description={description}
              actions={headerActions}
            />
          </Stack>
          <section id={workspaceId} aria-label={title + " workspace"} className="min-w-0">
            {workspace}
          </section>
        </Stack>
      </Container>
      {relatedTools || instructions || children || faq ? (
        <Container
          size="workspace"
          data-mds-theme="light"
          className="bg-transparent pb-mds-12 [--accent-rust:var(--mds-color-primary)] [--ink-700:var(--mds-color-muted-foreground)] lg:pb-mds-16"
        >
          <Stack gap={6}>
            {relatedTools}
            {instructions}
            {children}
            {faq}
          </Stack>
        </Container>
      ) : null}
    </main>
  )
}
