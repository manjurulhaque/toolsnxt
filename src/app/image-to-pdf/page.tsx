import type { Metadata } from "next"
import Link from "next/link"
import { EducationalDisclaimerCard, InfoBox, PanelHeader, ToolPanel } from "@/components/tool-page"
import { SITE_NAME, SITE_URL } from "@/lib/site"
import { ImageToPdfTool } from "./image-to-pdf-tool"

const pagePath = "/image-to-pdf"
const pageUrl = `${SITE_URL}${pagePath}`
const pageTitle = "Image to PDF Converter | Convert JPG, PNG, WebP and GIF Online"
const pageDescription =
  "Convert images to PDF online in your browser. Combine JPG, PNG, WebP, and GIF into a single merged PDF or export separate PDFs packaged in a ZIP archive."

const faqs = [
  {
    question: "What is an Image to PDF Converter?",
    answer:
      "An Image to PDF Converter creates a PDF document from one or more uploaded image files.",
  },
  {
    question: "How does this Image to PDF Converter work?",
    answer:
      "It loads selected images in the browser, processes them with pdf-lib, formats each page with your chosen page size (A4, Letter, Legal, or Fit), orientation, and margins, and downloads the PDF file.",
  },
  {
    question: "Is this Image to PDF Converter free?",
    answer: "Yes. This is a free online image to PDF converter.",
  },
  {
    question: "Can I choose between a single merged PDF and separate PDFs in a ZIP?",
    answer:
      "Yes. Under Conversion mode, choose 'Single Merged PDF' to bundle all images sequentially into one multi-page PDF document, or choose 'Separate PDFs in ZIP (1 PDF per image)' to export each image into an independent single-page PDF packaged inside a compressed .zip archive.",
  },
  {
    question: "Can I choose the page size and orientation?",
    answer:
      "Yes. You can select standard document sizes like A4, US Letter, or US Legal, or preserve original dimensions with Fit to Image. Orientation can be set to Auto (matching each image's aspect ratio), Portrait, or Landscape.",
  },
  {
    question: "Can I add page margins?",
    answer:
      "Yes. You can choose between No margin (0 mm), Small (5 mm), Normal (12 mm), or Large (20 mm) margins.",
  },
  {
    question: "Can I rotate images before converting?",
    answer:
      "Yes. You can rotate individual images 90° clockwise or counter-clockwise using the buttons on each card, or click Rotate All to turn all pages at once.",
  },
  {
    question: "Can I customize the output PDF filename?",
    answer:
      "Yes. Type your chosen filename into the Output filename field before clicking Download PDF or Download ZIP.",
  },
  {
    question: "Can I reorder or sort images automatically?",
    answer:
      "Yes. You can drag and drop cards to rearrange pages visually, use the Up and Down buttons, or use the Name (A → Z), Name (Z → A), and Reverse buttons in the toolbar to automatically sort pages.",
  },
  {
    question: "Can I duplicate an image page?",
    answer:
      "Yes. Click Copy on any image card to duplicate that page in the PDF sequence.",
  },
  {
    question: "Can I add page numbers to the PDF?",
    answer:
      "Yes. You can select from multiple page numbering formats like 'Page 1 of 5', '1 / 5', or simple numbers '1, 2, 3...', and place them at the bottom center, bottom right, or bottom left of each page.",
  },
  {
    question: "Can I add a watermark or footer note to the pages?",
    answer:
      "Yes. You can enter any custom watermark or note. Choose between a semi-transparent diagonal watermark across the center of each page or a discreet footer note aligned at the bottom margin.",
  },
  {
    question: "Can I convert images to grayscale or document scan mode?",
    answer:
      "Yes. You can choose Full Color (Original), Grayscale (neutral black-and-white), Document Scan (enhanced text contrast with whitened paper backgrounds to eliminate phone camera shadows and yellow tints), or Monochrome (high-contrast binary black-and-white for stamps and signatures).",
  },
  {
    question: "Which image formats are supported?",
    answer:
      "The picker accepts image files. The interface lists JPG, PNG, WebP, and GIF, and conversion depends on the browser being able to decode the selected image.",
  },
  {
    question: "Can I merge multiple images into one PDF?",
    answer:
      "Yes. Select multiple images and the converter creates one PDF with one page for each image.",
  },
  {
    question: "Can I convert images into separate PDF files instead of one merged document?",
    answer:
      "Yes. In the Conversion mode dropdown, select 'Separate PDFs in ZIP (1 PDF per image)'. Each image is processed with your chosen settings (orientation, margins, background, scan mode, watermark) into a standalone 1-page PDF, and all PDFs are downloaded together in a single ZIP file.",
  },
  {
    question: "Can I remove an image before converting?",
    answer:
      "Yes. Use Remove on a selected image card, or Clear to remove the whole selection.",
  },
  {
    question: "Can I preview the PDF or separate PDFs before downloading?",
    answer:
      "Yes. Click 'Preview PDF' (or 'Preview PDFs') to inspect rendered output in an interactive modal. When converting to separate PDFs, the viewer lets you browse through each generated PDF with Next/Previous buttons, open any file in a new tab, or download individual files.",
  },
  {
    question: "Can I keep transparent backgrounds from PNG or WebP images?",
    answer:
      "Yes. Select 'Transparent (Preserve Alpha)' in the Page background dropdown. The tool embeds lossless PNG images with an alpha channel so transparent areas remain transparent in the resulting PDF.",
  },
  {
    question: "Can I choose between lossless PNG and compressed JPEG output?",
    answer:
      "Yes. You can choose 'Lossless PNG' for razor-sharp text, line art, and diagrams with zero compression artifacts, 'Compressed JPEG' with customizable quality for smaller file sizes, or 'Auto' which selects PNG for transparent graphics and JPEG for photos.",
  },
  {
    question: "Will image quality change?",
    answer:
      "If you choose Lossless PNG, image fidelity is 100% preserved with zero compression artifacts. If you select JPEG, quality and file size can be adjusted using the quality slider.",
  },
  {
    question: "Does it work on mobile devices?",
    answer:
      "Yes. The tool uses standard browser file input and controls that work on modern mobile and desktop browsers.",
  },
  {
    question: "Is my data uploaded to a server?",
    answer:
      "The page processes images locally in your browser. The selected files are not intentionally uploaded by this converter.",
  },
  {
    question: "Can I print the generated PDF?",
    answer:
      "Yes. By choosing standard page sizes like A4 or US Letter with margins, the downloaded PDF is ready for printing from any PDF reader.",
  },
  {
    question: "Does it support large images?",
    answer:
      "Large images work and are processed sequentially to keep browser memory usage stable.",
  },
  {
    question: "Is there a file size limit?",
    answer:
      "This page does not show a fixed size limit, but practical limits depend on your browser, device memory, and the size of the selected images.",
  },
  {
    question: "Can I convert PNG to PDF?",
    answer:
      "Yes, if your browser can decode the PNG file selected through the image picker.",
  },
  {
    question: "Can I convert JPG to PDF?",
    answer:
      "Yes. JPG and JPEG images are suitable inputs for this converter.",
  },
  {
    question: "Is the generated PDF compatible with Adobe Reader?",
    answer:
      "Yes. The file is generated using pdf-lib according to ISO standard PDF specifications and opens in Adobe Reader, browser viewers, and mobile readers.",
  },
  {
    question: "Does this converter perform OCR?",
    answer:
      "No. It places images into a PDF and does not extract searchable text from photos or scans.",
  },
]

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: pageTitle,
    description: pageDescription,
    url: pageUrl,
    isPartOf: {
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
    },
    about: ["Image to PDF Converter", "JPG to PDF", "PNG to PDF", "PDF Document"],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Image to PDF Converter",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    url: pageUrl,
    description: pageDescription,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Image to PDF Converter",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    url: pageUrl,
    description: pageDescription,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Image to PDF Converter",
        item: pageUrl,
      },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to convert images to PDF",
    description: "Create a downloadable PDF from one or more browser-supported image files.",
    step: [
      {
        "@type": "HowToStep",
        name: "Choose images",
        text: "Select one or more image files from your device.",
      },
      {
        "@type": "HowToStep",
        name: "Arrange, rotate, and edit pages",
        text: "Rotate pages 90° clockwise or counter-clockwise, duplicate, or sort pages using A-Z or manual order.",
      },
      {
        "@type": "HowToStep",
        name: "Configure layout, format, and conversion mode",
        text: "Choose your preferred page size, orientation, margins, page background, image format (Lossless PNG or JPEG), color mode, numbering, watermark, and conversion mode (Single Merged PDF or Separate PDFs in ZIP).",
      },
      {
        "@type": "HowToStep",
        name: "Preview or download PDF / ZIP",
        text: "Click Preview to inspect the document or browse individual files in the modal viewer, then click Download PDF or Download ZIP to save your files.",
      },
      {
        "@type": "HowToStep",
        name: "Review output",
        text: "Open the downloaded PDF or extract the ZIP archive to review pages before printing or sharing.",
      },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  },
]

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: {
    canonical: pagePath,
  },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: pageUrl,
    siteName: SITE_NAME,
    type: "website",
  },
  twitter: {
    card: "summary",
    title: pageTitle,
    description: pageDescription,
  },
}

