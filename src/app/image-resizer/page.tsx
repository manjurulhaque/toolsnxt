import type { Metadata } from "next"
import Link from "next/link"
import { EducationalDisclaimerCard, InfoBox, PanelHeader, ToolPanel } from "@/components/tool-page"
import { SITE_NAME, SITE_URL } from "@/lib/site"
import { ImageResizerTool } from "./image-resizer-tool"

const pagePath = "/image-resizer"
const pageUrl = `${SITE_URL}${pagePath}`
const pageTitle = "Image Resizer | Resize JPG, PNG, WebP & AVIF with Smooth vs Nearest Neighbor Scaling"
const pageDescription =
  "Resize images online for free in your browser. Batch resize images to exact dimensions (px) or percentage scaling with Bicubic smooth, Lanczos stepped, or Nearest Neighbor scaling algorithms, Before vs. After split comparison, and ZIP download."

const faqs = [
  {
    question: "What is an Image Resizer?",
    answer:
      "An Image Resizer changes an image's pixel dimensions, such as resizing a photo from 4000 x 3000 pixels to 1200 x 900 pixels.",
  },
  {
    question: "How does this Image Resizer work?",
    answer:
      "It loads selected images in the browser, draws them to a canvas at the selected size and mode, exports the canvas, and creates download links.",
  },
  {
    question: "Can I resize images without losing quality?",
    answer:
      "Reducing dimensions can preserve a good visual result, but resizing changes pixel data. Enlarging an image cannot recreate detail that was not in the original.",
  },
  {
    question: "What output image formats are supported?",
    answer:
      "The implemented output formats are WebP (lossy and lossless), AVIF (next-gen ultra compression), PNG (lossless), and JPG.",
  },
  {
    question: "What is WebP Lossless mode and when should I use it?",
    answer:
      "WebP Lossless mode preserves 100% pixel fidelity with alpha transparency while generating files that are typically 26% smaller than standard PNGs. It is ideal for graphics, screenshots, logos, and illustrations where crisp pixel edges are required.",
  },
  {
    question: "What are the benefits of the next-gen AVIF format?",
    answer:
      "AVIF (AV1 Image File Format) is a modern open image format that delivers up to 50% smaller file sizes than standard JPEG at equivalent visual quality. It supports full alpha transparency and HDR color depth.",
  },
  {
    question: "What input image formats are supported?",
    answer:
      "The file picker accepts image files, and resizing depends on your browser's ability to decode the selected image.",
  },
  {
    question: "Can I resize JPG images?",
    answer:
      "Yes. Choose JPG or JPEG files, set the dimensions and mode, then resize.",
  },
  {
    question: "Can I resize PNG images?",
    answer:
      "Yes. PNG images can be resized and exported as PNG, JPG, or WebP.",
  },
  {
    question: "What is aspect ratio?",
    answer:
      "Aspect ratio is the proportional relationship between width and height, such as 1:1 for a square or 16:9 for widescreen.",
  },
  {
    question: "Should I maintain aspect ratio?",
    answer:
      "Maintain aspect ratio when you want to avoid distortion while editing dimensions. Stretch mode still draws to the exact target size.",
  },
  {
    question: "Does resizing reduce file size?",
    answer:
      "It often can, especially when reducing pixel dimensions or using JPG/WebP quality settings, but final size depends on the image and output format.",
  },
  {
    question: "Can I resize multiple images?",
    answer:
      "Yes. Select multiple images, apply the same resize settings, then download individual outputs or use Download All.",
  },
  {
    question: "Is the Image Resizer free?",
    answer: "Yes. This is a free browser-based image resizer.",
  },
  {
    question: "Does it work on mobile devices?",
    answer:
      "Yes. It uses standard browser file inputs, form controls, previews, and download actions for modern browsers.",
  },
  {
    question: "Is my data uploaded to a server?",
    answer:
      "The resizing runs locally in your browser. Selected images are not intentionally uploaded by this tool.",
  },
  {
    question: "What dimensions should I use for social media?",
    answer:
      "Use the dimensions required by the platform or campaign. This page includes a 1200 x 630 Social preset and a 1080 x 1080 Square preset.",
  },
  {
    question: "Can I enlarge images?",
    answer:
      "Yes, by entering dimensions larger than the source, but upscaled images may look soft or blurry.",
  },
  {
    question: "Why does my enlarged image look blurry?",
    answer:
      "Upscaling spreads existing pixels over a larger area. Smoothing can reduce jagged edges, but it cannot add real source detail.",
  },
  {
    question: "How does the sequential processing queue prevent browser crashes?",
    answer:
      "Unlike traditional tools that process all images simultaneously with Promise.all and overwhelm device RAM/GPU, our sequential queue processes one image at a time, yields to the browser main thread via micro-tasks, and frees memory immediately after each image.",
  },
  {
    question: "Can I stop or cancel resizing while it is running?",
    answer:
      "Yes. Click the Cancel Resizing button at any point during a batch. The process stops immediately without freezing your browser, and all images resized up to that moment remain available for preview and download.",
  },
  {
    question: "How does memory safety prevent browser tabs from running out of memory?",
    answer:
      "Every canvas buffer and ImageBitmap is explicitly closed and zeroed in a try...finally block, and object URLs are actively tracked and revoked on removal or component unmount to eliminate memory leaks.",
  },
  {
    question: "What is the difference between Exact Pixels (px) and Percentage Scaling (%)?",
    answer:
      "Exact Pixels (px) sets a fixed target width and height with contain, cover, or stretch fitting. Percentage Scaling (%) proportionally scales each image relative to its own native resolution (e.g., 50% half-size, 200% double-size), preserving each image's original aspect ratio without cropping.",
  },
  {
    question: "When should I use Percentage Scaling instead of exact pixels?",
    answer:
      "Percentage scaling is ideal when resizing a batch of mixed photos with different aspect ratios or orientations (landscape and portrait). It resizes all images uniformly without letterboxing or cropping any image edges.",
  },
  {
    question: "What smart aspect ratios are available?",
    answer:
      "The resizer includes instant presets for 1:1 (Square), 16:9 (Widescreen), 9:16 (Vertical Reels/TikTok/Shorts/Stories), 4:5 (Instagram portrait), 4:3 (Classic photo), 3:2 (35mm DSLR), and 2:1 (Panoramic headers). Selecting a ratio automatically locks the aspect ratio and recalculates dimensions.",
  },
  {
    question: "What platform templates are supported?",
    answer:
      "We provide categorized templates for Social Media (Instagram, Facebook), Video & Streaming (YouTube, TikTok, Twitch), Web & Business (X/Twitter, LinkedIn, Favicon), HD & Displays (1080p, 1440p, 4K, Mobile Wallpaper), and E-Commerce (Amazon, Shopify, Etsy, eBay).",
  },
  {
    question: "Can I download all resized images at once as a ZIP archive?",
    answer:
      "Yes. Click 'Download All (ZIP)' to package every resized image into a single compressed .zip file in your browser. You can customize the archive filename before downloading.",
  },
  {
    question: "Why is downloading as a ZIP archive recommended for batch resizing?",
    answer:
      "Downloading multiple files individually often triggers browser security prompts asking for permission to download multiple files, or can cause missed files. A single ZIP archive downloads cleanly in one click and preserves organized filenames without collisions.",
  },
  {
    question: "How are the dimension and file size comparisons calculated?",
    answer:
      "The tool compares the original uncompressed pixel dimensions and original file size against the resized canvas dimensions and exported file size. It displays live percentage badges (e.g. ↓ -75% px, ↓ -82% size) on each card and summarizes overall net bandwidth and storage savings in a top-level stats dashboard.",
  },
  {
    question: "Can resizing an image increase its file size?",
    answer:
      "Yes, upscaling pixel dimensions or converting a highly compressed JPEG into a lossless PNG can occasionally increase file size. The resizer alerts you with clear visual delta badges (↑ +% in amber) so you always know the exact impact on file size.",
  },
  {
    question: "How does the Before vs. After comparison preview work?",
    answer:
      "Click 'Compare' or click any resized image card to open a full-screen comparison modal. You can inspect your changes using an interactive Split Slider (drag to reveal before vs after), Side-by-Side dual view, or Toggle/Peek mode, with full transparency checkerboard support and keyboard navigation (Alt+Arrows and Escape).",
  },
  {
    question: "Can I inspect image sharpness and quality after resizing?",
    answer:
      "Yes. The Before vs. After modal renders images with high-resolution canvas interpolation and aspect-ratio preservation, allowing you to visually verify downscaling sharpness or upscaling fidelity before downloading.",
  },
  {
    question: "What is the difference between Smooth (Bicubic) and Nearest Neighbor scaling algorithms?",
    answer:
      "Smooth (Bicubic) interpolation calculates color values using a 4×4 pixel neighborhood to create smooth gradients, soft curves, and natural transitions—making it ideal for photos, portraits, and scenery. Nearest Neighbor picks the exact value of the closest single pixel with zero blending, maintaining sharp, pixel-perfect square edges without any anti-aliasing blur.",
  },
  {
    question: "When should I use Nearest Neighbor scaling instead of smooth interpolation?",
    answer:
      "Use Nearest Neighbor whenever you are resizing pixel art, 8-bit/16-bit retro game sprites, UI screenshots, code snippets, typography, barcodes, QR codes, or favicons. Standard smooth interpolation causes unwanted blurry halos around crisp pixel edges, whereas Nearest Neighbor keeps the exact hard pixel edges intact.",
  },
  {
    question: "What is Lanczos multi-pass stepped downscaling and how does it prevent moiré?",
    answer:
      "When scaling large high-resolution photos (such as 24MP or 48MP camera images) down to small web dimensions, a single-pass downscale can skip pixels and cause moiré interference patterns or jagged texture shimmer. Lanczos stepped downscaling progressively halves the image dimensions in successive 50% steps, yielding ultra-sharp, anti-aliased results with maximum texture preservation.",
  },
  {
    question: "Which resampling algorithm should I choose for general photos?",
    answer:
      "For everyday photos, portraits, and social media banners, Bicubic (High Quality) is the recommended default. For downscaling high-resolution camera photos by more than 50%, Lanczos Stepped produces the crispest details.",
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
    about: ["Image Resizer", "Resize Image", "Resize JPG", "Resize PNG", "Resize WebP", "Resize AVIF"],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Image Resizer",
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
    name: "Image Resizer",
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
        name: "Image Resizer",
        item: pageUrl,
      },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to resize images online",
    description: "Resize browser-readable images to selected pixel dimensions.",
    step: [
      {
        "@type": "HowToStep",
        name: "Choose images",
        text: "Select one or more image files from your device.",
      },
      {
        "@type": "HowToStep",
        name: "Choose resize mode & dimensions",
        text: "Select Exact Pixels (px) for fixed dimensions and presets, or Percentage Scaling (%) to scale images proportionally relative to original sizes.",
      },
      {
        "@type": "HowToStep",
        name: "Choose resize settings",
        text: "Select output format (WebP, AVIF, PNG, or JPG), toggle WebP Lossless or lossy mode, and adjust quality and background fill where available.",
      },
      {
        "@type": "HowToStep",
        name: "Resize",
        text: "Click Resize Images to run the sequential processing queue with a live animated progress bar and instant cancellation support.",
      },
      {
        "@type": "HowToStep",
        name: "Download",
        text: "Download individual resized images or package the entire batch into a compressed ZIP archive in one click with custom file naming.",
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

export default function ImageResizerPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <main className="bg-[var(--page-cream)] text-[var(--ink-900)]">
        <section id="image-editor-workspace" data-mds-theme="light" className="mx-auto max-w-6xl bg-transparent px-5 py-8 sm:px-8 lg:py-12">
          <ImageResizerTool />
        </section>

        <section className="mx-auto max-w-6xl space-y-6 px-5 pb-12 sm:px-8 lg:pb-16">
          <ToolPanel>
            <PanelHeader eyebrow="Guide" title="What Is an Image Resizer?" />
            <div className="mt-6 space-y-4 text-sm leading-7 text-[var(--ink-700)]">
              <p>
                An Image Resizer changes the pixel width and height of a raster image. Resizing is
                useful when photos, screenshots, product images, banners, or app assets need to fit
                a target platform, upload limit, layout, or sharing workflow.
              </p>
              <p>
                Image dimensions describe pixel width and height, while file size describes how
                many bytes the saved file uses. This online image resizer helps with social media,
                websites, email attachments, printing, photography, graphic design, e-commerce,
                mobile apps, and digital publishing.
              </p>
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Method" title="How the Image Resizer Works" />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                ["Upload images", "Choose one or more browser-readable image files."],
                ["Set dimensions", "Enter width and height in pixels or select a preset."],
                ["Aspect-ratio editing", "When locked, changing width or height updates the other field proportionally."],
                ["Resize mode", "Choose contain, cover, or stretch for how the image is drawn into the target canvas."],
                ["Output format", "Export resized images as PNG, JPG, or WebP."],
                ["Preview and download", "Review selected and resized image cards, then download individual files or all outputs."],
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
                Output formats are WebP (lossy &amp; lossless), AVIF (next-gen ultra compression), PNG (lossless),
                and JPG. Input accepts files whose MIME type starts with
                <code className="mx-1 rounded bg-[var(--page-cream)] px-1">image/</code>
                and depends on browser decoding through
                <code className="mx-1 rounded bg-[var(--page-cream)] px-1">createImageBitmap</code>.
                The upload copy mentions JPG, PNG, WebP, GIF, BMP, and other browser-readable
                images.
              </p>
              <InfoBox>
                This page does not output GIF, BMP, TIFF, ICO, HEIC, or SVG, and it does not
                perform vector conversion or OCR.
              </InfoBox>
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Options" title="Resize Options" />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                ["Width and height", "Target pixel dimensions are required before resizing."],
                ["Presets", "Avatar 512 x 512, Social 1200 x 630, HD 1280 x 720, and Square 1080 x 1080."],
                ["Lock aspect ratio", "Keeps the width and height fields proportional while editing values."],
                ["Fit inside canvas", "Contain mode fits the full image inside the target canvas and may leave background space."],
                ["Fill and crop", "Cover mode fills the target canvas and crops overflow."],
                ["Stretch to exact size", "Stretch mode draws the image to the exact target dimensions."],
                ["Background color", "Shown for contain mode or JPG output, where a background fill is used."],
                ["Quality", "Applies to JPG and WebP exports; PNG ignores the quality slider."],
              ].map(([label, text]) => (
                <InfoBox key={label}>
                  <strong className="block text-[var(--ink-900)]">{label}</strong>
                  <span>{text}</span>
                </InfoBox>
              ))}
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Accuracy" title="Image Resizing Accuracy" />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                ["Target dimensions", "Every resized output uses the selected target width and height."],
                ["Resampling", "The canvas context uses image smoothing enabled with high smoothing quality."],
                ["Aspect ratio", "Locking aspect ratio affects dimension field editing; the selected resize mode controls final drawing."],
                ["Contain mode", "Uses the smaller scale so the full source image fits inside the target canvas."],
                ["Cover mode", "Uses the larger scale so the target canvas is filled, cropping edges if needed."],
                ["Stretch mode", "Draws the source image directly into the target width and height."],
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
                ["Product photo", "Resize a product image to 1200 x 1200 pixels by entering custom dimensions."],
                ["Profile picture", "Use the Avatar preset for a 512 x 512 image."],
                ["Email attachment", "Reduce large photos to smaller pixel dimensions before sending."],
                ["Website banner", "Use the HD preset or custom dimensions for a page header image."],
                ["Online submission", "Resize scanned document photos before uploading them to a form."],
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
                ["Dual resize modes", "Switch between exact pixel dimensions (px) and proportional percentage scaling (%)."],
                ["Resampling & scaling algorithms", "Select Bicubic Smooth (photos), Lanczos Stepped (anti-aliased downscale), Bilinear (medium), or Nearest Neighbor (crisp pixel art & UI)."],
                ["Smart aspect ratio presets", "One-click ratio lock for 1:1, 16:9, 9:16, 4:5, 4:3, 3:2, and 2:1."],
                ["Categorized platform templates", "24+ official dimensions for Instagram, YouTube, TikTok, Facebook, X, LinkedIn, Amazon, and 4K displays."],
                ["Next-gen AVIF & WebP Lossless", "Export ultra-compressed AVIF images or switch WebP to lossless mode for 100% pixel fidelity with alpha transparency."],
                ["Before vs. After comparison modal", "Interactive full-screen inspector with draggable split slider, side-by-side view, and instant hold-to-peek toggle."],
                ["Dimension & size comparison badges", "Per-card visual deltas for pixel count and file size with strike-through original sizes and color-coded savings badges."],
                ["Net compression & storage stats", "Dashboard summary of total input vs output size, net space saved, and overall pixel density change."],
                ["Batch ZIP archive packaging", "Bundle all resized images into a single compressed .zip file with custom naming and collision prevention."],
                ["Percentage scaling presets", "Quickly resize to 25% (quarter), 50% (half), 75%, 125%, 150%, or 200% (2x)."],
                ["Sequential queue & crash prevention", "Processes files one-by-one with main-thread yielding to prevent tab crashes."],
                ["Live progress & cancellation", "Displays real-time percentage, current file count, and an instant Cancel button."],
                ["GPU & memory safety", "Bitmaps and canvas buffers are immediately disposed in try...finally blocks to eliminate memory leaks."],
                ["Fit & crop modes", "Choose contain (letterbox), cover (crop), or stretch in exact dimensions mode."],
                ["Multiple output formats", "Export PNG, JPG, or WebP with custom compression quality."],
                ["Previews & dimension badges", "View original-to-resized pixel dimensions, percentage badges, and download buttons."],
              ].map(([label, text]) => (
                <InfoBox key={label}>
                  <strong className="block text-[var(--ink-900)]">{label}</strong>
                  <span>{text}</span>
                </InfoBox>
              ))}
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Use" title="How to Use the Image Resizer" />
            <ol className="mt-6 list-decimal space-y-3 pl-5 text-sm leading-7 text-[var(--ink-700)]">
              <li>Choose one or more image files.</li>
              <li>Select your resize mode: Exact Pixels (px) or Percentage Scaling (%).</li>
              <li>In Exact Pixels mode, choose a Smart Aspect Ratio (e.g. 16:9) or pick a Categorized Platform Template (e.g. YouTube Thumbnail, Instagram Reel).</li>
              <li>In Percentage mode, choose a preset (e.g. 50% half-size) or adjust the scale factor slider.</li>
              <li>Select your Resampling Algorithm: Bicubic Smooth (photos), Lanczos Stepped (sharp downscaling), Bilinear, or Nearest Neighbor (crisp pixel art and UI).</li>
              <li>Choose your output format: WebP (with Lossy/Lossless toggle), AVIF (next-gen ultra compression), PNG, or JPG.</li>
              <li>Click Resize Images, monitor live queue progress, and cancel anytime if needed.</li>
              <li>Preview outputs, click &ldquo;Compare&rdquo; to inspect visual fidelity in the Before vs. After split slider, and download individual files or a ZIP archive.</li>
            </ol>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Output" title="Understanding the Output" />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                ["Resized image", "The output card shows the resized image preview with a click-to-compare overlay and pixel-perfect rendering for pixel art."],
                ["Before vs. After preview", "Click any output thumbnail or the Compare button to launch the full-screen inspector with split-screen slider."],
                ["Scaling algorithm badge", "Visual badge indicates whether Bicubic Smooth, Lanczos Stepped, Bilinear, or Nearest Neighbor was applied."],
                ["Dimension transformation", "Displays original-to-resized pixel dimensions with visual arrows and percentage pixel change."],
                ["File size comparison", "Displays strike-through original size and converted size with green space-saved or amber size-increase badges."],
                ["Net storage stats", "Top summary dashboard tracks total storage saved and overall pixel density change across batch operations."],
                ["Output format", "The downloaded file extension matches PNG, JPG, WebP, or AVIF."],
                ["Batch ZIP download", "Download All (ZIP) archives all outputs into a single .zip file to prevent multi-download security warnings."],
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
                ["Pixel art & retro sprite scaling", "Scale 8-bit and 16-bit sprites with Nearest Neighbor to prevent bilinear blurring or fuzzy edges."],
                ["Proportional batch downsizing", "Scale diverse photo collections down to 50% or 25% without distorting their aspect ratios."],
                ["Website optimization", "Prepare images for page layouts, thumbnails, and responsive assets."],
                ["Social media", "Resize photos for profile, square, or link-preview style dimensions."],
                ["Photography", "Create smaller review or sharing copies from large originals with Lanczos stepped downscaling."],
                ["E-commerce", "Standardize product image dimensions."],
                ["Printing and publishing", "Prepare image dimensions for documents, flyers, and presentations."],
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
                  <li>Resize images locally in the browser with total privacy.</li>
                  <li>Multiple resampling algorithms: Bicubic Smooth, Lanczos Stepped, Bilinear, and Nearest Neighbor.</li>
                  <li>Nearest Neighbor mode preserves sharp, pixel-perfect square edges without any blur for retro sprites and icons.</li>
                  <li>Lanczos stepped downscaling avoids moiré artifacts on high-resolution camera photos.</li>
                  <li>Dual resize modes: Exact Pixels (px) or Percentage Scaling (%).</li>
                  <li>Percentage scaling scales collections uniformly without distorting individual aspect ratios.</li>
                  <li>Sequential processing queue prevents browser freezing and tab crashes.</li>
                  <li>Live progress bar with current item count, filename, and percentage.</li>
                  <li>One-click cancellation preserves all images resized up to that moment.</li>
                  <li>Interactive full-screen Before vs. After inspector with draggable split slider and side-by-side comparison.</li>
                  <li>Instant dimension and file size comparison badges with color-coded reduction percentages.</li>
                  <li>Comprehensive net space savings dashboard tracking total storage saved across batch operations.</li>
                  <li>Next-gen AVIF format delivers up to 50% smaller files than JPEG at equal visual quality.</li>
                  <li>WebP Lossless mode preserves 100% pixel fidelity while saving ~26% file size compared to PNG.</li>
                  <li>Batch ZIP packaging downloads all files in one click with custom naming.</li>
                  <li>Automatic collision handling prevents duplicate filenames from overwriting in archives.</li>
                  <li>Automatic memory cleanup with canvas buffer zeroing and URL revoking.</li>
                  <li>Preview and download resized images without installing desktop software.</li>
                </ul>
              </div>
              <div>
                <h2 className="text-lg font-semibold">Limitations</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
                  <li>Input depends on browser-readable image formats.</li>
                  <li>Only PNG, JPG, WebP, and AVIF output formats are supported.</li>
                  <li>Enlarging images cannot restore lost detail.</li>
                  <li>Very large images may take more browser memory and processing time.</li>
                </ul>
              </div>
              <div>
                <h2 className="text-lg font-semibold">Tips for Best Results</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
                  <li>Start with the highest-quality original available.</li>
                  <li>Use locked aspect-ratio editing when you want proportional dimensions.</li>
                  <li>Choose dimensions appropriate for your target website, platform, or document.</li>
                  <li>Preview the resized output before publishing, printing, or sending it.</li>
                </ul>
              </div>
              <div>
                <h2 className="text-lg font-semibold">Common Mistakes</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
                  <li>Using stretch mode unintentionally and distorting the image.</li>
                  <li>Upscaling a low-resolution image and expecting sharper detail.</li>
                  <li>Choosing dimensions that do not match the final platform.</li>
                  <li>Confusing pixel dimensions with DPI, PPI, or file size.</li>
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
                ["Image Converter", "/image-converter"],
                ["Batch Image Compressor", "/batch-image-compressor"],
                ["Image to PDF Converter", "/image-to-pdf"],
                ["PDF to Images", "/pdf-to-images"],
                ["Image to Favicon", "/image-to-favicon"],
                ["Image to ASCII Art", "/image-to-ascii-art"],
                ["PDF Compress", "/pdf-compress"],
                ["SVG Optimizer", "/svg-optimizer"],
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
            <PanelHeader eyebrow="Glossary" title="Image Resizing Terms" />
            <dl className="mt-6 grid gap-4 text-sm leading-7 text-[var(--ink-700)] md:grid-cols-2">
              {[
                ["Resolution", "The pixel dimensions or detail level of an image."],
                ["Pixel", "The smallest addressable picture element in a raster image."],
                ["Width", "The horizontal pixel count."],
                ["Height", "The vertical pixel count."],
                ["Aspect Ratio", "The proportional relationship between width and height."],
                ["DPI", "Dots per inch, commonly used for print device output."],
                ["PPI", "Pixels per inch, often used when discussing image density."],
                ["Resampling", "Calculating new pixel values when an image changes size."],
                ["Scaling", "Increasing or decreasing image dimensions."],
                ["Interpolation", "Estimating pixel values between known pixels during resizing."],
                ["Compression", "Encoding image data to reduce file size."],
                ["JPEG", "A widely supported lossy format often used for photographs."],
                ["PNG", "A lossless raster format that can support transparency."],
                ["WebP", "A web image format supporting lossy and lossless compression."],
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
                  href="https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D"
                  rel="noreferrer"
                >
                  MDN Web Docs. CanvasRenderingContext2D.
                </a>
              </li>
              <li>
                <a
                  className="font-semibold text-[var(--ink-900)] underline-offset-4 hover:underline"
                  href="https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/imageSmoothingEnabled"
                  rel="noreferrer"
                >
                  MDN Web Docs. Canvas image smoothing.
                </a>
              </li>
              <li>
                <a
                  className="font-semibold text-[var(--ink-900)] underline-offset-4 hover:underline"
                  href="https://developer.mozilla.org/en-US/docs/Glossary/Aspect_ratio"
                  rel="noreferrer"
                >
                  MDN Web Docs. Aspect ratio glossary.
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
            </ul>
          </ToolPanel>

                  <EducationalDisclaimerCard type="educational">
          <p>
            This Image Resizer changes image dimensions using the implemented browser
            canvas-based resizing process. Results are intended for educational, informational,
            and general productivity use. Enlarging images cannot recreate missing visual detail.
            Verify image dimensions, quality, transparency, and format compatibility before
            publishing, printing, submitting, or using resized images in production.
          </p>
        </EducationalDisclaimerCard>
        </section>
      </main>
    </>
  )
}
