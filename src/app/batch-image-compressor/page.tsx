import type { Metadata } from "next"
import { ImageIcon } from "@/components/icons"
import { RelatedTools } from "@/components/related-tools"
import { Badge } from "@/components/ui/surface"
import { ToolPageTemplate } from "@/templates/tool-page-template"
import { EducationalDisclaimerCard, InfoBox, PanelHeader, ToolPanel } from "@/components/tool-page"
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
  {
    question: "Can I choose the output image format?",
    answer: "The compressor selects the format automatically. JPEG images are encoded as JPEG, and still PNG and WebP images are encoded as WebP when the resulting image is smaller. Use Image Converter if you need a particular output format.",
  },
  {
    question: "Does 100% image quality guarantee lossless compression?",
    answer: "The upper end of the quality slider requests the encoder's highest quality setting. JPEG or WebP encoding can still change the decoded pixels. Keep your original file whenever exact image data or metadata is required.",
  },
  {
    question: "Can I try a different quality setting on the same files?",
    answer: "Yes. Changing the slider clears the previous results and retains the selected source files. Compress images again to evaluate the new quality setting from those sources. Download any previous results you want to keep before changing the slider.",
  },
  {
    question: "What happens when different images have the same output filename?",
    answer: "The ZIP gives subsequent duplicate names a numbered suffix, such as photo-2.webp. This also handles names that differ only by capitalization. Individual downloads use the generated or original image filename.",
  },
  {
    question: "Can I download the batch if one image fails?",
    answer: "Yes. A failed file displays an inline error. Other completed files remain available through their individual downloads and Download ZIP. Replace or remove the unreadable image and compress the selected files again if needed.",
  },
  {
    question: "Does the batch compressor work offline?",
    answer: "Yes, after the app has cached the compressor and its processing and ZIP resources. Keep your original files on your device and download the results before reloading or closing the workspace, since the selected files and results belong to the current editing session.",
  },
]


