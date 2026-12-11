import type { ComponentProps } from "react"
import { LegalPageDetails } from "@/components/legal-page-details"
import { LegalPageFooter, type LegalStat } from "@/components/legal-page-layout"
import { ContentPageTemplate, type ContentSection } from "@/templates/content-page-template"

export function LegalPageTemplate({ title, description, currentPath, effectiveDate, lastReviewedDate, stats, sections }: {
  title: string
  description: string
  currentPath: ComponentProps<typeof LegalPageFooter>["currentPath"]
  effectiveDate: string
  lastReviewedDate: string
  stats: readonly LegalStat[]
  sections: readonly ContentSection[]
}) {
  return (
    <ContentPageTemplate
      title={title}
      description={description}
      breadcrumbSection="Legal and transparency"
      headerDetails={<LegalPageDetails effectiveDate={effectiveDate} lastReviewedDate={lastReviewedDate} stats={stats} />}
      sections={sections}
      articleClassName="[--accent-rust:var(--mds-color-primary)] [--ink-700:var(--mds-color-muted-foreground)]"
      articleFooter={<LegalPageFooter currentPath={currentPath} headingLevel={2} />}
    />
  )
}
