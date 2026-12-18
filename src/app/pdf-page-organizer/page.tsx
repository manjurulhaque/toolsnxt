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
  {
    question: "Does downloading the edited PDF change my original file?",
    answer: "Your source file stays intact. The organizer creates a separate download with -organized.pdf at the end of the original filename stem.",
  },
  {
    question: "Why do the original and current page numbers differ?",
    answer: "The Original label identifies the page in your uploaded file. The Page label shows its current position in the edited document and changes when you move or remove pages. Numbers printed inside the document remain part of the page content.",
  },
  {
    question: "What should I do if a thumbnail does not appear?",
    answer: "Previews are generated in sequence and may take time for larger documents. If a preview is unavailable, use the original page number to identify the page and continue organizing it. Check the downloaded PDF in a viewer before sharing it.",
  },
  {
    question: "Can I continue editing after downloading a PDF?",
    answer: "Yes. The edited page list stays open after a successful download, so you can make further changes and download another copy. Reset pages returns to the original document layout.",
  },
  {
    question: "Can the PDF organizer work offline?",
    answer: "Yes, after the app has cached the organizer and its PDF-processing resources. Open the app while connected and give it time to finish caching. Keep the source file available on your device; reloads and closing the page clear the current editing session.",
  },
]

const glossary = [
  ["Thumbnail", "A small preview of a page used for identifying and arranging it."],
  ["Original page number", "The page’s position in the source PDF."],
  ["Output page number", "The page’s position in the edited PDF."],
  ["Page rotation", "The direction the page is displayed when opened in a PDF viewer."],
  ["Source PDF", "The document from which the organizer copies pages into the downloaded file."],
  ["Page dimensions", "The width and height recorded for a page in the PDF, independent of its preview size."],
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
              <li>Wait for the document to open. The cards show the original page numbers while thumbnails are generated.</li>
              <li>Arrange the cards in the order you want them to appear in the edited document.</li>
              <li>Rotate or remove individual pages and review the resulting page count.</li>
              <li>Check the current Page label on each card against its Original label, especially after moving several pages.</li>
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
            <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
              For example, a scanned report might contain a cover at the end, an upside-down attachment, and a blank sheet between two sections.
              You can correct all three problems in the same workspace and save a new copy for reading or printing.
            </p>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Method" title="How the PDF Page Organizer Works" />
            <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
              PDF.js renders a small preview for each original page. The organizer tracks your changes
              separately and uses pdf-lib to copy the selected pages into a new PDF in the displayed order.
            </p>
            <ol className="mt-mds-4 list-decimal space-y-mds-3 ps-mds-5 text-mds-body-sm leading-7 text-mds-muted-foreground">
              <li><strong className="text-mds-foreground">Read the source.</strong> The organizer opens the selected file and creates a card for each page.</li>
              <li><strong className="text-mds-foreground">Render previews.</strong> Thumbnails load in original-page order, with a maximum preview edge of 320 pixels. Their small size keeps the workspace manageable.</li>
              <li><strong className="text-mds-foreground">Track edits.</strong> The current page list records which original pages to include, their sequence, and any additional rotation.</li>
              <li><strong className="text-mds-foreground">Build the download.</strong> The organizer reads the source again, copies the selected PDF pages in the chosen sequence, applies rotations, and saves the new document.</li>
            </ol>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="PDF Support" title="Supported PDF Documents" />
            <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
              Open one unlocked PDF at a time. The tool can arrange scans, PDFs with selectable text,
              and documents containing a mix of page sizes and orientations.
            </p>
            <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
              The file must contain at least one readable page. If a password or encryption prevents the file from opening,
              use an unlocked copy that you are permitted to edit. Large scans and documents with many pages can take longer
              to open, preview, or export according to your device&apos;s available memory and processing power.
            </p>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Options" title="Reorder, Rotate, and Remove Pages" />
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-mds-muted-foreground">
              <li><strong>Reorder.</strong> Drag a thumbnail or use the arrow buttons to move one position earlier or later.</li>
              <li><strong>Rotate.</strong> Turn a page 90° clockwise or counterclockwise. Repeat for an upside-down scan.</li>
              <li><strong>Remove.</strong> Exclude a page from the download. The organizer keeps at least one page.</li>
            </ul>
            <dl className="mt-mds-4 grid gap-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground sm:grid-cols-2">
              {[
                ["Move earlier", "Move a page one position toward the beginning. The first page already occupies the earliest position."],
                ["Move later", "Move a page one position toward the end. The last page already occupies the latest position."],
                ["Rotate clockwise", "Turn the visible page a quarter-turn to the right. Two turns produce a half-turn, and four turns restore its orientation."],
                ["Rotate counterclockwise", "Turn the visible page a quarter-turn to the left. A single turn can correct a page that is currently sideways in the other direction."],
                ["Remove page", "Remove the card from the current sequence. Subsequent output page numbers adjust automatically."],
                ["Reset pages", "Restore every original page in its original order and orientation. This resets the full set of edits, including rotation and removal."],
              ].map(([label, detail]) => (
                <div key={label} className="rounded-mds-md border border-mds-border bg-mds-background p-mds-4">
                  <dt className="font-semibold text-mds-foreground">{label}</dt>
                  <dd className="mt-mds-2">{detail}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
              To arrange pages with a keyboard, use Tab to reach the page controls and activate the appropriate move, rotate, or remove button with Enter or Space. On a touch screen, use the same buttons to move pages one position at a time.
            </p>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Accuracy" title="Page Quality and Orientation" />
            <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
              Export uses copies of the original PDF pages, so scan resolution and page dimensions are
              preserved. Rotation changes how a page opens in a viewer and is applied on top of the
              rotation already recorded in the source PDF.
            </p>
            <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
              If the source contains a 90° rotation and you apply another 90° clockwise turn, the exported page has a 180° rotation.
              A counterclockwise turn from the source orientation instead produces 0°. Check the visual result in the thumbnail and in the downloaded file, since the page content itself can also be sideways.
            </p>
            <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
              Small thumbnail images may make fine text or scan details difficult to read. Open the downloaded PDF at full size to inspect the original content. A reorganized PDF retains the source page sizes, and its file size depends on the pages and resources copied into it.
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
            <PanelHeader eyebrow="Worked example" title="Organizing a Five-Page Scanned Report" />
            <p className="mt-mds-4 text-mds-body-sm leading-7 text-mds-muted-foreground">
              Imagine a five-page file named <code>report.pdf</code>. The first page contains the report introduction, the second is a blank scan,
              the third contains a sideways table, the fourth is an appendix, and the fifth is the cover.
            </p>
            <ol className="mt-mds-4 list-decimal space-y-mds-2 ps-mds-5 text-mds-body-sm leading-7 text-mds-muted-foreground">
              <li>Drag Original 5 onto the first card, or use Move earlier four times. The cover now appears first.</li>
              <li>Remove Original 2 after confirming that it is blank.</li>
              <li>Rotate Original 3 clockwise once if the top of the table points to the left.</li>
              <li>Check that the count reads 4 of 5 pages and that the current order matches the example below.</li>
            </ol>
            <div role="region" aria-label="Worked PDF page order table" tabIndex={0} className="mt-mds-4 overflow-x-auto rounded-mds-md border border-mds-border">
              <table className="w-full min-w-96 whitespace-nowrap text-left text-mds-body-sm">
                <caption className="sr-only">Current positions and original pages after organizing the five-page report</caption>
                <thead className="border-b border-mds-border bg-mds-secondary text-mds-secondary-foreground">
                  <tr>
                    <th scope="col" className="px-mds-3 py-mds-2">Output page</th>
                    <th scope="col" className="px-mds-3 py-mds-2">Original page</th>
                    <th scope="col" className="px-mds-3 py-mds-2">Content</th>
                    <th scope="col" className="px-mds-3 py-mds-2">Additional rotation</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["1", "5", "Cover", "0°"],
                    ["2", "1", "Introduction", "0°"],
                    ["3", "3", "Table", "90° clockwise"],
                    ["4", "4", "Appendix", "0°"],
                  ].map(([position, original, content, rotation]) => (
                    <tr key={position} className="border-b border-mds-border last:border-0">
                      <th scope="row" className="px-mds-3 py-mds-2 font-medium tabular-nums">{position}</th>
                      <td className="px-mds-3 py-mds-2 tabular-nums">{original}</td>
                      <td className="px-mds-3 py-mds-2">{content}</td>
                      <td className="px-mds-3 py-mds-2">{rotation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
              Select <strong className="text-mds-foreground">Download PDF</strong> to save <code>report-organized.pdf</code>. The new file contains
              original pages 5, 1, 3, and 4 in that order, with the table turned an additional quarter-turn.
            </p>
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
            <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
              After downloading, open the file in your usual PDF viewer and compare the page count, order, rotation, and content with the intended result.
              Check that any text you expect to select is still selectable, and examine any links, form fields, page labels, bookmarks, or attachments that matter to your document.
            </p>
            <div className="mt-mds-4 rounded-mds-md border border-mds-warning-border bg-mds-warning-subtle p-mds-4 text-mds-warning-text">
              <p className="text-mds-label font-semibold">Keep the original for signed or interactive documents.</p>
              <p className="mt-mds-2 text-mds-body-sm leading-7">
                The edited file is a new PDF assembled from selected pages. Features attached to the original document, including signatures, interactive forms,
                bookmarks, and attachments, may be lost or unusable in the new file. Review these features before relying on the edited copy.
              </p>
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Applications" title="Common Use Cases" />
            <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
              Tidy scanned paperwork, organize application attachments, or prepare a handout from a
              longer PDF. If you need one file per page, use PDF Split after arranging the document.
            </p>
            <ul className="mt-mds-4 list-disc space-y-mds-2 ps-mds-5 text-mds-body-sm leading-7 text-mds-muted-foreground">
              <li><strong className="text-mds-foreground">Scanned records.</strong> Correct the reading sequence and orientation before filing or printing.</li>
              <li><strong className="text-mds-foreground">Classroom materials.</strong> Put a cover and instructions first, then arrange the retained exercises in the intended sequence.</li>
              <li><strong className="text-mds-foreground">Documents from multiple files.</strong> Use PDF Merge to assemble the source, then arrange and rotate its pages here.</li>
              <li><strong className="text-mds-foreground">Page images.</strong> Use PDF to Images after organizing when you need a separate PNG or JPEG for each retained page.</li>
            </ul>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Recovery" title="What to Do When Organizing or Exporting Fails" />
            <dl className="mt-mds-4 space-y-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
              {[
                ["The file could not be opened", "Choose a valid, unlocked PDF with at least one page. If you already have a document open, a failed replacement keeps its page list and edits available."],
                ["A preview is unavailable", "Continue using the original page numbers. Review the resulting document in a PDF viewer, where you can inspect the contents at full size."],
                ["A page was removed accidentally", "Use Reset pages to restore the original order, orientation, and all removed pages, then apply the edits again."],
                ["The edited PDF could not be created", "The page edits remain available after an export error. Retry Download PDF. If processing continues to fail on a large document, try a smaller source or a device with more available memory."],
              ].map(([label, detail]) => (
                <div key={label} className="rounded-mds-md border border-mds-border bg-mds-background p-mds-4">
                  <dt className="font-semibold text-mds-foreground">{label}</dt>
                  <dd className="mt-mds-2">{detail}</dd>
                </div>
              ))}
            </dl>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Local processing" title="File Privacy, Offline Use, and Editing Sessions" />
            <p className="mt-mds-4 text-mds-body-sm leading-7 text-mds-muted-foreground">
              The source file, thumbnails, page edits, and PDF generation are handled in your browser. Once the app has cached the organizer and its processing resources,
              you can open local PDFs and export edited copies offline. The current edits live in the open workspace until you replace or remove the document, reload, or close the page.
            </p>
            <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
              Download any copy you wish to keep before clearing the workspace. Your browser saves the resulting file to its chosen download location.
              Keep sensitive documents and their downloaded copies in a suitable location on your device, and confirm that the new document contains the intended pages before sharing it.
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
