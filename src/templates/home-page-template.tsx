import type { ReactNode } from "react"
import { Container } from "@/components/layout/layout-primitives"
import { HeroIntro, ToolPanel } from "@/components/tool-page"

export function HomePageTemplate({ title, eyebrow, description, introductionDetails, directory, children }: {
  title: string
  eyebrow: string
  description: string
  introductionDetails?: ReactNode
  directory: ReactNode
  children?: ReactNode
}) {
  return (
    <main data-mds-theme="light" className="bg-[var(--page-cream)] [--accent-rust:var(--mds-color-primary)] [--ink-700:var(--mds-color-muted-foreground)]">
      <Container size="content" gutters={false} className="px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
        <ToolPanel className="sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl min-w-0">
              <HeroIntro title={title} eyebrow={eyebrow}>{description}</HeroIntro>
            </div>
            {introductionDetails}
          </div>
        </ToolPanel>
        {directory}
        {children}
      </Container>
    </main>
  )
}
