import type { Metadata } from "next"
import { RelatedTools } from "@/components/related-tools"
import { FileTextIcon } from "@/components/icons"
import { EducationalDisclaimerCard, PanelHeader, ToolPanel } from "@/components/tool-page"
import { Badge } from "@/components/ui/surface"
import { SITE_NAME, SITE_URL } from "@/lib/site"
import { ToolPageTemplate } from "@/templates/tool-page-template"
import { PdfPageOrganizerTool } from "./pdf-page-organizer-tool"

const pagePath = "/pdf-page-organizer"
const pageUrl = `${SITE_URL}${pagePath}`
const toolName = "PDF Page Organizer"
const title = "PDF Page Organizer | Reorder, Rotate & Remove PDF Pages"
const description =
  "Reorder PDF pages by dragging thumbnails, rotate sideways pages, and remove unwanted pages. Download the edited PDF directly from your browser."

const faqs = [
  {
    question: "Are my PDFs uploaded?",
    answer: "The browser reads the source PDF, renders thumbnails, and creates the edited PDF on your device.",
  },
  {
    question: "Do I need a mouse to reorder PDF pages?",
    answer: "Use the move earlier and move later buttons on each page. These buttons also work with touch and keyboard navigation.",
  },
  {
    question: "Can I bring back a removed page?",
    answer: "Select Reset pages while the document is open. It restores every original page, along with the original order and orientation.",
  },
  {
    question: "Will the download use the thumbnail images?",
    answer: "Thumbnails are previews. The download copies PDF pages, which retains their dimensions and keeps existing text as text.",
  },
  {
    question: "Can I organize pages from more than one PDF?",
    answer: "The organizer takes one PDF at a time. Combine multiple files with PDF Merge first, then open the combined PDF here.",
  },
]

const glossary = [
  ["Thumbnail", "A small preview of a page used for identifying and arranging it."],
  ["Original page number", "The page’s position in the source PDF."],
  ["Output page number", "The page’s position in the edited PDF."],
  ["Page rotation", "The direction the page is displayed when opened in a PDF viewer."],
]

const references = [
  ["Mozilla PDF.js", "https://mozilla.github.io/pdf.js/"],
  ["pdf-lib page copying documentation", "https://pdf-lib.js.org/docs/api/classes/pdfdocument#copypages"],
]

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      name: title,
      description,
      url: pageUrl,
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
      mainEntity: { "@id": `${pageUrl}#app` },
    },
    {
      "@type": "WebApplication",
      "@id": `${pageUrl}#app`,
      name: toolName,
      description,
      url: pageUrl,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: toolName, item: pageUrl },
      ],
    },
  ],
}

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: pagePath },
  openGraph: { title, description, url: pageUrl, type: "website", siteName: SITE_NAME },
  twitter: { card: "summary", title, description },
}

