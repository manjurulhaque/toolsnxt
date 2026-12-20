import type { ComponentProps } from "react"
import { LegalPageDetails } from "@/components/legal-page-details"
import { LegalPageFooter, type LegalStat } from "@/components/legal-page-layout"
import { ContentPageTemplate, type ContentSection } from "@/templates/content-page-template"

export function LegalPageTemplate({ title, description, currentPath, effectiveDate, lastModifiedDate, stats, sections }: {
  title: string
  description: string
  currentPath: ComponentProps<typeof LegalPageFooter>["currentPath"]
  effectiveDate: string
  lastModifiedDate: string
  stats: readonly LegalStat[]
  sections: readonly ContentSection[]
}) {
  return (
    <ContentPageTemplate
      title={title}
      description={description}
      breadcrumbSection="Legal and transparency"
      headerDetails={<LegalPageDetails effectiveDate={effectiveDate} lastModifiedDate={lastModifiedDate} stats={stats} />}
      sections={sections}
      articleFooter={<LegalPageFooter currentPath={currentPath} headingLevel={2} />}
    />
  )
}