export default function ImageToPdfPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <main className="bg-[var(--page-cream)] text-[var(--ink-900)]">
        <section id="image-pdf-workspace" data-mds-theme="light" className="mx-auto max-w-6xl px-5 py-8 sm:px-8 lg:py-12">
          <ImageToPdfTool />
        </section>

        <section className="mx-auto max-w-6xl space-y-6 px-5 pb-12 sm:px-8 lg:pb-16">
          <ToolPanel>
            <PanelHeader eyebrow="Guide" title="What Is an Image to PDF Converter?" />
            <div className="mt-6 space-y-4 text-sm leading-7 text-[var(--ink-700)]">
              <p>
                An Image to PDF Converter turns photos, scans, screenshots, and graphics into a
                PDF document. PDF is widely used because it presents fixed-layout pages that are
                easy to share, open, archive, and print across many systems.
              </p>
              <p>
                This tool is useful for document scans, assignments, business reports, contracts,
                invoices, receipts, portfolios, presentations, image archiving, and printable photo
                documents. It creates the PDF locally in the browser from the images you choose.
              </p>
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Method" title="How the Image to PDF Converter Works" />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                ["Upload images", "Choose one or more image files using the file picker."],
                ["Rotate and edit", "Rotate individual pages 90° CW/CCW, duplicate pages, or rotate all pages at once."],
                ["Quick sorting", "Reorder pages manually with Up/Down or sort automatically with A-Z, Z-A, and Reverse."],
                ["Page size presets", "Choose A4, US Letter, US Legal, or Fit to Image."],
                ["Orientation options", "Select Auto (detect per image), Portrait, or Landscape."],
                ["Margin controls", "Pick No margin, Small (5 mm), Normal (12 mm), or Large (20 mm)."],
                ["Page background", "Choose Standard White, Transparent (preserve alpha), Warm Cream, or Black."],
                ["Lossless PNG & JPEG", "Embed crisp lossless PNGs with alpha transparency or compressed JPEGs."],
                ["Color & scan modes", "Choose Full Color, Grayscale, Document Scan (whitened paper & sharp text), or Monochrome."],
                ["Page numbering", "Add formatted page numbers (Page 1 of 5, 1 / 5, 1, 2, 3...) at the bottom center, right, or left."],
                ["Watermark & footer", "Overlay a diagonal watermark across each page or print a discreet footer note at the bottom."],
                ["Conversion mode", "Export as a single multi-page merged PDF or package individual 1-page PDFs into a ZIP archive."],
                ["Live PDF preview", "Open a full responsive modal preview with page scrolling, multi-file browsing, and direct download."],
                ["Custom filename", "Enter a custom filename for your downloaded PDF document or ZIP archive."],
                ["pdf-lib & JSZip engine", "Generates standard ISO-compliant PDFs and compressed ZIP archives locally in your browser."],
              ].map(([label, text]) => (
                <InfoBox key={label}>
                  <strong className="block text-[var(--ink-900)]">{label}</strong>
                  <span>{text}</span>
                </InfoBox>
              ))}
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Formats" title="Supported Image Formats" />
            <div className="mt-6 space-y-4 text-sm leading-7 text-[var(--ink-700)]">
              <p>
                The file picker accepts image files and the interface lists JPG, PNG, WebP, and
                GIF. In practice, conversion depends on browser image decoding through
                <code className="mx-1 rounded bg-[var(--page-cream)] px-1">createImageBitmap</code>
                and canvas rendering. Unsupported or damaged image files may fail during conversion.
              </p>
              <InfoBox>
                The generated PDF supports both Lossless PNG (preserving full alpha transparency and crisp pixel detail) and Compressed JPEG. Transparent backgrounds and PNG formats are embedded directly using pdf-lib&apos;s native PNG engine.
              </InfoBox>
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Output" title="PDF Output Accuracy" />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                ["Image placement", "Each selected image becomes one PDF page in the current order."],
                ["Page rotation", "Pages reflect individual 90°, 180°, and 270° orientation adjustments."],
                ["Page size", "Dimensions match your chosen format (A4, Letter, Legal, or Fit to Image)."],
                ["Margins", "Margins keep images centered with even spacing on all edges."],
                ["Quality", "The quality slider affects JPEG export quality and PDF file size."],
                ["Background", "Images are drawn onto a clean white canvas background."],
                ["Custom filename", "The downloaded PDF is saved using your specified document name."],
                ["Download ready", "Downloads immediately in your browser for printing or sharing."],
              ].map(([label, text]) => (
                <InfoBox key={label}>
                  <strong className="block text-[var(--ink-900)]">{label}</strong>
                  <span>{text}</span>
                </InfoBox>
              ))}
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Examples" title="Common Examples" />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                ["Receipts", "Combine scanned receipts into one PDF for expense records."],
                ["Assignments", "Convert homework photos into a single PDF submission."],
                ["Product images", "Merge product photos into a simple catalog PDF."],
                ["Printing", "Create a printable PDF from one or more images."],
                ["Screenshots", "Combine screenshots into a single shareable PDF."],
              ].map(([label, text]) => (
                <InfoBox key={label}>
                  <strong className="block text-[var(--ink-900)]">{label}</strong>
                  <span>{text}</span>
                </InfoBox>
              ))}
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Features" title="Implemented Features" />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                ["Multiple image upload", "Select more than one image file at a time."],
                ["Drag & drop reordering", "Click and drag cards to visually reorder pages in the sequence."],
                ["Page rotation", "Rotate individual pages 90° CW/CCW, or rotate all pages together."],
                ["Quick sorting", "Sort pages by filename (A-Z, Z-A) or reverse sequence in one click."],
                ["Page duplication", "Duplicate any page in the sequence with a single click."],
                ["Standard page sizes", "Choose A4, US Letter, US Legal, or Fit to Image."],
                ["Orientation control", "Auto-detect orientation per image or enforce Portrait/Landscape."],
                ["Custom margins", "Configure None, Small (5 mm), Normal (12 mm), or Large (20 mm) margins."],
                ["Lossless PNG quality", "Embed crisp PNGs with zero compression loss, ideal for diagrams, signatures, and line art."],
                ["Transparent backgrounds", "Preserve PNG alpha transparency without flattening to white."],
                ["Custom backgrounds", "Choose Standard White, Transparent, Warm Cream, or Black page backgrounds."],
                ["Color & scan modes", "Convert pages to Grayscale, clean document scans with paper whitening, or use Monochrome."],
                ["Page numbering", "Add customizable page numbers (Page X of Y, X / Y, or 1, 2, 3...) at bottom center, right, or left."],
                ["Watermark overlay", "Apply a semi-transparent 45° diagonal text watermark across every page."],
                ["Conversion modes", "Export as a single merged PDF or package individual 1-page PDFs into a ZIP archive."],
                ["In-browser PDF preview", "Preview compiled PDFs or flip through separate files in a modal dialog before downloading."],
                ["Footer text note", "Print a clean, discreet footer note at the bottom margin of each page."],
                ["Custom filename", "Personalize the generated PDF or ZIP archive file name."],
                ["Image quality", "Set JPEG quality from 50% to 100%."],
                ["Memory safety", "Sequential processing prevents browser crashes with large batches."],
              ].map(([label, text]) => (
                <InfoBox key={label}>
                  <strong className="block text-[var(--ink-900)]">{label}</strong>
                  <span>{text}</span>
                </InfoBox>
              ))}
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Use" title="How to Use the Image to PDF Converter" />
            <ol className="mt-6 list-decimal space-y-3 pl-5 text-sm leading-7 text-[var(--ink-700)]">
              <li>Choose one or more image files.</li>
              <li>Review the selected images in the PDF page list and reorder with drag & drop, Up/Down, or A-Z sorting.</li>
              <li>Use the rotation buttons (-90° / +90°) on individual cards to fix sideways or upside-down photos.</li>
              <li>Select your preferred page size, orientation, margin, page background, and image format (Lossless PNG or JPEG).</li>
              <li>Optionally configure color mode (Color, Grayscale, Document Scan), page numbering, and watermark.</li>
              <li>Choose your Conversion Mode: Single Merged PDF or Separate PDFs in ZIP (1 PDF per image).</li>
              <li>Set a custom output filename and adjust the image quality slider if desired.</li>
              <li>Click Preview to inspect your document (or flip through separate PDFs), or click Download to save directly.</li>
              <li>Open your downloaded PDF or extract the ZIP archive to verify the pages.</li>
            </ol>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Results" title="Understanding the Output" />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                ["Generated PDF", "A PDF file is created from the selected image list."],
                ["Number of pages", "The status message confirms how many pages were created."],
                ["Selected images", "The right panel shows thumbnails, file names, and file sizes."],
                ["Total size", "The badge shows selected file count and total uploaded-image size."],
                ["Downloaded file", "The browser downloads the generated PDF file."],
                ["Errors", "If conversion fails, the status message asks you to try different image files."],
              ].map(([label, text]) => (
                <InfoBox key={label}>
                  <strong className="block text-[var(--ink-900)]">{label}</strong>
                  <span>{text}</span>
                </InfoBox>
              ))}
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Applications" title="Common Use Cases" />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                ["Education", "Submit worksheets, homework photos, notes, and assignments as one PDF."],
                ["Office documents", "Turn scans, receipts, invoices, contracts, and reports into portable files."],
                ["Business records", "Collect signed pages, delivery proofs, expense images, and product references."],
                ["Portfolios", "Combine design, art, photography, or presentation images into a PDF packet."],
                ["Printing", "Prepare image pages for review in a PDF reader before printing."],
                ["Archiving", "Store related image records together in a single document file."],
              ].map(([label, text]) => (
                <InfoBox key={label}>
                  <strong className="block text-[var(--ink-900)]">{label}</strong>
                  <span>{text}</span>
                </InfoBox>
              ))}
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Practical Notes" title="Benefits, Limitations, Tips and Mistakes" />
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div>
                <h2 className="text-lg font-semibold">Benefits</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
                  <li>Combines multiple images into one downloadable PDF.</li>
                  <li>Runs directly in the browser without intentional file upload.</li>
                  <li>Supports page ordering and individual image removal.</li>
                  <li>Creates a format that is easy to share, open, and print.</li>
                </ul>
              </div>
              <div>
                <h2 className="text-lg font-semibold">Limitations</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
                  <li>Output depends on browser-supported image decoding.</li>
                  <li>Very large images may increase memory use and PDF file size.</li>
                  <li>The converter does not perform OCR or PDF/A certification.</li>
                  <li>Image quality depends on the uploaded images and selected JPEG quality.</li>
                </ul>
              </div>
              <div>
                <h2 className="text-lg font-semibold">Tips for Best Results</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
                  <li>Use clear, high-resolution source images.</li>
                  <li>Upload images in the desired page order or reorder them before download.</li>
                  <li>Crop unnecessary borders before uploading when needed.</li>
                  <li>Review the downloaded PDF before sharing, printing, or submitting it.</li>
                </ul>
              </div>
              <div>
                <h2 className="text-lg font-semibold">Common Mistakes</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
                  <li>Uploading unsupported or corrupted image files.</li>
                  <li>Using blurry, low-resolution, or rotated images.</li>
                  <li>Forgetting to arrange the page order.</li>
                  <li>Expecting OCR, selectable text, PDF/A, or accessibility tagging.</li>
                </ul>
              </div>
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="FAQ" title="Frequently Asked Questions" />
            <div className="mt-6 grid gap-3">
              {faqs.map((faq) => (
                <details
                  key={faq.question}
                  className="rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)] p-4"
                >
                  <summary className="cursor-pointer text-sm font-semibold text-[var(--ink-900)]">
                    {faq.question}
                  </summary>
                  <p className="mt-3 text-sm leading-7 text-[var(--ink-700)]">{faq.answer}</p>
                </details>
              ))}
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="More Tools" title="Related Tools" />
            <nav aria-label="Related tools" className="mt-6 grid gap-3 text-sm font-semibold md:grid-cols-3">
              {[
                ["PDF Merge", "/pdf-merge"],
                ["PDF Split", "/pdf-split"],
                ["PDF Compress", "/pdf-compress"],
                ["PDF to Images", "/pdf-to-images"],
                ["Image Resizer", "/image-resizer"],
                ["Image Converter", "/image-converter"],
                ["Base64 Encoder / Decoder", "/base64-encoder-decoder"],
                ["QR Code Generator", "/qr-code-generator"],
              ].map(([label, href]) => (
                <Link
                  key={href}
                  className="rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)] p-4 transition hover:bg-white"
                  href={href}
                >
                  {label}
                </Link>
              ))}
            </nav>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Glossary" title="PDF and Image Terms" />
            <dl className="mt-6 grid gap-4 text-sm leading-7 text-[var(--ink-700)] md:grid-cols-2">
              {[
                ["PDF", "Portable Document Format, a fixed-layout document format."],
                ["Raster Image", "An image made from pixels, such as a photo or screenshot."],
                ["Resolution", "The pixel dimensions or detail level of an image."],
                ["DPI", "Dots per inch, commonly used when discussing print resolution."],
                ["Compression", "Reducing file size by encoding data more efficiently."],
                ["JPEG", "A common lossy image format used for photos."],
                ["PNG", "A common lossless image format often used for screenshots and graphics."],
                ["Page Orientation", "Whether a page is portrait or landscape."],
                ["Page Size", "The width and height of a PDF page."],
                ["PDF Document", "A file containing one or more fixed-layout pages."],
                ["Image Scaling", "Changing how large an image appears on a page."],
                ["Lossless Compression", "Compression that preserves original image data when decoded."],
                ["Lossy Compression", "Compression that can discard some data to reduce file size."],
              ].map(([term, definition]) => (
                <div key={term}>
                  <dt className="font-semibold text-[var(--ink-900)]">{term}</dt>
                  <dd>{definition}</dd>
                </div>
              ))}
            </dl>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Sources" title="References" />
            <ul className="mt-6 space-y-3 text-sm leading-7 text-[var(--ink-700)]">
              <li>
                <a
                  className="font-semibold text-[var(--ink-900)] underline-offset-4 hover:underline"
                  href="https://www.iso.org/standard/51502.html"
                  rel="noreferrer"
                >
                  ISO 32000-1:2008. Document management - Portable document format - Part 1: PDF 1.7.
                </a>
              </li>
              <li>
                <a
                  className="font-semibold text-[var(--ink-900)] underline-offset-4 hover:underline"
                  href="https://www.adobe.com/acrobat/about-adobe-pdf.html"
                  rel="noreferrer"
                >
                  Adobe Acrobat. What is a PDF?
                </a>
              </li>
              <li>
                <a
                  className="font-semibold text-[var(--ink-900)] underline-offset-4 hover:underline"
                  href="https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types"
                  rel="noreferrer"
                >
                  MDN Web Docs. Image file type and format guide.
                </a>
              </li>
              <li>
                <a
                  className="font-semibold text-[var(--ink-900)] underline-offset-4 hover:underline"
                  href="https://www.w3.org/WAI/tutorials/images/"
                  rel="noreferrer"
                >
                  W3C WAI. Images Tutorial.
                </a>
              </li>
              <li>
                <a
                  className="font-semibold text-[var(--ink-900)] underline-offset-4 hover:underline"
                  href="https://pdf-lib.js.org/"
                  rel="noreferrer"
                >
                  pdf-lib. Create and modify PDF documents in JavaScript.
                </a>
              </li>
              <li>
                <a
                  className="font-semibold text-[var(--ink-900)] underline-offset-4 hover:underline"
                  href="https://www.section508.gov/create/pdfs/"
                  rel="noreferrer"
                >
                  Section508.gov. Create Accessible PDFs.
                </a>
              </li>
            </ul>
          </ToolPanel>

                  <EducationalDisclaimerCard type="educational">
          <p>
            This Image to PDF Converter generates PDF documents from uploaded images using the
            implemented browser conversion process. Results are intended for educational,
            informational, and general productivity use. Verify output before submitting,
            printing, archiving, or sharing important documents. This tool does not certify
            compliance with archival, legal, accessibility, regulatory, PDF/A, or industry-specific
            PDF standards unless those requirements are explicitly implemented.
          </p>
        </EducationalDisclaimerCard>
        </section>
      </main>
    </>
  )
}
