import type { Metadata } from "next"
import Link from "next/link"
import { EducationalDisclaimerCard, InfoBox, PanelHeader, ToolPanel } from "@/components/tool-page"
import { SITE_NAME, SITE_URL } from "@/lib/site"
import { ImageConverterTool } from "./image-converter-tool"

const pagePath = "/image-converter"
const pageUrl = `${SITE_URL}${pagePath}`
const pageTitle = "Image Converter | Convert JPG, PNG, WebP & AVIF Online"
const pageDescription =
  "Convert images online to WebP, AVIF, PNG, or JPG in your browser. Interactive before vs. after comparison slider, transparency and background matte control, live savings badges, and batch ZIP downloads."

const faqs = [
  {
    question: "What is an Image Converter?",
    answer:
      "An Image Converter changes an image from one file format to another, such as WebP, AVIF, PNG, or JPG.",
  },
  {
    question: "How does this Image Converter work?",
    answer:
      "It loads selected image files in the browser, draws them to a canvas, exports the canvas in the selected output format, and creates download links.",
  },
  {
    question: "Which output image formats are supported?",
    answer:
      "This converter outputs WebP (both lossy and lossless), AVIF (where supported by browser canvas engines), PNG (lossless with alpha transparency), and standard JPG.",
  },
  {
    question: "Which input image formats are supported?",
    answer:
      "The file picker accepts image files, and conversion depends on your browser's ability to decode the selected image through browser image APIs.",
  },
  {
    question: "Can I preview and compare the converted image against the original?",
    answer:
      "Yes. Every converted image card includes a 'Compare' button and clickable thumbnail that opens an in-browser comparison modal. You can inspect your images using an interactive split-slider, side-by-side dual panels, or a peek/toggle button.",
  },
  {
    question: "How does the Before vs. After split-slider work?",
    answer:
      "The split-slider overlays the original image and converted image with pixel-perfect alignment over a transparency checkerboard. Drag the slider divider left or right with your mouse, finger, or range bar to instantly inspect visual fidelity, compression artifacts, and edge sharpness.",
  },
  {
    question: "Can I compare multiple converted images in the modal?",
    answer:
      "Yes. When converting multiple images, the modal header displays '‹' (Previous) and '›' (Next) navigation buttons and keyboard shortcuts (Alt + Arrow Keys) so you can flip through and compare every image in the batch without exiting the modal.",
  },
  {
    question: "Can I convert JPG to PNG?",
    answer:
      "Yes. Select JPG or JPEG images, choose PNG as the output format, and convert.",
  },
  {
    question: "Can I convert PNG to JPG?",
    answer:
      "Yes. Choose JPG as the output format. Transparent areas are drawn against your selected background color (white, black, cream, slate, or custom HEX) before JPEG export.",
  },
  {
    question: "Can I convert PNG to WebP?",
    answer:
      "Yes. Choose WebP as the output format and convert the selected PNG file.",
  },
  {
    question: "Can I convert WebP to PNG or JPG?",
    answer:
      "Yes, if your browser can decode the selected WebP file. Choose PNG or JPG as the output format.",
  },
  {
    question: "What is WebP and how does Lossless mode work?",
    answer:
      "WebP is a modern web image format that supports lossy and lossless compression, transparency, and high efficiency. In Lossy mode, you can adjust the quality slider to minimize file weight. In Lossless mode, 100% of the pixel data and transparency are preserved, typically achieving 25%–35% smaller file sizes than standard PNGs.",
  },
  {
    question: "What is AVIF and why should I use it?",
    answer:
      "AVIF (AV1 Image File Format) is a next-generation format developed by the Alliance for Open Media. It delivers dramatic bandwidth savings—up to 50% smaller than JPG and 20% smaller than WebP at equivalent visual fidelity. This tool enables native AVIF export when supported by your browser.",
  },
  {
    question: "Which format should I choose?",
    answer:
      "Use AVIF or WebP for modern websites and fast loading speeds, PNG or Lossless WebP for razor-sharp graphics, screenshots, or transparency, and JPG for broad compatibility with legacy software and photo viewers.",
  },
  {
    question: "Does image quality change?",
    answer:
      "Quality can change when exporting to JPG, AVIF, or lossy WebP, and when using the max-width resizing option. PNG and Lossless WebP outputs retain complete pixel accuracy.",
  },
  {
    question: "Can I preserve transparency or customize the background color?",
    answer:
      "Yes. PNG, WebP, and AVIF outputs support native transparency by default. You can also uncheck 'Preserve Alpha' to flatten transparent areas onto a custom solid background color. Because JPEG does not support transparency, transparent areas are automatically composited onto your chosen background color (with quick presets for white, black, cream, slate, and a custom color picker).",
  },
  {
    question: "Why does JPEG require a background color?",
    answer:
      "The JPEG image specification does not support an alpha (transparency) channel. Every pixel must contain an RGB color. When converting an image with transparent areas to JPEG, those pixels are blended onto your chosen solid background color.",
  },
  {
    question: "Can I flatten transparent PNGs or WebPs onto a solid background?",
    answer:
      "Yes. When exporting to PNG, WebP, or AVIF, simply uncheck 'Preserve Alpha' in the Transparency & Matte panel. You can then pick any solid color or HEX value to flatten the image against, making it easy to create consistent thumbnail backgrounds or branding assets without switching to JPEG.",
  },
  {
    question: "Can I convert multiple images?",
    answer:
      "Yes. You can select multiple images, convert them as a batch, then download each image or package everything into a single ZIP archive.",
  },
  {
    question: "Can I download all converted images in a single ZIP file?",
    answer:
      "Yes. When converting multiple images, click 'Download All (ZIP)' to package all converted files into one compressed .zip archive with custom filename support. This avoids repetitive browser download permission prompts.",
  },
  {
    question: "Can I convert large batches without crashing the browser?",
    answer:
      "Yes. The converter processes images sequentially in a non-blocking queue rather than all at once. Memory is actively reclaimed per image (closing bitmap objects and wiping canvas buffers) to prevent Out-Of-Memory (OOM) browser crashes when processing large photos.",
  },
  {
    question: "Can I cancel a batch conversion while it is running?",
    answer:
      "Yes. A live progress bar and Cancel button let you stop the conversion queue at any point. Any images already converted up to that moment remain available for preview and download.",
  },
  {
    question: "How are file size savings and badges calculated?",
    answer:
      "The converter compares each converted file's final byte size against its original source file. Cards display an emerald savings badge (e.g. ↓ 68% (-1.2 MB)) when file size decreases, or an amber badge if format expansion occurs (e.g. converting a compressed JPEG into an uncompressed PNG).",
  },
  {
    question: "Why does converting a JPG to PNG sometimes increase the file size?",
    answer:
      "JPEG uses lossy discrete cosine transform compression that discards imperceptible visual information to achieve compact file sizes. PNG is a lossless format that preserves every single pixel's exact color and alpha channel. Converting a JPG into PNG decodes the photo into raw pixels and re-saves it losslessly, which typically requires more storage bytes.",
  },
  {
    question: "What does the Net Compression Summary bar show?",
    answer:
      "When you convert images, the summary bar displays the aggregate total of all original input files, the total size of all converted outputs, and the net overall space saved (or increased) across the entire batch.",
  },
  {
    question: "Is the converter free?",
    answer: "Yes. This is a free browser-based image converter.",
  },
  {
    question: "Does it work on mobile devices?",
    answer:
      "Yes. It uses standard browser file input, previews, buttons, and download behavior that work in modern browsers.",
  },
  {
    question: "Is my data uploaded to a server?",
    answer:
      "The conversion runs locally in your browser. The selected images are not intentionally uploaded by this tool.",
  },
  {
    question: "Does it preserve metadata?",
    answer:
      "No metadata-preservation feature is implemented. Canvas export commonly creates a new image file from pixel data.",
  },
  {
    question: "Which image format is best for websites?",
    answer:
      "WebP is often useful for web delivery where supported; JPG is widely compatible for photos, and PNG is useful for sharp graphics or transparency.",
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
    about: ["Image Converter", "JPG Converter", "PNG Converter", "WebP Converter"],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Image Converter",
    applicationCategory: "MultimediaApplication",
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
    name: "Image Converter",
    applicationCategory: "MultimediaApplication",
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
        name: "Image Converter",
        item: pageUrl,
      },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to convert images online",
    description: "Convert browser-readable images to WebP, AVIF, PNG, or JPG.",
    step: [
      {
        "@type": "HowToStep",
        name: "Choose images",
        text: "Select one or more image files from your device.",
      },
      {
        "@type": "HowToStep",
        name: "Select output format",
        text: "Choose WebP, AVIF, PNG, or JPG.",
      },
      {
        "@type": "HowToStep",
        name: "Adjust settings and transparency",
        text: "Set quality for JPG/WebP, configure transparency preservation or choose a custom matte background color, and optionally enter a maximum width.",
      },
      {
        "@type": "HowToStep",
        name: "Convert with live progress",
        text: "Click Convert Images to process files sequentially with a live progress bar, crash prevention, and cancel option.",
      },
      {
        "@type": "HowToStep",
        name: "Review file size savings",
        text: "Inspect original vs. converted file sizes, percentage reduction badges, and aggregate net compression stats.",
      },
      {
        "@type": "HowToStep",
        name: "Compare Before vs. After",
        text: "Click Compare on any image card to open the interactive split-slider modal, inspect pixel quality, or view side-by-side differences.",
      },
      {
        "@type": "HowToStep",
        name: "Download or export ZIP",
        text: "Download individual converted images or click Download All (ZIP) to save all files at once in a single compressed archive.",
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

export default function ImageConverterPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <main className="bg-[var(--page-cream)] text-[var(--ink-900)]">
        <section className="mx-auto grid max-w-6xl gap-6 px-5 py-8 sm:px-8 lg:grid-cols-[0.88fr_1.12fr] lg:py-12">
          <ImageConverterTool />
        </section>

        <section className="mx-auto max-w-6xl space-y-6 px-5 pb-12 sm:px-8 lg:pb-16">
          <ToolPanel>
            <PanelHeader eyebrow="Guide" title="What Is an Image Converter?" />
            <div className="mt-6 space-y-4 text-sm leading-7 text-[var(--ink-700)]">
              <p>
                An Image Converter changes image files into another supported format. Different
                formats exist because photos, screenshots, graphics, web assets, and print files
                have different needs for compression, transparency, compatibility, and file size.
              </p>
              <p>
                This online image converter is useful for web development, graphic design,
                photography, printing, social media, e-commerce, mobile apps, email attachments,
                and digital publishing. It converts selected files locally in your browser to PNG,
                JPG, or WebP.
              </p>
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Method" title="How the Image Converter Works" />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                ["Upload images", "Choose one or more browser-readable image files."],
                ["Select output format", "Convert to WebP, AVIF, PNG, or JPG."],
                ["Adjust quality", "Use the quality slider for JPG, AVIF, and WebP, or toggle WebP Lossless mode."],
                ["Transparency & matte", "Preserve alpha channels or flatten transparent areas onto a custom background color."],
                ["Resize by max width", "Optionally limit width while preserving the original aspect ratio."],
                ["Sequential queue", "Images are processed one by one to ensure responsive UI and prevent browser OOM crashes."],
                ["Memory safety", "Bitmaps and canvases are explicitly closed and zeroed immediately after processing."],
                ["Live progress", "An animated progress bar shows the active file, current index, and percentage."],
                ["Size comparison", "Inspect original vs. converted file sizes with color-coded savings badges."],
                ["Before vs. after modal", "Open an interactive split-slider or side-by-side comparison modal to verify visual fidelity."],
                ["Net compression stats", "View aggregate original total, converted total, and net space saved across the entire batch."],
                ["Batch ZIP archive", "Package all converted images into a compressed .zip archive in one click."],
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
                Output formats are WebP (lossy and lossless), AVIF (where supported by browser engines),
                PNG (lossless with full alpha transparency), and standard JPG. Input accepts any browser-readable
                image file through <code className="mx-1 rounded bg-[var(--page-cream)] px-1">createImageBitmap</code>,
                including JPG, JPEG, PNG, WebP, GIF, and BMP.
              </p>
              <InfoBox>
                Next-gen AVIF encoding is automatically detected using native canvas capabilities. In modern browsers, AVIF yields substantial compression savings over traditional formats.
              </InfoBox>
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Conversions" title="Supported Conversions" />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                ["Any image to AVIF", "Achieve next-generation web compression with up to 50% smaller file sizes than JPG."],
                ["Any image to WebP", "Create fast-loading web images with your choice of lossy compression or lossless fidelity."],
                ["JPG to PNG", "Useful when you need PNG output for editing workflows that require lossless copies."],
                ["PNG to JPG", "Broad photo compatibility across older devices; transparent areas use your chosen matte color."],
                ["PNG to Lossless WebP", "Keep 100% pixel fidelity and transparency while shrinking file sizes by 25%–35%."],
                ["WebP to PNG or JPG", "Convert modern WebP assets into universal PNG or JPG formats."],
              ].map(([label, text]) => (
                <InfoBox key={label}>
                  <strong className="block text-[var(--ink-900)]">{label}</strong>
                  <span>{text}</span>
                </InfoBox>
              ))}
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Accuracy" title="Image Conversion Accuracy" />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                ["Canvas conversion", "The browser draws the source bitmap to a canvas and exports a new image file."],
                ["Visual appearance", "The converter preserves appearance as closely as the destination format and browser encoder allow."],
                ["Transparency & Matte", "PNG, WebP, and AVIF preserve transparency or can be flattened onto a custom color. JPEG outputs are automatically rendered against your chosen matte color."],
                ["Quality setting", "The quality value applies to lossy-capable exports such as JPG, AVIF, and lossy WebP."],
                ["Lossless fidelity", "PNG and Lossless WebP preserve 100% pixel detail with zero compression loss."],
                ["Metadata", "No metadata-retention option is implemented; output is generated from rendered pixel data."],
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
                ["Photos to AVIF", "Slash image file size by up to 50% for fast website loading speeds."],
                ["PNG to Lossless WebP", "Preserve transparent UI assets with zero quality loss at smaller sizes."],
                ["JPG photo to PNG", "Create a PNG copy for editing workflows that prefer PNG."],
                ["WebP to JPG", "Create a broadly compatible image when WebP is not accepted."],
                ["PNG to JPG", "Convert screenshots or graphics for systems that require JPEG."],
                ["Batch to WebP / AVIF", "Convert several browser-readable images into modern web assets."],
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
                ["Before vs. After modal", "Interactive comparison dialog with split-slider, side-by-side, and peek modes, batch navigation, and direct downloads."],
                ["Transparency & Matte control", "Preserve native alpha or flatten transparent images onto custom background colors."],
                ["JPEG background fill", "Custom color picker and presets (white, black, cream, slate) to fill transparent areas when saving to JPEG."],
                ["Checkerboard preview", "Live transparency checkerboard pattern on image preview cards to clearly distinguish transparent from solid areas."],
                ["File size comparison", "Instant before-and-after byte size display on every converted image card."],
                ["Savings badges", "Color-coded reduction badges showing percentage and exact byte savings (or expansion)."],
                ["Net compression stats", "Aggregate summary bar showing original total, converted total, and net space saved across all images."],
                ["Next-Gen AVIF output", "Export to AVIF for ultra-compact file sizes on supported browsers."],
                ["WebP Lossless mode", "Switch between Lossy compression and Lossless mode for exact pixel fidelity."],
                ["Sequential queue", "Converts images one by one with micro-task yields to keep the browser responsive."],
                ["Live progress bar", "Real-time percentage, file count, and active filename indicators."],
                ["Cancellation support", "Cancel an in-progress batch conversion anytime with one click."],
                ["Memory safety", "Bitmaps and canvases are actively reclaimed to prevent browser crashes."],
                ["Batch conversion", "Select and convert multiple images at once."],
                ["Output format selector", "Choose WebP, AVIF, PNG, or JPG."],
                ["Quality control", "Set quality from 45% to 100% for JPG, AVIF, and lossy WebP."],
                ["Max-width resizing", "Resize only when an image is wider than the entered max width."],
                ["Input and output previews", "See selected files and converted files as image cards."],
                ["Batch ZIP archive", "Package all converted images into a compressed .zip archive in one click."],
                ["Custom ZIP naming", "Specify a custom filename for your downloaded ZIP archive."],
                ["Individual downloads", "Download specific converted images one by one with a dedicated button."],
              ].map(([label, text]) => (
                <InfoBox key={label}>
                  <strong className="block text-[var(--ink-900)]">{label}</strong>
                  <span>{text}</span>
                </InfoBox>
              ))}
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Use" title="How to Use the Image Converter" />
            <ol className="mt-6 list-decimal space-y-3 pl-5 text-sm leading-7 text-[var(--ink-700)]">
              <li>Choose one or more image files.</li>
              <li>Select WebP, AVIF, PNG, or JPG as the output format (and toggle WebP Lossless if needed).</li>
              <li>Adjust quality for JPG, AVIF, or WebP if needed.</li>
              <li>Configure transparency preservation or choose a solid matte background color.</li>
              <li>Enter a max width if you want to resize wider images.</li>
              <li>Click Convert Images and watch the live progress bar (you can cancel anytime).</li>
              <li>Inspect individual size reductions and aggregate net compression statistics.</li>
              <li>Click Compare on any image card to open the interactive before/after split-slider modal.</li>
              <li>Download files individually or click Download All (ZIP) to save everything at once.</li>
            </ol>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Output" title="Understanding the Output" />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                ["Converted image", "The output card shows the converted file preview over a transparency checkerboard."],
                ["Compare button", "Click Compare or the thumbnail to open the before vs. after comparison modal with split-slider, side-by-side, and peek modes."],
                ["Output format", "The file extension matches WebP, AVIF, PNG, or JPG."],
                ["Before & after size", "Each card shows the original size strikethrough next to the new converted size."],
                ["Savings badge", "Color-coded pill indicates percentage reduction (e.g., ↓ 68%) or expansion."],
                ["Net compression stats", "Summary bar calculates total original bytes, converted bytes, and overall savings."],
                ["Resolution", "Resolution remains original unless max width resizes the image."],
                ["Download option", "Each converted image has an individual Download button."],
                ["ZIP package", "Download All (ZIP) packages all files into one .zip archive."],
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
                ["Website optimization", "Convert images to WebP for supported web workflows."],
                ["Photography", "Create JPG copies for sharing or compatibility."],
                ["Graphic design", "Use PNG when sharp edges or transparency matter."],
                ["Digital publishing", "Prepare consistent image formats for articles and documents."],
                ["Social media and email", "Convert files into accepted formats before uploading or attaching."],
                ["E-commerce and mobile apps", "Create product and app images in practical delivery formats."],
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
                  <li>Converts images locally in the browser with memory-safe buffer management.</li>
                  <li>Supports WebP (lossy/lossless), AVIF, PNG, and JPG output formats.</li>
                  <li>Full transparency preservation and customizable background fill colors for JPEG/alpha flattening.</li>
                  <li>Real-time file size comparison badges and net space savings statistics.</li>
                  <li>Sequential queue processing with cancellation and batch ZIP archiving.</li>
                </ul>
              </div>
              <div>
                <h2 className="text-lg font-semibold">Limitations</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
                  <li>AVIF output availability depends on native browser canvas encoder support.</li>
                  <li>JPEG output does not support native transparency; transparent areas are composited onto your chosen solid background color.</li>
                  <li>Lossy output may reduce visual quality at lower compression levels.</li>
                  <li>Animation, EXIF camera metadata, and vector data are not retained.</li>
                </ul>
              </div>
              <div>
                <h2 className="text-lg font-semibold">Tips for Best Results</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
                  <li>Use JPG for photos and broad compatibility.</li>
                  <li>Use PNG for graphics that need transparency or sharp detail.</li>
                  <li>Use WebP for web optimization where your target browsers support it.</li>
                  <li>Preview converted images before publishing or sending them.</li>
                </ul>
              </div>
              <div>
                <h2 className="text-lg font-semibold">Common Mistakes</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
                  <li>Choosing JPG when transparency is required.</li>
                  <li>Using too much compression for text-heavy images.</li>
                  <li>Uploading a format the browser cannot decode.</li>
                  <li>Expecting raster images to become editable vector graphics.</li>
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
                ["Image Resizer", "/image-resizer"],
                ["Batch Image Compressor", "/batch-image-compressor"],
                ["Image to PDF Converter", "/image-to-pdf"],
                ["PDF to Images", "/pdf-to-images"],
                ["Image to Favicon", "/image-to-favicon"],
                ["Image to ASCII Art", "/image-to-ascii-art"],
                ["PDF Compress", "/pdf-compress"],
                ["Base64 Encoder / Decoder", "/base64-encoder-decoder"],
                ["QR Code Generator", "/qr-code-generator"],
                ["Color Converter", "/color-converter"],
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
            <PanelHeader eyebrow="Glossary" title="Image Format Terms" />
            <dl className="mt-6 grid gap-4 text-sm leading-7 text-[var(--ink-700)] md:grid-cols-2">
              {[
                ["Raster Image", "An image made from pixels, such as a photo or screenshot."],
                ["JPEG", "A widely supported lossy image format often used for photographs."],
                ["PNG", "A lossless raster format that can support transparency."],
                ["WebP", "A modern web image format supporting lossy and lossless compression."],
                ["AVIF", "A modern, highly efficient compressed image format based on AV1 with transparency and wide color gamut support."],
                ["GIF", "A palette-based image format often associated with simple animation."],
                ["TIFF", "A flexible image format often used in scanning, publishing, and archives."],
                ["BMP", "A bitmap image format commonly associated with Windows."],
                ["Transparency", "Pixels that are fully or partly see-through."],
                ["Compression", "Encoding image data to reduce file size."],
                ["Lossy Compression", "Compression that can discard visual information to reduce file size."],
                ["Lossless Compression", "Compression that preserves the original decoded data."],
                ["Resolution", "The pixel width and height of an image."],
                ["Metadata", "Information stored with a file, such as camera or color details."],
                ["Color Depth", "How much color information is stored per pixel or channel."],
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
                  href="https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types"
                  rel="noreferrer"
                >
                  MDN Web Docs. Image file type and format guide.
                </a>
              </li>
              <li>
                <a
                  className="font-semibold text-[var(--ink-900)] underline-offset-4 hover:underline"
                  href="https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob"
                  rel="noreferrer"
                >
                  MDN Web Docs. HTMLCanvasElement: toBlob() method.
                </a>
              </li>
              <li>
                <a
                  className="font-semibold text-[var(--ink-900)] underline-offset-4 hover:underline"
                  href="https://www.w3.org/TR/png-3/"
                  rel="noreferrer"
                >
                  W3C. Portable Network Graphics (PNG) Specification.
                </a>
              </li>
              <li>
                <a
                  className="font-semibold text-[var(--ink-900)] underline-offset-4 hover:underline"
                  href="https://www.w3.org/TR/FileAPI/"
                  rel="noreferrer"
                >
                  W3C. File API.
                </a>
              </li>
            </ul>
          </ToolPanel>

                  <EducationalDisclaimerCard type="educational">
          <p>
            This Image Converter converts supported browser-readable images using the implemented
            canvas-based conversion process. Results are intended for educational, informational,
            and general productivity use. Some output formats may introduce compression,
            transparency, metadata, or compatibility limitations. Verify converted images before
            using them in production, printing, publishing, e-commerce, or archival workflows.
          </p>
        </EducationalDisclaimerCard>
        </section>
      </main>
    </>
  )
}