export default function PdfPageOrganizerPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ToolPageTemplate
        title={toolName}
        category="PDF tool"
        description="Reorder pages, turn sideways scans upright, and remove pages you no longer need. Download an edited copy while your PDF stays on your device."
        icon={<FileTextIcon />}
        headerActions={<Badge tone="success">100% In-Browser</Badge>}
        workspace={<PdfPageOrganizerTool />}
        workspaceId="pdf-organizer-workspace"
        relatedTools={
          <ToolPanel>
            <PanelHeader eyebrow="More Tools" title="Related PDF Tools" />
            <RelatedTools
              toolId="pdf-page-organizer"
              descriptions={{
                "pdf-merge": "Combine multiple PDFs before rearranging their pages.",
                "pdf-split": "Extract page ranges or save pages as individual PDFs.",
                "pdf-to-images": "Export PDF pages as PNG or JPEG images.",
              }}
            />
          </ToolPanel>
        }
        instructions={
          <ToolPanel>
            <PanelHeader eyebrow="Use" title="How to Organize PDF Pages" />
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-7 text-mds-muted-foreground">
              <li>Drop a PDF into the file picker or select <strong>Choose PDF</strong>.</li>
              <li>Arrange the cards in the order you want them to appear in the edited document.</li>
              <li>Rotate or remove individual pages and review the resulting page count.</li>
              <li>Select <strong>Download PDF</strong> and open the copy to check the result.</li>
            </ol>
          </ToolPanel>
        }
        faq={
          <ToolPanel>
            <PanelHeader eyebrow="FAQ" title="Frequently Asked Questions" />
            <div className="mt-4 grid gap-3">
              {faqs.map(({ question, answer }) => (
                <details key={question} className="rounded-[1.2rem] border border-mds-border bg-mds-background p-4">
                  <summary className="cursor-pointer text-sm font-semibold">{question}</summary>
                  <p className="mt-3 text-sm leading-7 text-mds-muted-foreground">{answer}</p>
                </details>
              ))}
            </div>
          </ToolPanel>
        }
      >
        <section aria-label="PDF Page Organizer guide" className="space-y-mds-6">
          <ToolPanel>
            <PanelHeader eyebrow="Guide" title="What Is a PDF Page Organizer?" />
            <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
              A PDF page organizer edits the order, orientation, and selection of pages in one document.
              It is useful when pages were scanned out of sequence, turned sideways, or included by mistake.
            </p>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Method" title="How the PDF Page Organizer Works" />
            <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
              PDF.js renders a small preview for each original page. The organizer tracks your changes
              separately and uses pdf-lib to copy the selected pages into a new PDF in the displayed order.
            </p>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="PDF Support" title="Supported PDF Documents" />
            <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
              Open one unlocked PDF at a time. The tool can arrange scans, PDFs with selectable text,
              and documents containing a mix of page sizes and orientations.
            </p>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Options" title="Reorder, Rotate, and Remove Pages" />
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-mds-muted-foreground">
              <li><strong>Reorder.</strong> Drag a thumbnail or use the arrow buttons to move one position earlier or later.</li>
              <li><strong>Rotate.</strong> Turn a page 90° clockwise or counterclockwise. Repeat for an upside-down scan.</li>
              <li><strong>Remove.</strong> Exclude a page from the download. The organizer keeps at least one page.</li>
            </ul>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Accuracy" title="Page Quality and Orientation" />
            <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
              Export uses copies of the original PDF pages, so scan resolution and page dimensions are
              preserved. Rotation changes how a page opens in a viewer and is applied on top of the
              rotation already recorded in the source PDF.
            </p>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Examples" title="Common PDF Organization Examples" />
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-mds-muted-foreground">
              <li>Move an accidentally scanned cover sheet from the end of a report to the first position.</li>
              <li>Rotate a sideways receipt by 90° and remove the blank page that followed it.</li>
              <li>Arrange supporting evidence in the same order it is referenced in an application.</li>
            </ul>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Features" title="PDF Page Organizer Features" />
            <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
              Each card shows both its current position and original page number. The page count updates
              as you remove pages. Select <strong>Reset pages</strong> to restore the entire original arrangement.
            </p>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Output" title="Understanding the Edited PDF" />
            <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
              The download adds <code>-organized.pdf</code> to the source filename stem. The cards define
              the new page order. Page numbers printed on the original pages remain part of the artwork,
              so they can differ from the document’s new numbering.
            </p>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Applications" title="Common Use Cases" />
            <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
              Tidy scanned paperwork, organize application attachments, or prepare a handout from a
              longer PDF. If you need one file per page, use PDF Split after arranging the document.
            </p>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Practical Notes" title="Benefits, Limitations, Tips, and Common Mistakes" />
            <dl className="mt-4 grid gap-4 text-sm leading-7 text-mds-muted-foreground md:grid-cols-2">
              <div><dt className="font-semibold">Benefits</dt><dd>See the order and orientation before saving a separate copy.</dd></div>
              <div><dt className="font-semibold">Limitations</dt><dd>Interactive forms, bookmarks, attachments, and digital signatures may be lost in the edited copy.</dd></div>
              <div><dt className="font-semibold">Tips</dt><dd>For a long scan, keep the original page numbers handy while you check the new sequence.</dd></div>
              <div><dt className="font-semibold">Common mistakes</dt><dd>Check both sides of a scanned sheet before removing what looks like a duplicate page.</dd></div>
            </dl>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Glossary" title="PDF Page Organization Terms" />
            <dl className="mt-4 grid gap-4 text-sm leading-7 text-mds-muted-foreground md:grid-cols-2">
              {glossary.map(([term, definition]) => (
                <div key={term}><dt className="font-semibold">{term}</dt><dd>{definition}</dd></div>
              ))}
            </dl>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Sources" title="References" />
            <ul className="mt-4 space-y-2 text-sm leading-7">
              {references.map(([label, href]) => (
                <li key={href}><a href={href} className="font-semibold underline-offset-4 hover:underline">{label}</a></li>
              ))}
            </ul>
          </ToolPanel>

          <EducationalDisclaimerCard type="educational" headingLevel={2}>
            <p>Keep the original for records that rely on signatures or forms, and review the edited copy before distributing or submitting it.</p>
          </EducationalDisclaimerCard>
        </section>
      </ToolPageTemplate>
    </>
  )
}
