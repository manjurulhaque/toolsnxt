import type { Metadata } from "next"
import Link from "next/link"
import { EducationalDisclaimerCard, InfoBox, PanelHeader, ToolIntro, ToolPage, ToolPanel } from "@/components/tool-page"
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

const glossary = [
  ["Lossy compression", "Encoding that discards some image information to reduce file size."],
  ["Lossless compression", "Encoding that preserves the original pixel data when decoded."],
  ["Pixel dimensions", "The width and height of the image in pixels."],
  ["Alpha channel", "Image data that describes how transparent each pixel is."],
  ["EXIF metadata", "Information stored alongside an image, such as camera settings and GPS coordinates."],
  ["ZIP archive", "A single downloadable file that bundles several files for extraction."],
]

const references = [
  ["MDN image file type and format guide", "https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types"],
  ["MDN canvas image export documentation", "https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob"],
  ["W3C PNG specification, including animated PNG", "https://www.w3.org/TR/png-3/"],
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
        <PanelHeader eyebrow="Guide" title="What Is a Batch Image Compressor?" />
        <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
          A batch image compressor reduces the storage size of several image files using one set of
          controls. You can prepare a folder of photos for a website or a set of screenshots for an
          email, then review each result before choosing which files to download.
        </p>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Method" title="How Batch Image Compression Works" />
        <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
          The browser reads one image at a time, draws it to a canvas at its original pixel dimensions,
          and encodes a new file at the selected quality. The tool compares the two file sizes in
          bytes and keeps the smaller file. If the sizes match, it keeps the original. Animated
          PNG and WebP files keep their original bytes so they retain every frame.
        </p>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Formats" title="Supported Image Formats" />
        <dl className="mt-4 grid gap-4 text-sm leading-7 text-[var(--ink-700)] md:grid-cols-3">
          {formats.map(([format, detail]) => (
            <div key={format}>
              <dt className="font-semibold text-[var(--ink-900)]">{format}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Options" title="Compression Options and Output Formats" />
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <InfoBox>
            <strong className="block">Image quality</strong>
            The slider runs from 1% to 100% and starts at 80%. Lower values can save more space
            at the cost of fine detail. The percentage sets encoder quality, so 80% quality
            can produce different savings for different files.
          </InfoBox>
          <InfoBox>
            <strong className="block">Automatic output format</strong>
            JPEG files are encoded as JPG. Still PNG and WebP files are encoded as WebP.
            If the browser cannot encode WebP, the tool keeps the original image.
          </InfoBox>
        </div>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Accuracy" title="Image Quality and Compression Accuracy" />
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <InfoBox>
            <strong className="block">File size</strong>
            Savings come from the actual output size in bytes. The displayed sizes and percentages
            are rounded, so two different byte counts can appear as the same number of kilobytes.
          </InfoBox>
          <InfoBox>
            <strong className="block">Visual quality</strong>
            Re-encoded images retain their pixel dimensions. The encoder can change fine texture,
            text edges, or color gradients, and the same setting can produce different results
            across browsers.
          </InfoBox>
        </div>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Examples" title="Common Image Compression Examples" />
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <InfoBox>
            <strong className="block">A folder of JPEG photos</strong>
            If a batch goes from 12 MB to 7.2 MB, the total savings are 40%. Check individual photos
            for subjects with fine detail, such as hair, fabric, or foliage.
          </InfoBox>
          <InfoBox>
            <strong className="block">A transparent PNG logo</strong>
            A 400 KB PNG that yields a 160 KB WebP saves 60%. Check the edges on the background
            where the logo will appear.
          </InfoBox>
        </div>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Features" title="Batch Image Compressor Features" />
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
          <li>Add files with drag and drop or the file picker, and remove individual files from a batch.</li>
          <li>Track the number of files processed and see a message beside each file that fails.</li>
          <li>See output thumbnails and compare individual file sizes and total batch savings.</li>
          <li>Download one image or collect every ready file in a ZIP. Duplicate names get a numbered suffix in the archive.</li>
        </ul>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Use" title="How to Compress Multiple Images at Once" />
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
          <li>Drag your JPG, PNG, or WebP files into the tool, or select them with <strong>Choose images</strong>.</li>
          <li>Use the <strong>Image quality</strong> slider to set one quality level for the batch.</li>
          <li>Select <strong>Compress images</strong>, then check each file’s original size, output size, and percentage saved.</li>
          <li>Select <strong>Download ZIP</strong> for the ready files or <strong>Download</strong> beside an individual image.</li>
        </ol>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Output" title="How to Read Your File Size Savings" />
        <div className="mt-4 space-y-3 text-sm leading-7 text-[var(--ink-700)]">
          <p>
            <strong>Original</strong> is the total size of the source files with a result.
            <strong> Output</strong> is the size of the corresponding downloads, including any
            originals the tool kept. <strong>Saved</strong> shows the percentage decrease across those files.
          </p>
          <p>
            The ZIP includes files marked ready. It may be slightly larger than the combined output
            sizes because the archive stores filenames and directory information.
          </p>
        </div>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Applications" title="Common Use Cases" />
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
          <li><strong>Websites and portfolios.</strong> Prepare a gallery and review photos at the size they will appear on the page.</li>
          <li><strong>Online stores.</strong> Make product photos smaller while checking that labels and product details stay legible.</li>
          <li><strong>Email attachments.</strong> Add up the finished file sizes before sending a group of photos or screenshots.</li>
        </ul>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Practical Notes" title="Benefits, Limitations, Tips, and Common Mistakes" />
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <InfoBox>
            <strong className="block">Benefits</strong>
            One batch can include JPG, PNG, and WebP files together, and all processing happens on your device.
          </InfoBox>
          <InfoBox>
            <strong className="block">Limitations</strong>
            Browser memory and canvas limits can affect very large images. If a file fails, try resizing
            it first or process fewer large files at a time.
          </InfoBox>
          <InfoBox>
            <strong className="block">Tips</strong>
            Test quality on a few representative images first. Use separate batches for photos and images
            with small text if they need different quality settings.
          </InfoBox>
          <InfoBox>
            <strong className="block">Common mistakes</strong>
            Start each new compression attempt from the original file. Using a previously compressed copy
            can introduce additional artifacts.
          </InfoBox>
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

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Glossary" title="Image Compression Terms" />
        <dl className="mt-4 grid gap-4 text-sm leading-7 text-[var(--ink-700)] md:grid-cols-2">
          {glossary.map(([term, meaning]) => (
            <div key={term}>
              <dt className="font-semibold text-[var(--ink-900)]">{term}</dt>
              <dd>{meaning}</dd>
            </div>
          ))}
        </dl>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Sources" title="References" />
        <ul className="mt-4 space-y-2 text-sm leading-7">
          {references.map(([label, href]) => (
            <li key={href}>
              <a href={href} rel="noreferrer" className="font-semibold underline-offset-4 hover:underline">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </ToolPanel>

      <div className="lg:col-span-2">
        <EducationalDisclaimerCard type="educational">
          <p>
            This tool is intended for general image preparation. Keep source files for archival or
            print workflows, and check the quality, format, and metadata of compressed copies before
            publishing or submitting them.
          </p>
        </EducationalDisclaimerCard>
      </div>
    </ToolPage>
  )
}