const glossary = [
  ["Lossy compression", "Encoding that discards some image information to reduce file size."],
  ["Lossless compression", "Encoding that preserves the original pixel data when decoded."],
  ["Pixel dimensions", "The width and height of the image in pixels."],
  ["Alpha channel", "Image data that describes how transparent each pixel is."],
  ["EXIF metadata", "Information stored alongside an image, such as camera settings and GPS coordinates."],
  ["ZIP archive", "A single downloadable file that bundles several files for extraction."],
  ["Image quality", "The encoding setting used when generating a compressed JPEG or WebP copy."],
  ["File size savings", "The reduction in bytes between the source file and the selected output, usually expressed as a percentage of the source size."],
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
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ToolPageTemplate
        title={toolName}
        category="Image tool"
        description="Compress JPG, PNG, and WebP images on your device. Compare file size savings and download individual images or the whole batch as a ZIP."
        icon={<ImageIcon />}
        headerActions={<Badge tone="success">100% In-Browser</Badge>}
        workspace={<BatchImageCompressorTool />}
        workspaceId="batch-image-compressor-workspace"
        relatedTools={
          <ToolPanel>
            <PanelHeader eyebrow="More Tools" title="Related Image Tools" />
            <RelatedTools toolId="batch-image-compressor" descriptions={{
              "image-resizer": "Change width and height before compressing.",
              "image-converter": "Choose a specific output format for your images.",
              "image-to-pdf": "Combine images into a single PDF document.",
            }} />
          </ToolPanel>
        }
        instructions={
          <ToolPanel>
            <PanelHeader eyebrow="Use" title="How to Compress Multiple Images at Once" />
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-7 text-mds-muted-foreground">
              <li>Drag your JPG, PNG, or WebP files into the tool, or select them with <strong>Choose images</strong>.</li>
              <li>Use the <strong>Image quality</strong> slider to set one quality level for the batch.</li>
              <li>Check the selected file list. Remove any unwanted image before compressing, or add more images using the picker.</li>
              <li>Select <strong>Compress images</strong>, then check each file’s original size, output size, and percentage saved.</li>
              <li>Review the output thumbnails and messages, including any original files kept or failed images.</li>
              <li>Select <strong>Download ZIP</strong> for the ready files or <strong>Download</strong> beside an individual image.</li>
            </ol>
          </ToolPanel>
        }
        faq={
          <ToolPanel>
            <PanelHeader eyebrow="FAQ" title="Frequently Asked Questions" />
            <div className="mt-6 grid gap-3">
              {faqs.map(({ question, answer }) => (
                <details
                  key={question}
                  className="rounded-[1.2rem] border border-mds-border bg-mds-background p-4"
                >
                  <summary className="cursor-pointer text-sm font-semibold">{question}</summary>
                  <p className="mt-3 text-sm leading-7 text-mds-muted-foreground">{answer}</p>
                </details>
              ))}
            </div>
          </ToolPanel>
        }
      >
        <ToolPanel>
          <PanelHeader eyebrow="Guide" title="What Is a Batch Image Compressor?" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            A batch image compressor reduces the storage size of several image files using one set of
            controls. You can prepare a folder of photos for a website or a set of screenshots for an
            email, then review each result before choosing which files to download.
          </p>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            For example, a product gallery may contain several JPEG photographs, a transparent PNG logo, and an existing WebP banner.
            Adding them together allows you to try a common quality setting and identify which files benefit from another encoding pass.
            The downloaded images can have the same displayed dimensions as their original versions while occupying fewer bytes.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Method" title="How Batch Image Compression Works" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            The browser reads one image at a time, draws it to a canvas at its original pixel dimensions,
            and encodes a new file at the selected quality. The tool compares the two file sizes in
            bytes and keeps the smaller file. If the sizes match, it keeps the original. Animated
            PNG and WebP files keep their original bytes so they retain every frame.
          </p>
          <ol className="mt-mds-4 list-decimal space-y-mds-3 ps-mds-5 text-mds-body-sm leading-7 text-mds-muted-foreground">
            <li><strong className="text-mds-foreground">Identify the source.</strong> The compressor examines file headers to recognize JPEG, PNG, or WebP data. It checks supported PNG and WebP files for animation.</li>
            <li><strong className="text-mds-foreground">Decode and encode.</strong> For a still image, the browser decodes the file and draws it at its decoded pixel dimensions, then requests JPEG or WebP encoding at the selected quality.</li>
            <li><strong className="text-mds-foreground">Compare sizes.</strong> If the encoder returns the expected format and fewer bytes, the compressor uses that result. Otherwise it retains the source when the new file is no smaller or the requested format is unavailable.</li>
            <li><strong className="text-mds-foreground">Prepare downloads.</strong> Ready images receive local thumbnails and individual download links. The archive combines the available outputs when you select Download ZIP.</li>
          </ol>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            The browser encodes images sequentially, so the progress count advances as each file finishes or fails. The underlying quality parameter is described in the <a href="https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob" className="font-semibold text-mds-primary underline-offset-4 hover:underline">MDN canvas export documentation</a>.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Formats" title="Supported Image Formats" />
          <dl className="mt-4 grid gap-4 text-sm leading-7 text-mds-muted-foreground md:grid-cols-3">
            {formats.map(([format, detail]) => (
              <div key={format}>
                <dt className="font-semibold text-mds-foreground">{format}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            JPEG is commonly used for continuous-tone photographs. PNG is often used to preserve sharp graphic details and transparency. WebP supports transparency and can use lossy or lossless encoding.
            The compressor uses its browser&apos;s quality-based encoding for still PNG and WebP images and retains recognized animated PNG and WebP source files intact.
            Check the <a href="https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types" className="font-semibold text-mds-primary underline-offset-4 hover:underline">MDN image format guide</a> for format characteristics.
          </p>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            Files in formats such as GIF, SVG, AVIF, TIFF, and HEIC need conversion to a supported, readable image before they can be processed here.
            If your destination specifically requires PNG or JPEG, check the format of the individual download before using it.
          </p>
        </ToolPanel>

        <ToolPanel>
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
          <dl className="mt-mds-4 grid gap-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground sm:grid-cols-2">
            {[
              ["80% (starting setting)", "Try the default with a few representative images. Review their output sizes and fine details to decide whether to adjust the quality."],
              ["90% to 100%", "Try a higher setting when small text, fine texture, or subtle color changes are important. Inspect the downloaded result because the encoding may still alter pixels."],
              ["60% to 75%", "Try a lower range when reducing file size is a priority. Review each result at its intended display size and increase quality if important details become unclear."],
              ["Below 60%", "Experiment carefully when a strict size limit matters. Inspect edges, gradients and text for visible encoding artifacts. Consider resizing the source for the intended display dimensions as well."],
            ].map(([label, detail]) => (
              <div key={label} className="rounded-mds-md border border-mds-border bg-mds-background p-mds-4">
                <dt className="font-semibold text-mds-foreground">{label}</dt>
                <dd className="mt-mds-2">{detail}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            These ranges are starting points for experimentation. Actual visual quality and output size vary by image and browser encoder.
            Changing the quality clears all previous results while keeping the selected source files. Download the versions you want to retain, adjust the slider, and run Compress images again.
          </p>
        </ToolPanel>

        <ToolPanel>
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
          <div className="mt-mds-4 rounded-mds-md border border-mds-warning-border bg-mds-warning-subtle p-mds-4 text-mds-warning-text">
            <p className="text-mds-label font-semibold">Keep your originals and inspect the downloaded images.</p>
            <p className="mt-mds-2 text-mds-body-sm leading-7">
              Re-encoding at any quality can change pixel detail, color rendering or metadata. Check transparency on the intended background, fine text at full size, and any required color profile or print metadata. Files retained as originals keep their original bytes and metadata, which may include location information.
            </p>
          </div>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            Compression and resizing address different aspects of file preparation. This workspace keeps the original decoded pixel dimensions. If a 4000 × 3000 photo is destined for a 1000 × 750 display, consider creating a smaller copy in Image Resizer first. Then compare the compressed file against your target size and image quality needs.
          </p>
        </ToolPanel>

        <ToolPanel>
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

        <ToolPanel>
          <PanelHeader eyebrow="Worked example" title="Reading the Savings for a Mixed Batch" />
          <p className="mt-mds-4 text-mds-body-sm leading-7 text-mds-muted-foreground">
            Suppose four valid images produce the illustrative results below after a compression run. The byte counts correspond to the shown sizes using 1 KB = 1024 bytes. The examples demonstrate the calculation and file selection behavior. Actual encoder output depends on the source and quality setting.
          </p>
          <div role="region" aria-label="Illustrative batch image savings table" tabIndex={0} className="mt-mds-4 overflow-x-auto rounded-mds-md border border-mds-border">
            <table className="w-full min-w-96 whitespace-nowrap text-left text-mds-body-sm">
              <caption className="sr-only">Four hypothetical ready images with original and output sizes, percentage saved, and download names</caption>
              <thead className="border-b border-mds-border bg-mds-secondary text-mds-secondary-foreground">
                <tr>
                  <th scope="col" className="px-mds-3 py-mds-2">Source file</th>
                  <th scope="col" className="px-mds-3 py-mds-2">Original</th>
                  <th scope="col" className="px-mds-3 py-mds-2">Output</th>
                  <th scope="col" className="px-mds-3 py-mds-2">Saved</th>
                  <th scope="col" className="px-mds-3 py-mds-2">Download</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["photo.jpeg", "2000 KB", "1200 KB", "40%", "photo.jpg"],
                  ["logo.png", "400 KB", "160 KB", "60%", "logo.webp"],
                  ["banner.webp", "50 KB", "50 KB", "0%", "banner.webp"],
                  ["animation.png", "100 KB", "100 KB", "0%", "animation.png"],
                ].map(([file, original, output, saved, download]) => (
                  <tr key={file} className="border-b border-mds-border last:border-0">
                    <th scope="row" className="px-mds-3 py-mds-2 font-medium">{file}</th>
                    <td className="px-mds-3 py-mds-2 tabular-nums">{original}</td>
                    <td className="px-mds-3 py-mds-2 tabular-nums">{output}</td>
                    <td className="px-mds-3 py-mds-2 tabular-nums">{saved}</td>
                    <td className="px-mds-3 py-mds-2">{download}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-mds-border bg-mds-secondary font-semibold text-mds-secondary-foreground">
                <tr>
                  <th scope="row" className="px-mds-3 py-mds-2">Total</th>
                  <td className="px-mds-3 py-mds-2 tabular-nums">2550 KB</td>
                  <td className="px-mds-3 py-mds-2 tabular-nums">1510 KB</td>
                  <td className="px-mds-3 py-mds-2 tabular-nums">40.8%</td>
                  <td className="px-mds-3 py-mds-2">4 ready files</td>
                </tr>
              </tfoot>
            </table>
          </div>
          <div className="mt-mds-4 rounded-mds-md border border-mds-border bg-mds-background p-mds-4">
            <p className="text-mds-label font-semibold text-mds-foreground">Percentage saved</p>
            <p className="mt-mds-2 font-mds-mono text-mds-body-sm leading-7 text-mds-foreground">(Original bytes − Output bytes) ÷ Original bytes × 100</p>
            <p className="mt-mds-2 text-mds-body-sm leading-7 text-mds-muted-foreground">
              The batch saves 1040 KB out of 2550 KB, which is 40.8% after rounding to one decimal place. The workspace may display the corresponding totals as 2.5 MB and 1.5 MB. The calculation uses exact byte counts, including both unchanged files. Each image contributes according to its original size.
            </p>
          </div>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            The banner is retained because its new encoding was no smaller, while the animated PNG remains unchanged to preserve animation. If an additional image fails to process, it has no output and is excluded from the totals and the downloaded ZIP.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Features" title="Batch Image Compressor Features" />
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-mds-muted-foreground">
            <li>Add files with drag and drop or the file picker, and remove individual files from a batch.</li>
            <li>Track the number of files processed and see a message beside each file that fails.</li>
            <li>See output thumbnails and compare individual file sizes and total batch savings.</li>
            <li>Download one image or collect every ready file in a ZIP. Duplicate names get a numbered suffix in the archive.</li>
          </ul>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Output" title="How to Read Your File Size Savings" />
          <div className="mt-4 space-y-3 text-sm leading-7 text-mds-muted-foreground">
            <p>
              <strong>Original</strong> is the total size of the source files with a result.
              <strong> Output</strong> is the size of the corresponding downloads, including any
              originals the tool kept. <strong>Saved</strong> shows the percentage decrease across those files.
            </p>
            <p>
              The ZIP includes files marked ready. It may be slightly larger than the combined output
              sizes because the archive stores filenames and directory information.
            </p>
            <p>
              <strong>Ready files</strong> include both smaller encoded copies and unchanged originals. The percentage saved summarizes the total byte reduction across ready files, so averaging the individual saved percentages can give a different answer.
            </p>
            <p>
              A result marked <strong>Saved as WebP</strong> identifies a PNG conversion. A result marked as an original indicates why the source bytes were retained. A failed image displays a message and can be removed or replaced.
            </p>
          </div>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Downloads" title="Downloading Individual Images and the ZIP" />
          <ol className="mt-mds-4 list-decimal space-y-mds-3 ps-mds-5 text-mds-body-sm leading-7 text-mds-muted-foreground">
            <li>Use the individual download link for a single ready image. Compressed JPEG copies use a <code>.jpg</code> extension, and compressed PNG and WebP copies use <code>.webp</code>. Retained originals keep their filenames.</li>
            <li>Choose Download ZIP to save <code>compressed-images.zip</code> containing every ready image, including retained original files.</li>
            <li>Extract the archive to a folder and inspect the images at their intended size. Check the actual extensions and sizes before uploading them to another service.</li>
          </ol>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            If <code>photo.png</code> and <code>photo.webp</code> both produce an output named <code>photo.webp</code>, the archive keeps the first name and uses <code>photo-2.webp</code> for the next one. Repeated names are handled without discarding ready files.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Applications" title="Common Use Cases" />
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-mds-muted-foreground">
            <li><strong>Websites and portfolios.</strong> Prepare a gallery and review photos at the size they will appear on the page.</li>
            <li><strong>Online stores.</strong> Make product photos smaller while checking that labels and product details stay legible.</li>
            <li><strong>Email attachments.</strong> Add up the finished file sizes before sending a group of photos or screenshots.</li>
          </ul>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            When preparing files to meet a size limit, check each finished file or the actual ZIP against the receiving service&apos;s requirements. Reduce quality gradually, review the output, and resize a copy of an oversized source if its current dimensions exceed your needs. Keep a full-resolution original for future edits.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Recovery" title="Troubleshooting and Recompressing a Batch" />
          <dl className="mt-mds-4 space-y-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            {[
              ["An image could not be compressed", "Check that the file opens in an image viewer and contains supported JPEG, PNG, or WebP data. Remove or replace an unreadable file. The other results can still be downloaded."],
              ["The browser struggles with large files", "Try a smaller batch of images or resize a copy of an unusually large source. Wait for the current compression or ZIP operation to finish before changing the selection."],
              ["The output looks too soft or distorted", "Download any versions you wish to keep, raise the quality, and compress the selected originals again. Review the new result at the size where the image will be used."],
              ["The ZIP could not be created", "Retry Download ZIP when the workspace is ready. Individual downloads remain available if archive creation fails."],
            ].map(([label, detail]) => (
              <div key={label} className="rounded-mds-md border border-mds-border bg-mds-background p-mds-4">
                <dt className="font-semibold text-mds-foreground">{label}</dt>
                <dd className="mt-mds-2">{detail}</dd>
              </div>
            ))}
          </dl>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Local processing" title="Privacy, Offline Use, and File Sessions" />
          <p className="mt-mds-4 text-mds-body-sm leading-7 text-mds-muted-foreground">
            File reading, image processing, previews, and ZIP creation happen in the browser. Once the app has cached its resources, these operations can also run offline with files stored on your device. A fresh compression run replaces the previous results using the selected source files. Reloading or closing the page clears the editing session.
          </p>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            Download any results you want to keep before using Clear all, changing quality, or starting another run. Clear all removes the selected images and results while keeping the current quality setting. Your source files and downloaded copies remain under your device&apos;s file management.
          </p>
        </ToolPanel>

        <ToolPanel>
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

        <ToolPanel>
          <PanelHeader eyebrow="Glossary" title="Image Compression Terms" />
          <dl className="mt-4 grid gap-4 text-sm leading-7 text-mds-muted-foreground md:grid-cols-2">
            {glossary.map(([term, meaning]) => (
              <div key={term}>
                <dt className="font-semibold text-mds-foreground">{term}</dt>
                <dd>{meaning}</dd>
              </div>
            ))}
          </dl>
        </ToolPanel>

        <ToolPanel>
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

        <EducationalDisclaimerCard type="educational" headingLevel={2}>
          <p>
            This tool is intended for general image preparation. Keep source files for archival or
            print workflows, and check the quality, format, and metadata of compressed copies before
            publishing or submitting them.
          </p>
        </EducationalDisclaimerCard>
      </ToolPageTemplate>
    </>
  )
}
