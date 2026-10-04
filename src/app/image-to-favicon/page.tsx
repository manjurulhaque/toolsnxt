import type { Metadata } from "next"
import Link from "next/link"
import { EducationalDisclaimerCard, InfoBox, PanelHeader, ToolPanel } from "@/components/tool-page"
import { SITE_NAME, SITE_URL } from "@/lib/site"
import { ImageToFaviconTool } from "./image-to-favicon-tool"

const pagePath = "/image-to-favicon"
const pageUrl = `${SITE_URL}${pagePath}`
const pageTitle = "Image to Favicon | Multi-Pass Downscaling, 16×16 Pixel Inspector & PWA"
const pageDescription =
  "Generate crisp, legible favicons with progressive multi-pass downscaling, adaptive micro-sharpening, live 1600% pixel grid inspection, shape masks, and 1-click ZIP export."

const faqs = [
  {
    question: "Why do favicons look blurry at 16×16 and how does Multi-Pass downscaling fix it?",
    answer:
      "When a 1024×1024 image is scaled down to 16×16 in a single jump, standard browser bilinear filters discard over 99.9% of the pixel data, averaging colors into a muddy, indistinct blur. Our Multi-Pass algorithm progressively halves image dimensions step-by-step (1024 → 512 → 256 → 128 → 64 → 32 → 16). This preserves high-frequency edge information and eliminates moiré patterns, producing exceptionally sharp 16px and 32px icons.",
  },
  {
    question: "What is Micro-Sharpening and when should I use it?",
    answer:
      "At 16×16 pixels, single-pixel lines in letters or symbols often become faint. Micro-Sharpening applies a 3×3 adaptive Laplacian convolution filter specifically to micro-sized outputs (16px, 32px, and 48px). It enhances edge contrast without creating halos or affecting transparent backgrounds, making tiny marks immediately recognizable in browser tabs.",
  },
  {
    question: "How do I use the 16×16 Pixel Inspector to diagnose icon clarity?",
    answer:
      "The Pixel Inspector magnifies your 16×16 or 32×32 favicon at 1600% zoom with an optional pixel grid overlay. You can hover over any pixel to inspect its exact (X, Y) coordinates, RGB hex color, and alpha channel. It also provides an automated Legibility Report evaluating pixel fill ratio, edge contrast against light/dark themes, and actionable tips.",
  },
  {
    question: "When should I use Nearest Neighbor resampling vs Multi-Pass Stepped?",
    answer:
      "Use Multi-Pass Stepped (default) for logos, vector graphics, typography, and photos where smooth anti-aliased edges are desired. Use Nearest Neighbor for retro pixel art, 8-bit sprites, and blocky monograms where you want zero interpolation blur and pure hard pixel borders.",
  },
  {
    question: "How do Shape Masks (Circle, Squircle, Rounded) work in favicons?",
    answer:
      "Modern web design favors geometric shape containers for logos. The tool allows you to mask your icon into a Circle (50% radius, ideal for avatar marks), an Apple-style continuous Squircle (~22.5% radius), a custom Rounded rectangle with adjustable corner radius, or a standard Full Square. The canvas sub-pixel clipping ensures smooth anti-aliased edges at all resolutions.",
  },
  {
    question: "When should I use a Gradient background vs Transparent for my favicon?",
    answer:
      "Transparent backgrounds are ideal when your logo mark is high-contrast and works equally well on light and dark browser tabs. Gradient backgrounds (using our 2-color linear generator with angle control or curated presets) give your favicon a vibrant, modern app-icon appearance that stands out boldly in bookmarks, browser tabs, and mobile home screens.",
  },
  {
    question: "What is a Smart Contrast Border and why is it useful on dark browser tabs?",
    answer:
      "Because users alternate between light and dark OS themes, dark favicons can disappear entirely into dark tab headers, while white icons can blend into light tabs. The Smart Contrast Border adds an elegant, sub-pixel stroke around your shape mask so the icon's silhouette remains distinct on any browser background.",
  },
  {
    question: "How does the Apple iOS squircle curvature differ from standard rounded corners?",
    answer:
      "Apple's iOS app icons use a continuous-curvature superellipse (squircle) rather than a simple circular arc. This produces smoother corner transitions that seamlessly blend into the straight edges without noticeable tangent discontinuities. Our squircle mask replicates this curvature for Apple Touch and PWA icons.",
  },
  {
    question: "How does the tool handle wide horizontal logos and banners?",
    answer:
      "Uploading a 3:1 or 16:9 banner logo in standard generators squashes it into a tiny, illegible 4px blur at 16×16. Our Smart Cropping suite gives you 3 options: 'Fit Entire' (letterbox), 'Square Crop' (center cover), or 'Extract Symbol' (focus on the left logomark with custom zoom and pan).",
  },
  {
    question: "How do I extract just the icon or symbol from my company logo?",
    answer:
      "Select 'Extract Symbol' mode under Cropping & Framing. Use the quick presets (Left Symbol, Center, Right) or fine-tune with the Zoom and Pan sliders. The live preview updates in real time so you can isolate your logomark without needing image editing software.",
  },
  {
    question: "Why should I test my favicon in both Light and Dark browser themes?",
    answer:
      "Modern operating systems and browsers dynamically switch between Light and Dark window themes. If your favicon contains dark artwork on a transparent background, it can vanish completely on a dark tab bar. Interactive mockups let you verify contrast before deploying.",
  },
  {
    question: "How do favicons appear in Google Search (SERP) results?",
    answer:
      "Google displays a 16×16 circular or rounded favicon next to your website title and breadcrumb URL on both desktop and mobile search result pages. A crisp, recognizable icon improves brand trust and click-through rates.",
  },
  {
    question: "What is an Apple Touch Icon and why does iOS preview matter?",
    answer:
      "When iPhone or iPad Safari users choose 'Add to Home Screen', iOS uses your 180×180 apple-touch-icon.png and masks it with Apple's continuous-curvature squircle. The iOS mockup lets you verify that logos have enough padding so artwork isn't clipped by the rounded corners.",
  },
  {
    question: "How do I install the downloaded favicon package on my website?",
    answer:
      "Extract the downloaded ZIP package and move all files (favicon.ico, PNG icons, and site.webmanifest) directly into your website's root or public/ directory. Then paste the generated HTML <head> markup or Next.js metadata code into your layout.",
  },
  {
    question: "How do I configure favicons in Next.js App Router?",
    answer:
      "Next.js App Router allows defining icon metadata in app/layout.tsx using the metadata.icons and metadata.manifest properties. Our Developer Suite tab provides the exact TypeScript code block ready to copy and paste.",
  },
  {
    question: "What is site.webmanifest and why is it included?",
    answer:
      "A Web App Manifest is a JSON file that provides information about your web application to browsers, enabling Progressive Web App (PWA) installation, custom splash screens, and home screen launcher icons on mobile and desktop.",
  },
  {
    question: "Why should I use the 1-Click ZIP package?",
    answer:
      "Modern web browsers often flag or block multiple simultaneous file downloads for security. The 1-click ZIP package cleanly bundles favicon.ico, all 6 PNG sizes, site.webmanifest, HTML tags, and installation instructions into one download.",
  },
  {
    question: "Does the tool generate ICO files?",
    answer:
      "Yes. It generates a multi-resolution favicon.ico containing 16×16, 32×32, and 48×48 px icon entries in a single container file.",
  },
  {
    question: "Does it support PNG favicons?",
    answer:
      "Yes. It generates standardized PNG icons at 16×16, 32×32, 48×48, 180×180 (Apple Touch), 192×192 (Android PWA), and 512×512 (PWA Splash) px.",
  },
  {
    question: "Can I use transparent images?",
    answer:
      "Yes. Transparent background is preserved by default for PNGs and ICO. You can also disable transparency and pick any solid background color.",
  },
  {
    question: "Does it work on mobile devices?",
    answer:
      "Yes. The generator runs completely client-side in standard mobile and desktop browsers with HTML5 canvas and Web Workers.",
  },
  {
    question: "Is my image uploaded to a server?",
    answer:
      "No. All image processing, canvas rasterization, and ZIP archiving execute locally in your browser. Your images and files never leave your device.",
  },
  {
    question: "Can I use the favicon commercially?",
    answer:
      "The tool does not claim any rights to your graphics or logos. You are free to use your generated favicon assets commercially provided you own the rights to the source artwork.",
  },
  {
    question: "Why does my favicon look blurry at small sizes?",
    answer:
      "16×16 and 32×32 pixels have very little space. Intricate logos, thin lines, and small text lose detail. For best results, use bold, high-contrast shapes and sufficient padding.",
  },
  {
    question: "Why do browsers sometimes not show my updated favicon?",
    answer:
      "Browsers aggressively cache favicons. If your icon does not update after replacing files, perform a hard refresh (Ctrl + F5 or Cmd + Shift + R) or append a version query string such as /favicon.ico?v=2.",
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
    about: ["Image to Favicon", "Favicon Generator", "Image to ICO", "Website Favicon Creator"],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Image to Favicon",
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
    name: "Image to Favicon",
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
        name: "Image to Favicon",
        item: pageUrl,
      },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to create favicon files from an image",
    description: "Generate favicon.ico and PNG icon files from a browser-readable image.",
    step: [
      {
        "@type": "HowToStep",
        name: "Choose image",
        text: "Select a square-ish browser-readable image file.",
      },
      {
        "@type": "HowToStep",
        name: "Configure padding & PWA manifest",
        text: "Set icon padding, background transparency, and site name for the PWA manifest.",
      },
      {
        "@type": "HowToStep",
        name: "Generate favicon suite",
        text: "Click Generate Favicons to render favicon.ico, 6 PNG sizes, and site.webmanifest.",
      },
      {
        "@type": "HowToStep",
        name: "Preview & inspect output",
        text: "Review the source preview, scale checks, and transparent icon grid.",
      },
      {
        "@type": "HowToStep",
        name: "1-Click ZIP export & copy code",
        text: "Download the complete ZIP package and copy ready-to-paste HTML or Next.js metadata code.",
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

export default function ImageToFaviconPage() {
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
          <ImageToFaviconTool />
        </section>

        <section className="mx-auto max-w-6xl space-y-6 px-5 pb-12 sm:px-8 lg:pb-16">
          <ToolPanel>
            <PanelHeader eyebrow="Guide" title="What Is Image to Favicon?" />
            <div className="mt-6 space-y-4 text-sm leading-7 text-[var(--ink-700)]">
              <p>
                Image to Favicon converts a logo or picture into small website icon files. Favicons
                help browsers, bookmarks, tabs, shortcuts, and app-like surfaces identify a site.
                Web developers, designers, business owners, bloggers, agencies, students, and
                creators use favicon generators to prepare recognizable branding assets quickly.
              </p>
              <p>
                This tool draws the selected image onto square canvases, applies the configured
                padding and background choice, exports PNG icons, and creates an ICO file from the
                implemented icon sizes. Small icon dimensions naturally simplify fine image detail.
              </p>
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Method" title="How Image to Favicon Conversion Works" />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                ["Choose image", "Select one browser-readable image file through the file picker."],
                ["Preview source", "The selected image, framing scale check, and live mockups update in real-time."],
                ["Shape masking", "Apply Square, Apple Squircle, Custom Rounded, or Circular clipping path."],
                ["Background styling", "Choose transparent alpha, solid brand palette, or a multi-angle 2-color linear gradient."],
                ["Apply padding", "Padding is calculated as a percentage of each square output size to prevent border clipping."],
                ["Smart contrast border", "Optional 1px sub-pixel stroke guarantees icon visibility across light & dark tabs."],
                ["Render PNG icons", "The icon is rasterized via Path2D into 16, 32, 48, 180, 192, and 512 px PNG outputs."],
                ["Create ICO", "The multi-resolution ICO file bundles PNG image data for 16, 32, and 48 px entries."],
              ].map(([label, text]) => (
                <InfoBox key={label}>
                  <strong className="block text-[var(--ink-900)]">{label}</strong>
                  <span>{text}</span>
                </InfoBox>
              ))}
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Features" title="Supported Features" />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                ["Multi-pass progressive downscaling", "Iterative halving step-down algorithm eliminates aliasing and preserves crisp edges at 16×16 and 32×32."],
                ["Adaptive micro-sharpening", "Specialized 3×3 Laplacian edge sharpening for 16px, 32px, and 48px outputs ensures letters and fine details stay legible."],
                ["16×16 pixel inspector", "Inspect your favicon magnified at 1600% with pixel grid lines, hover coordinates, hex colors, and legibility diagnostics."],
                ["Shape mask presets", "Square, Apple iOS squircle (22.5% superellipse), custom rounded corner slider (5%-50%), and 50% circle."],
                ["Background styling modes", "Transparent alpha, custom solid color with brand swatches, and 2-color linear gradient with angle control & curated presets."],
                ["Smart contrast border", "Optional perimeter stroke ensuring favicons remain legible on both dark and light browser chrome."],
                ["Smart cropping & framing", "Fit entire logo (letterbox), square center crop (cover), or extract logomark symbols with custom zoom and pan."],
                ["Interactive mockups", "Simulate your favicon live inside Desktop Browser Tabs (Light & Dark), iOS Home Screen, Google SERP, and Bookmarks."],
                ["1-Click ZIP bundle", "Package favicon.ico, 6 PNG sizes, site.webmanifest, HTML markup, and README into a single download archive."],
                ["PWA site.webmanifest", "Configure website name, short name, and theme color with automatic Web App Manifest generation."],
              ].map(([label, text]) => (
                <InfoBox key={label}>
                  <strong className="block text-[var(--ink-900)]">{label}</strong>
                  <span>{text}</span>
                </InfoBox>
              ))}
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Accuracy" title="Conversion Accuracy" />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                ["Implemented algorithm", "Favicons are generated directly from the uploaded image using the current canvas and ICO assembly code."],
                ["Scaling", "The image is fit inside each square canvas after padding; the implementation does not crop to cover."],
                ["Transparency", "Alpha is preserved when transparent background is enabled and the browser exports PNG successfully."],
                ["Small icons", "Very small sizes such as 16 px cannot preserve all details from complex images."],
                ["Browser behavior", "Source format support depends on the browser's image decoder and canvas export behavior."],
                ["Generator differences", "Different tools may use different resizing, filtering, padding, and ICO encoding methods."],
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
                ["Company logo", "Convert a simple square logo into website favicon files."],
                ["Personal blog", "Create a recognizable tab icon for a blog or portfolio."],
                ["Web application", "Generate icons for a dashboard or browser-based app."],
                ["Documentation site", "Prepare small branding assets for developer docs."],
                ["Landing page", "Make a quick favicon set before launching a campaign page."],
              ].map(([label, text]) => (
                <InfoBox key={label}>
                  <strong className="block text-[var(--ink-900)]">{label}</strong>
                  <span>{text}</span>
                </InfoBox>
              ))}
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Use" title="How to Use Image to Favicon" />
            <ol className="mt-6 list-decimal space-y-3 pl-5 text-sm leading-7 text-[var(--ink-700)]">
              <li>Select a logo or graphic file (PNG, SVG, JPG, or WebP).</li>
              <li>If uploading a non-square logo, select Fit Entire, Square Crop, or Extract Symbol to isolate your logomark.</li>
              <li>Choose a shape mask preset: Square, Apple Squircle, Custom Rounded, or Circle.</li>
              <li>Select background fill: Transparent, Solid Color (with brand swatches), or Linear Gradient (with angle and color presets).</li>
              <li>Optionally toggle Smart Contrast Border to ensure visibility on both light and dark browser tab bars.</li>
              <li>Adjust icon padding slider to give the artwork breathing room away from the perimeter.</li>
              <li>Preview real-world appearance live across Light/Dark tabs, iOS home screen, Google SERP, and Bookmarks.</li>
              <li>Click Generate Favicons to rasterize all resolutions, then download the complete ZIP package or individual icons.</li>
            </ol>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Concepts" title="Understanding Favicons" />
            <div className="mt-6 space-y-4 text-sm leading-7 text-[var(--ink-700)]">
              <p>
                A favicon is an icon representing a web page or site. In HTML, favicons are commonly
                referenced with link elements using rel=&quot;icon&quot;. Browsers may choose among
                available icons using attributes such as type, sizes, media, and their own support
                rules.
              </p>
              <p>
                ICO files can contain multiple icon images. PNG favicons are common for modern web
                use, while ICO remains familiar for favicon.ico workflows. Simple, high-contrast
                artwork usually works best because tiny browser icons have limited room for detail.
              </p>
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Applications" title="Common Use Cases" />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                ["Websites", "Add recognizable icons to tabs and bookmarks."],
                ["Blogs", "Give a personal publication a consistent visual identity."],
                ["Web applications", "Prepare icons for dashboards and app-like browser surfaces."],
                ["Business sites", "Turn brand marks into small browser icons."],
                ["Portfolio sites", "Create a polished detail for personal branding."],
                ["Educational sites", "Generate icons for class projects and learning demos."],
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
                  <li>Smart non-square logo adaptation: prevents wide banner logos from shrinking into unreadable smudges at 16×16.</li>
                  <li>Symbol extractor with pan & zoom sliders to isolate brand logomarks directly in the browser.</li>
                  <li>Real-world interactive context mockups for Browser Tabs (Light & Dark mode), iOS Safari Home Screen, Google SERP, and Bookmarks Bar.</li>
                  <li>Download all 7 icon sizes, manifest, and setup instructions in a 1-click ZIP package without browser download blocks.</li>
                  <li>Ready-to-paste integration snippets for HTML5 &lt;head&gt; and Next.js App Router metadata.</li>
                  <li>Configurable PWA Web App Manifest (site.webmanifest) with custom app name and theme color.</li>
                  <li>All processing happens 100% locally in your browser with zero server uploads or latency.</li>
                </ul>
              </div>
              <div>
                <h2 className="text-lg font-semibold">Limitations</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
                  <li>Very small 16×16 and 32×32 pixel icons cannot preserve intricate graphics or small typography.</li>
                  <li>Complex photos with subtle gradients may lose contrast when scaled to tiny icon sizes.</li>
                  <li>Browsers heavily cache favicons; updating may require a hard refresh (Ctrl+F5) or cache clear.</li>
                </ul>
              </div>
              <div>
                <h2 className="text-lg font-semibold">Tips for Best Results</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
                  <li>Start with a square or square-ish source image.</li>
                  <li>Use simple logos or icons with strong contrast.</li>
                  <li>Avoid small text and highly detailed photographs.</li>
                  <li>Use transparent backgrounds when the icon should work on varied surfaces.</li>
                </ul>
              </div>
              <div>
                <h2 className="text-lg font-semibold">Common Mistakes</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
                  <li>Uploading a low-resolution or blurry source image.</li>
                  <li>Expecting a tiny icon to preserve every logo detail.</li>
                  <li>Ignoring padding and ending up with artwork that touches the edges.</li>
                  <li>Assuming every browser will choose the same favicon file.</li>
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
                ["Image Converter", "/image-converter"],
                ["SVG Optimizer", "/svg-optimizer"],
                ["Color Converter", "/color-converter"],
                ["Base64 Encoder / Decoder", "/base64-encoder-decoder"],
                ["QR Code Generator", "/qr-code-generator"],
                ["Gradient Generator", "/gradient-generator"],
              ].map(([label, href]) => (
                <Link
                  key={`${label}-${href}`}
                  className="rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)] p-4 transition hover:bg-white"
                  href={href}
                >
                  {label}
                </Link>
              ))}
            </nav>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Glossary" title="Favicon Terms" />
            <dl className="mt-6 grid gap-4 text-sm leading-7 text-[var(--ink-700)] md:grid-cols-2">
              {[
                ["Favicon", "A small icon associated with a website or web page."],
                ["ICO", "An icon container format that can hold multiple icon images."],
                ["PNG", "A raster image format commonly used for web icons and transparency."],
                ["Transparency", "Image areas that let the background show through."],
                ["Alpha Channel", "Pixel data that controls opacity or transparency."],
                ["Resolution", "The pixel dimensions or level of detail in an image."],
                ["Pixel", "A single picture element in a raster image."],
                ["Raster Image", "An image made from a grid of pixels."],
                ["Browser Icon", "A small icon a browser may show for a site, tab, bookmark, or shortcut."],
                ["Image Scaling", "Resizing an image to fit a different pixel size."],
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
                  href="https://html.spec.whatwg.org/multipage/links.html#rel-icon"
                  rel="noreferrer"
                >
                  WHATWG HTML Living Standard. Link type icon.
                </a>
              </li>
              <li>
                <a
                  className="font-semibold text-[var(--ink-900)] underline-offset-4 hover:underline"
                  href="https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel"
                  rel="noreferrer"
                >
                  MDN Web Docs. rel attribute and icon keyword.
                </a>
              </li>
              <li>
                <a
                  className="font-semibold text-[var(--ink-900)] underline-offset-4 hover:underline"
                  href="https://developer.mozilla.org/en-US/docs/Glossary/Favicon"
                  rel="noreferrer"
                >
                  MDN Web Docs. Favicon glossary.
                </a>
              </li>
              <li>
                <a
                  className="font-semibold text-[var(--ink-900)] underline-offset-4 hover:underline"
                  href="https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob"
                  rel="noreferrer"
                >
                  MDN Web Docs. HTMLCanvasElement toBlob.
                </a>
              </li>
              <li>
                <a
                  className="font-semibold text-[var(--ink-900)] underline-offset-4 hover:underline"
                  href="https://learn.microsoft.com/en-us/windows/win32/menurc/icon-resource"
                  rel="noreferrer"
                >
                  Microsoft Learn. ICON resource.
                </a>
              </li>
            </ul>
          </ToolPanel>

                  <EducationalDisclaimerCard type="educational">
          <p>
            This Image to Favicon tool converts images into favicon files using the implemented
            browser-based conversion algorithm. Results depend on source image quality, padding,
            background settings, browser image decoding, canvas export behavior, and supported
            output formats. Different favicon generators may produce different results. This tool
            is intended for educational, branding, and web development purposes.
          </p>
        </EducationalDisclaimerCard>
        </section>
      </main>
    </>
  )
}
