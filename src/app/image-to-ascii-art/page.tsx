import type { Metadata } from "next"
import Link from "next/link"
import { EducationalDisclaimerCard, InfoBox, PanelHeader, ToolPanel } from "@/components/tool-page"
import { SITE_NAME, SITE_URL } from "@/lib/site"
import { ImageToAsciiArtTool } from "./image-to-ascii-art-tool"

const pagePath = "/image-to-ascii-art"
const pageUrl = `${SITE_URL}${pagePath}`
const pageTitle =
  "Image to ASCII Art & Braille Generator | Web Worker Multithreading, Preset Gallery & Terminal Studio"
const pageDescription =
  "Convert photos into TrueColor RGB and monochrome ASCII and Braille art with zero-jank Web Worker multithreading, 1-click Preset Sample Gallery, live terminal preview, cell inspector HUD, CRT scanlines, 8× Unicode Braille, dithering, and multi-format exports."

const faqs = [
  {
    question: "How does Web Worker multithreading improve ASCII conversion performance?",
    answer:
      "When generating high-resolution ASCII art (up to 240 columns) with Floyd-Steinberg error diffusion, 3×3 Sobel contour filters, and 8× Braille subpixel dot packing, hundreds of thousands of pixel calculations are performed. By offloading this computation to a background Web Worker via zero-copy Transferable ArrayBuffers, the browser's main UI thread remains completely unblocked, allowing sliders to scrub smoothly at 120 FPS without dropped frames or input lag.",
  },
  {
    question: "What is the Preset Sample Gallery?",
    answer:
      "The Preset Sample Gallery features 6 curated, self-contained showcase vector artworks designed to highlight different studio capabilities: Cyberpunk Samurai (TrueColor neon + Cyber Katakana), Night Falcon (8× Braille subpixels), 1982 BBS Mascot (MS-DOS CP437 + Bayer 4×4 halftone), Metropolis Blueprint (Sobel wireframe line art), 1984 Mac Chiaroscuro (Bill Atkinson dithering), and Amber Cosmic Nebula (Math & Science notation). Clicking any preset instantly loads the image and applies optimal studio parameters.",
  },
  {
    question: "How does the Interactive Live Terminal Preview and Cell Inspector HUD work?",
    answer:
      "The live terminal preview renders your ASCII art onto a high-performance canvas with interactive mouse tracking. Hovering over any character cell highlights it in real-time and populates the Cell Inspector HUD bar with the exact character glyph, Unicode code point (e.g. U+0023, U+28FF), 24-bit RGB swatch, Hex color code, perceptual luminance, and exact column/row grid coordinates.",
  },
  {
    question: "How does CRT monitor simulation (Scanlines & Phosphor Bloom) work?",
    answer:
      "When enabled, CRT Scanlines overlays a vintage 1980s cathode-ray tube raster gradient with corner vignette over the terminal viewport, simulating physical phosphors. Phosphor Bloom applies a subtle luminous halo (canvas shadow blur) around colored text glyphs, replicating the warm glow of green, amber, or color CRT monitors without affecting export sharpness.",
  },
  {
    question: "What monospace typefaces are supported and how does Font Aspect Auto-Calibration work?",
    answer:
      "You can choose between Modern Code (Fira Code/Cascadia/JetBrains Mono), Consolas, Retro CRT (VT323), and Courier New. Because different fonts and OS platforms render characters at different width-to-height ratios, the Auto-Calibrate button measures glyph metrics on an offscreen canvas to calculate the exact physical aspect ratio, perfectly preventing circular distortion on logos and portraits.",
  },
  {
    question: "Does the generator update automatically as sliders change?",
    answer:
      "Yes. When the ⚡ Live Auto-Update toggle is checked, all slider adjustments (columns, contrast, brightness, gamma, sharpen, dithering, edge threshold, and aspect stretch) automatically trigger a debounced re-render (~160ms) so you can preview changes in real time. You can also uncheck it for manual generation on lower-power devices.",
  },
  {
    question: "How does the Unicode Braille 8× Resolution Matrix work?",
    answer:
      "Unicode includes a dedicated 256-character block (U+2800 to U+28FF) representing 8-dot Braille cells structured as a 2×4 dot matrix. Instead of mapping one pixel to a whole character, our Braille generator samples 8 subpixels per character cell (2 wide by 4 tall). This provides 8× higher spatial resolution than standard ASCII, enabling clean curves, fine facial lines, and intricate logos to render sharply in standard monospace terminals.",
  },
  {
    question: "Which extended character sets are available?",
    answer:
      "In addition to the 8× Braille Matrix, the tool provides Standard (10-level), Detailed 70 (high-fidelity), Block Shades (continuous unicode blocks  ░▒▓█), CP437 Halftone (vintage MS-DOS BBS graphics ▀▄▌▐), Cyber Katakana (Matrix digital rain ｦｱｳｴ...), Math & Science symbols (·±÷×√∫≈≠≡≤≥), Minimalist punctuation, Binary matrix (01), and Custom character strings with 1-click ramp inversion.",
  },
  {
    question: "What is error diffusion dithering and why is it important for ASCII art?",
    answer:
      "Standard threshold quantization forces pixels into a discrete set of characters, causing harsh stair-stepped luminance banding across gradients, skin tones, and soft shadows. Error diffusion dithering (like Floyd-Steinberg and Atkinson) computes the rounding error at each pixel and diffuses fractions of that error to adjacent unprocessed neighbors. This creates organic halftone textures that preserve smooth lighting transitions and deep shadows without banding.",
  },
  {
    question: "What is the difference between Floyd-Steinberg, Atkinson, and Bayer dithering?",
    answer:
      "Floyd-Steinberg distributes 100% of quantization error across 4 neighboring cells (7/16 right, 3/16 down-left, 5/16 down, 1/16 down-right), maximizing tonal fidelity on portraits and soft lighting. Atkinson dithering (pioneered by Bill Atkinson for the 1984 Apple Macintosh) distributes 3/4 of the error across 6 neighbors while discarding 1/4, preserving high contrast, pristine highlights, and deep blacks. Bayer 4×4 uses an ordered matrix to produce retro newspaper or Game Boy-style crosshatch patterns.",
  },
  {
    question: "How does Sobel contour & edge detection work in ASCII art?",
    answer:
      "The Sobel filter computes horizontal and vertical luminance gradients across 3×3 pixel neighborhoods to determine edge magnitude and contour angle. When edge mode is active, outlines and silhouettes are drawn using directional line characters (/, \\, |, -, +) aligned with the contour direction, turning photos and vector logos into architectural line drawings or enhanced character outlines.",
  },
  {
    question: "How do the Gamma and Sharpening tuning controls improve ASCII quality?",
    answer:
      "Gamma correction non-linearly brightens midtones without clipping highlights, bringing out hidden shadow details in dark photos. Laplacian unsharp sharpening boosts high-frequency edges before quantization, ensuring eyes, text, and hair outlines snap into sharp definition.",
  },
  {
    question: "How does TrueColor (24-bit RGB) ASCII art work?",
    answer:
      "Unlike classic monochrome ASCII art that only maps pixel brightness to characters, TrueColor ASCII art samples the full 24-bit red, green, and blue color channels from each pixel. The characters then carry individual RGB styling in the interactive terminal, HTML export, SVG vector, and rendered PNG.",
  },
  {
    question: "How do I use the exported ANSI escape sequences in Linux or macOS terminals?",
    answer:
      "Download the `.ansi` file and output it directly in your terminal using `cat filename.ansi`. Modern terminal emulators (iTerm2, Alacritty, Kitty, Windows Terminal, GNOME Terminal) support 24-bit TrueColor escape sequences `\\x1b[38;2;R;G;Bm`, displaying colorful text banners directly in your shell or MOTD.",
  },
  {
    question: "Can I download ASCII art as a rendered PNG image or scalable SVG vector?",
    answer:
      "Yes. The 1-Click Multi-Format Export Suite lets you render your ASCII art directly to a high-resolution `.png` image (perfect for sharing on Discord, X/Twitter, or Reddit) or download an editable `.svg` vector text graphic with crisp typography.",
  },
  {
    question: "What is the standalone Color HTML export?",
    answer:
      "The Color Webpage (`.html`) download generates a self-contained HTML file featuring dark canvas styling, embedded monospace typography, and grouped colored `<span>` tags. You can double-click to view it in any browser or embed it into web apps.",
  },
  {
    question: "How does the Font Aspect Ratio Stretch slider work?",
    answer:
      "Monospace fonts are naturally taller than they are wide (often with a 1:2 or 0.48:1 aspect ratio). Our slider lets you fine-tune this ratio between 0.38 and 0.65 so circular logos, faces, and vehicles maintain their natural proportions across different system fonts.",
  },
  {
    question: "What is ASCII art?",
    answer:
      "ASCII art is an image-like graphic design formed from text characters rather than traditional bitmap pixels.",
  },
  {
    question: "How does image-to-ASCII conversion work?",
    answer:
      "This tool draws your image to a canvas, samples pixel color and perceptual luminance (0.2126R + 0.7152G + 0.0722B), applies contrast adjustments, and maps each pixel to the matching character in your selected tone ramp.",
  },
  {
    question: "Which image formats are supported?",
    answer:
      "The file picker accepts all standard browser formats including JPG, PNG, WebP, SVG, GIF, BMP, and AVIF.",
  },
  {
    question: "Does the tool work on mobile devices?",
    answer:
      "Yes. The generator runs completely client-side in standard mobile and desktop browsers with HTML5 canvas and Web APIs.",
  },
  {
    question: "Is my image uploaded to a server?",
    answer:
      "No. All image processing, pixel sampling, canvas rendering, and file exports execute locally in your browser. Your images never leave your device.",
  },
  {
    question: "Can I use custom characters for the ASCII ramp?",
    answer:
      "Yes. In addition to Standard, Detailed (70 chars), Block Shades, and Binary presets, you can enter any custom string of characters in the Custom Character Ramp field.",
  },
  {
    question: "Does the tool support Unicode characters?",
    answer:
      "The standard and detailed tone maps use ASCII-style printable characters. The block shade tone map uses block-shading characters as implemented.",
  },
  {
    question: "Can I use the output commercially?",
    answer:
      "The tool does not grant rights to the source image. Use images and generated outputs only when you have the necessary permissions.",
  },
  {
    question: "Is this tool free?",
    answer: "Yes. This is a free browser-based Image to ASCII Art tool.",
  },
  {
    question: "Why do different ASCII generators produce different results?",
    answer:
      "Tools may use different scaling, luminance formulas, character sets, contrast handling, trimming, and output dimensions.",
  },
  {
    question: "Is there a maximum image size?",
    answer:
      "The page does not show a fixed file-size limit, but large images may require more browser memory and processing time.",
  },
  {
    question: "How can I improve ASCII art quality?",
    answer:
      "Use a clear high-contrast image, crop unnecessary background, choose a suitable output width, and try different tone maps and contrast settings.",
  },
  {
    question: "Does it convert automatically?",
    answer:
      "No. After choosing an image or changing settings, click Generate ASCII to create the output.",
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
    about: ["Image to ASCII Art", "ASCII Art Generator", "ASCII Converter", "Image to Text Art"],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Image to ASCII Art",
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
    name: "Image to ASCII Art",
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
        name: "Image to ASCII Art",
        item: pageUrl,
      },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to convert an image to ASCII art online",
    description: "Generate copyable ASCII art from a browser-readable image.",
    step: [
      {
        "@type": "HowToStep",
        name: "Choose image",
        text: "Select a browser-readable image file.",
      },
      {
        "@type": "HowToStep",
        name: "Adjust settings",
        text: "Set output width, tone map, contrast, and brightness inversion if needed.",
      },
      {
        "@type": "HowToStep",
        name: "Generate ASCII",
        text: "Click Generate ASCII to convert the image.",
      },
      {
        "@type": "HowToStep",
        name: "Review output",
        text: "Check the source preview, generated text art, line count, and character count.",
      },
      {
        "@type": "HowToStep",
        name: "Copy or download",
        text: "Copy the ASCII art or download it as a TXT file.",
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

export default function ImageToAsciiArtPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <main className="bg-[var(--page-cream)] text-[var(--ink-900)]">
        <section className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-5 py-8 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:py-12">
          <ImageToAsciiArtTool />
        </section>

        <section className="mx-auto max-w-6xl space-y-6 px-5 pb-12 sm:px-8 lg:pb-16">
          <ToolPanel>
            <PanelHeader eyebrow="Guide" title="What Is Image to ASCII Art?" />
            <div className="mt-6 space-y-4 text-sm leading-7 text-[var(--ink-700)]">
              <p>
                Image to ASCII Art converts a raster image into text art by representing sampled
                pixels with characters. It is useful for terminal artwork, README files,
                documentation, creative coding, retro design, classroom demonstrations, social
                posts, and experiments by developers, designers, artists, students, and hobbyists.
              </p>
              <p>
                Raster images are made of pixels. ASCII art is made of characters arranged in rows.
                This tool estimates brightness from image pixels, then chooses characters from the
                selected tone map so darker and lighter areas form a text-based approximation.
              </p>
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Method" title="How ASCII Art Conversion Works" />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                ["Choose image", "Upload any browser-readable image file through the file picker."],
                ["Scale to width", "The output grid is configured from 24 to 240 columns with live aspect stretch correction."],
                ["Sample RGB & Alpha", "Pixels are sampled on a high-speed canvas to extract 24-bit color and perceptual luminance."],
                ["Map character tone", "Brightness is mapped to characters via Standard, Detailed, Block Shades, Binary, or custom ramps."],
                ["Render interactive terminal", "Displays the art in a live terminal simulator with selectable CRT themes and font sizing."],
                ["Export multi-formats", "One-click download as Plain Text, Color HTML, Rendered PNG, Scalable SVG, or ANSI shell code."],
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
                ["Web Worker Multithreading Engine", "Heavy pixel convolution, 3×3 Sobel edge filtering, and Floyd-Steinberg dithering execute off-main-thread via zero-copy Transferable ArrayBuffers, ensuring 120 FPS slider response."],
                ["1-Click Preset Sample Gallery", "6 curated, high-contrast vector showcase artworks (Cyberpunk Samurai, Night Falcon, 1982 BBS Mascot, Metropolis Blueprint, 1984 Mac Chiaroscuro, and Cosmic Nebula) with 1-click pre-tuned parameters."],
                ["Interactive Cell Inspector HUD", "Real-time hover tracking displaying character glyph, Unicode code point (U+XXXX), 24-bit RGB swatch, Hex code, and column/row grid coordinates."],
                ["CRT monitor simulation", "Toggleable authentic CRT raster scanlines overlay and warm phosphor bloom glow simulating vintage 1980s monitors."],
                ["Monospace font suite & auto-calibrate", "Modern Code (Fira/JetBrains), Consolas, Retro CRT (VT323), and Courier New with automatic canvas glyph aspect ratio measurement."],
                ["Razor-sharp zoom & fullscreen studio", "Native font-scaled re-rasterization up to 250% with zero blurry interpolation, plus immersive fullscreen modal view (Esc to exit)."],
                ["⚡ Live auto-update mode", "Debounced 160ms instant re-rendering as sliders (columns, contrast, dithering, edge thresholds) are adjusted."],
                ["8× Braille Matrix Engine", "2×4 subpixel dot packing into Unicode Braille glyphs (U+2800..U+28FF) for 8× sharper spatial detail."],
                ["9 Extended character sets", "Standard, Detailed 70, Braille 8×, Block Shades, CP437 MS-DOS Halftone, Cyber Katakana, Math & Science, Minimalist, and Binary."],
                ["Custom ramp & 1-click invert", "Type any custom density string, invert character ordering, or insert preset symbol sets with 1 click."],
                ["Error diffusion dithering", "Floyd-Steinberg (4-point), Atkinson (Macintosh 6-point), and Bayer 4×4 halftone matrices eliminate banding."],
                ["Sobel edge detection & contours", "Extract outlines with directional text glyphs (/, \\, |, -, +) or overlay contours onto dithered shading."],
                ["Luminance & tuning suite", "Fine-tune contrast (0.4x–2.6x), brightness offset (-60 to +60), gamma (0.5–2.2), and Laplacian unsharp sharpening."],
                ["TrueColor RGB & Monochrome", "Render full 24-bit colored character spans or classic monochrome terminal text."],
                ["Retro CRT color themes", "Phosphor Green CRT (1982 matrix), Amber CRT vintage, Cyberpunk dual-tone, and Dark Slate."],
                ["1-Click multi-format exports", "Download plain .txt, standalone .html, rendered .png, scalable .svg, and terminal .ansi."],
                ["Aspect stretch correction", "Fine-tune vertical font proportions from 0.38x to 0.65x or auto-calibrate to keep shapes and faces proportional."],
                ["100% Client-side privacy", "All pixel sampling, convolution, and text encoding execute entirely in your browser with zero server uploads."],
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
                ["Implemented algorithm", "ASCII output is generated from the uploaded image using the page's canvas and brightness mapping code."],
                ["Brightness formula", "The implementation weights red, green, and blue channels, accounts for alpha, then applies contrast."],
                ["Tone selection", "Character choice depends on brightness, invert mode, contrast, and the selected tone map."],
                ["Width and detail", "Larger output widths generally keep more visual detail but create wider text."],
                ["Text shape", "Output height is based on image aspect ratio and a fixed text-character adjustment."],
                ["Different tools", "Other ASCII generators may produce different results because mapping, scaling, and trimming rules vary."],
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
                ["Profile picture", "Convert a high-contrast avatar into text art."],
                ["Terminal artwork", "Generate monochrome art for console output or demos."],
                ["Retro graphics", "Create text-based visuals with a nostalgic computing style."],
                ["Documentation banner", "Make an ASCII banner or image-inspired block for a README."],
                ["Digital art project", "Experiment with tone maps, contrast, and width in creative coding."],
              ].map(([label, text]) => (
                <InfoBox key={label}>
                  <strong className="block text-[var(--ink-900)]">{label}</strong>
                  <span>{text}</span>
                </InfoBox>
              ))}
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Use" title="How to Use Image to ASCII Art" />
            <ol className="mt-6 list-decimal space-y-3 pl-5 text-sm leading-7 text-[var(--ink-700)]">
              <li>Choose a browser-readable image file.</li>
              <li>Set the output width and choose a tone map.</li>
              <li>Adjust contrast or enable Invert brightness if needed.</li>
              <li>Click Generate ASCII.</li>
              <li>Review the output, then copy the art or download the TXT file.</li>
            </ol>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Concepts" title="Understanding ASCII Art" />
            <div className="mt-6 space-y-4 text-sm leading-7 text-[var(--ink-700)]">
              <p>
                ASCII characters are text symbols originally defined for a 7-bit character set.
                Modern text systems often use Unicode, which includes ASCII-compatible characters
                plus many more symbols. This page outputs text art rather than a new image file.
              </p>
              <p>
                Dense characters visually cover more area, so they can represent darker regions.
                Simpler characters and spaces represent lighter regions. Resizing changes how many
                samples are taken, so narrow output is more compact while wider output preserves
                more image structure.
              </p>
            </div>
          </ToolPanel>

          <ToolPanel>
            <PanelHeader eyebrow="Applications" title="Common Use Cases" />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                ["Terminal projects", "Add generated text art to console applications and demos."],
                ["README files", "Create decorative text visuals for documentation."],
                ["Education", "Demonstrate pixel sampling, grayscale, luminance, and character mapping."],
                ["Creative design", "Explore retro computing, generative art, and typography experiments."],
                ["Social content", "Share small text-based art snippets where monospaced formatting is supported."],
                ["Programming practice", "Study how canvas pixel data can be transformed into text output."],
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
                  <li>Convert images into copyable text art in the browser.</li>
                  <li>Adjust width, tone map, contrast, and brightness inversion.</li>
                  <li>Copy or download ASCII output for projects and documentation.</li>
                  <li>Learn image-processing concepts through a visual text output.</li>
                </ul>
              </div>
              <div>
                <h2 className="text-lg font-semibold">Limitations</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
                  <li>ASCII art approximates smooth gradients using discrete text glyphs.</li>
                  <li>Output fidelity depends on input resolution, lighting, and selected column width.</li>
                  <li>Extremely narrow output widths (&lt;40 cols) will simplify complex subjects into silhouettes.</li>
                  <li>Displaying ANSI files requires a terminal emulator that supports TrueColor escape codes.</li>
                </ul>
              </div>
              <div>
                <h2 className="text-lg font-semibold">Tips for Best Results</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
                  <li>Use clear, well-lit, high-contrast images.</li>
                  <li>Crop unnecessary backgrounds before uploading.</li>
                  <li>Choose a wider output for more detail.</li>
                  <li>Try different tone maps and contrast settings before copying the final text.</li>
                </ul>
              </div>
              <div>
                <h2 className="text-lg font-semibold">Common Mistakes</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
                  <li>Uploading very low-resolution or blurry images.</li>
                  <li>Expecting photographic accuracy from character art.</li>
                  <li>Choosing an output width that is too small for the subject.</li>
                  <li>Viewing the output in a proportional font instead of a monospaced font.</li>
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
                ["Image to PDF Converter", "/image-to-pdf"],
                ["Base64 Encoder / Decoder", "/base64-encoder-decoder"],
                ["QR Code Generator", "/qr-code-generator"],
                ["Color Converter", "/color-converter"],
                ["Gradient Generator", "/gradient-generator"],
                ["Markdown Previewer", "/markdown-previewer"],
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
            <PanelHeader eyebrow="Glossary" title="ASCII Art Terms" />
            <dl className="mt-6 grid gap-4 text-sm leading-7 text-[var(--ink-700)] md:grid-cols-2">
              {[
                ["ASCII", "American Standard Code for Information Interchange, a 7-bit character encoding."],
                ["Unicode", "A modern character encoding standard that supports text from many writing systems."],
                ["Character Set", "A collection of characters used to represent text."],
                ["Pixel", "A single picture element in a raster image."],
                ["Grayscale", "An image or value based on lightness rather than color hue."],
                ["Brightness", "A lightness value calculated from sampled image pixels."],
                ["Luminance", "A weighted measure of perceived brightness from color channels."],
                ["Raster Image", "An image made from a grid of pixels."],
                ["Resolution", "The pixel dimensions or detail level of an image."],
                ["ASCII Art", "Artwork represented by arranged text characters."],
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
                  href="https://www.iana.org/assignments/character-sets/character-sets.xhtml"
                  rel="noreferrer"
                >
                  IANA Character Sets Registry. US-ASCII aliases and ANSI X3.4 sources.
                </a>
              </li>
              <li>
                <a
                  className="font-semibold text-[var(--ink-900)] underline-offset-4 hover:underline"
                  href="https://developer.mozilla.org/en-US/docs/Glossary/ASCII"
                  rel="noreferrer"
                >
                  MDN Web Docs. ASCII glossary.
                </a>
              </li>
              <li>
                <a
                  className="font-semibold text-[var(--ink-900)] underline-offset-4 hover:underline"
                  href="https://www.unicode.org/standard/standard.html"
                  rel="noreferrer"
                >
                  Unicode Consortium. The Unicode Standard.
                </a>
              </li>
              <li>
                <a
                  className="font-semibold text-[var(--ink-900)] underline-offset-4 hover:underline"
                  href="https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData"
                  rel="noreferrer"
                >
                  MDN Web Docs. CanvasRenderingContext2D getImageData.
                </a>
              </li>
              <li>
                <a
                  className="font-semibold text-[var(--ink-900)] underline-offset-4 hover:underline"
                  href="https://www.w3.org/TR/2015/REC-2dcontext-20151119/"
                  rel="noreferrer"
                >
                  W3C. HTML Canvas 2D Context.
                </a>
              </li>
            </ul>
          </ToolPanel>

                  <EducationalDisclaimerCard type="educational">
          <p>
            This Image to ASCII Art tool converts images into text art using the implemented
            browser-based conversion algorithm. Results depend on image quality, selected width,
            tone map, contrast, brightness inversion, browser image decoding, and character
            mapping. Different applications may generate different ASCII output. The tool is
            intended for educational, creative, and development purposes.
          </p>
        </EducationalDisclaimerCard>
        </section>
      </main>
    </>
  )
}
