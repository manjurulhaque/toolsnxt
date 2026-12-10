import type { Metadata } from "next"
import Link from "next/link"
import { PanelHeader, ToolIntro, ToolPage, ToolPanel } from "@/components/tool-page"
import { SITE_NAME, SITE_URL } from "@/lib/site"
import { BatchImageCompressorTool } from "./batch-image-compressor-tool"

const pagePath = "/batch-image-compressor"
const pageUrl = `${SITE_URL}${pagePath}`
const toolName = "Batch Image Compressor"
const title = "Free Batch Image Compressor | JPG, PNG & WebP"
const description =
  "Compress multiple JPG, PNG, and WebP images for free in your browser. Adjust quality, compare file size savings, and download the batch as a ZIP."

const formats = [
  ["JPG / JPEG", "Photos stay in JPEG format. The quality slider controls how much detail the new file retains."],
  ["PNG", "Still PNGs can be saved as smaller WebP files with transparency. Keep a copy of the PNG if your destination requires that format."],
  ["WebP", "Still WebP images are re-encoded as WebP. Transparent areas are preserved."],
]

const faqs = [
  {
    question: "Does compressing images change their dimensions?",
    answer:
      "The compressor keeps the original width and height in pixels. Lower quality can make fine detail, sharp edges, or smooth gradients look different even at the same dimensions.",
  },
  {
    question: "Can I compress images to an exact size like 100 KB?",
    answer:
      "The slider sets image quality. To work toward a file size limit, check the output size for each image and try a lower setting if needed. If the image is still too large, reducing its pixel dimensions can help.",
  },
  {
    question: "Why did some images stay the same size?",
    answer:
      "The tool keeps the original if the encoded image is the same size or larger. Animated PNG and WebP files are also kept as originals so they retain their frames.",
  },
  {
    question: "Does compression preserve EXIF metadata?",
    answer:
      "Re-encoded images can lose EXIF information such as camera settings and GPS coordinates. Files kept as originals retain their existing metadata.",
  },
  {
    question: "Are my photos uploaded anywhere?",
    answer:
      "Your browser reads and compresses the files on your device. It also creates the ZIP locally.",
  },
]

const relatedTools = [
  ["Image Resizer", "/image-resizer", "Change width and height before compressing."],
  ["Image Converter", "/image-converter", "Choose a specific output format for your images."],
  ["Image to PDF", "/image-to-pdf", "Combine images into a single PDF document."],
]

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": pageUrl,
      name: title,
      description,
      url: pageUrl,
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
      mainEntity: { "@id": `${pageUrl}#app` },
      breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
    },
    {
      "@type": "WebApplication",
      "@id": `${pageUrl}#app`,
      name: toolName,
      description,
      url: pageUrl,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Any",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${pageUrl}#breadcrumb`,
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
  openGraph: { title, description, url: pageUrl, siteName: SITE_NAME, type: "website" },
  twitter: { card: "summary", title, description },
}

export default function BatchImageCompressorPage() {
  return (
    <ToolPage columns="wide-output">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ToolPanel className="lg:col-span-2">
        <ToolIntro eyebrow="Image tool" title={toolName}>
          Compress multiple JPG, PNG, and WebP images at once. Compare file size savings and save
          each image or download the batch as a ZIP. Your files stay on your device.
        </ToolIntro>
      </ToolPanel>
      <BatchImageCompressorTool />

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Guide" title="How to Compress Multiple Images at Once" />
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
          <li>Drag your JPG, PNG, or WebP files into the tool, or select them with <strong>Choose images</strong>.</li>
          <li>Use the <strong>Image quality</strong> slider to set one quality level for the batch. The default is 80%.</li>
          <li>Select <strong>Compress images</strong>, then check each file’s original size, output size, and percentage saved.</li>
          <li>Select <strong>Download ZIP</strong> for the ready files or <strong>Download</strong> beside an individual image.</li>
        </ol>
      </ToolPanel>

      <ToolPanel>
        <PanelHeader eyebrow="Formats" title="JPG, PNG, and WebP Compression" />
        <dl className="mt-4 space-y-3 text-sm leading-7 text-[var(--ink-700)]">
          {formats.map(([format, detail]) => (
            <div key={format}>
              <dt className="font-semibold text-[var(--ink-900)]">{format}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      </ToolPanel>

      <ToolPanel>
        <PanelHeader eyebrow="Results" title="How to Read Your File Size Savings" />
        <div className="mt-4 space-y-3 text-sm leading-7 text-[var(--ink-700)]">
          <p>
            The summary compares the combined original and output sizes for files ready to download.
            For example, a batch that goes from 12 MB to 7.2 MB saves 40%. The ZIP file may be slightly
            larger than the combined output sizes because the archive also stores filenames and directory information.
          </p>
          <p>
            For website photos, try the default quality and review the result at the size it will appear on
            the page. For screenshots or product images with small text, check that lettering and edges are clear
            before lowering quality further. For email attachments, use the output sizes to check how much room
            you have under the attachment limit.
          </p>
        </div>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="FAQ" title="Frequently Asked Questions" />
        <div className="mt-6 grid gap-3">
          {faqs.map(({ question, answer }) => (
            <details
              key={question}
              className="rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)] p-4"
            >
              <summary className="cursor-pointer text-sm font-semibold">{question}</summary>
              <p className="mt-3 text-sm leading-7 text-[var(--ink-700)]">{answer}</p>
            </details>
          ))}
        </div>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="More Tools" title="Related Image Tools" />
        <nav aria-label="Related tools" className="mt-6 grid gap-3 text-sm md:grid-cols-3">
          {relatedTools.map(([label, href, detail]) => (
            <Link
              key={href}
              href={href}
              className="rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)] p-4 transition hover:bg-white"
            >
              <span className="block font-semibold">{label}</span>
              <span className="mt-1 block leading-6 text-[var(--ink-700)]">{detail}</span>
            </Link>
          ))}
        </nav>
      </ToolPanel>
    </ToolPage>
  )
}
