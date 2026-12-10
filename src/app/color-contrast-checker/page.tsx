import type { Metadata } from "next"
import Link from "next/link"
import { InfoBox, PanelHeader, ToolIntro, ToolPage, ToolPanel } from "@/components/tool-page"
import { SITE_NAME, SITE_URL } from "@/lib/site"
import { ColorContrastCheckerTool } from "./color-contrast-checker-tool"

const pagePath = "/color-contrast-checker"
const pageUrl = `${SITE_URL}${pagePath}`
const toolName = "Color Contrast Checker"
const title = "Color Contrast Checker | WCAG 2.2 AA & AAA"
const description =
  "Check the contrast ratio between two HEX colors. Preview normal and large text, check WCAG 2.2 AA and AAA, and copy the color pair as CSS."

const references = [
  ["WCAG 2.2 contrast minimum (AA)", "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html"],
  ["WCAG 2.2 enhanced contrast (AAA)", "https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html"],
  ["W3C relative luminance definition", "https://www.w3.org/TR/WCAG22/#dfn-relative-luminance"],
]

const faqs = [
  {
    question: "Does swapping text and background change the ratio?",
    answer: "The ratio stays the same because it uses the lighter color divided by the darker color after adding the same offset to both. Swapping changes how the pair looks in the preview.",
  },
  {
    question: "Can I check text over a gradient or image?",
    answer: "Use the actual background color behind the text. For images or gradients, sample the areas behind the text and check the lowest contrast. For transparent layers, use the final colors after those layers are blended.",
  },
  {
    question: "Why does the display show 4.50:1 when normal text fails AA?",
    answer: "A ratio just below 4.5:1 can round to 4.50:1 for display. The checker uses the full-precision ratio to determine whether the pair reaches the threshold.",
  },
]

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      name: title,
      url: pageUrl,
      description,
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
      mainEntity: { "@id": `${pageUrl}#app` },
    },
    {
      "@type": "WebApplication",
      "@id": `${pageUrl}#app`,
      name: toolName,
      url: pageUrl,
      description,
      applicationCategory: "DesignApplication",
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
  openGraph: { title, description, url: pageUrl, siteName: SITE_NAME, type: "website" },
  twitter: { card: "summary", title, description },
}

export default function ColorContrastCheckerPage() {
  return (
    <ToolPage columns="wide-output">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ToolPanel className="lg:col-span-2">
        <ToolIntro eyebrow="Design tool" title={toolName}>
          Check how well text stands out against its background. Pick two colors to see the contrast ratio
          and WCAG 2.2 AA and AAA results for normal and large text.
        </ToolIntro>
      </ToolPanel>
      <ColorContrastCheckerTool />

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Guide" title="How to Check Text Color Contrast" />
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
          <li>Enter the text color as <strong>Foreground</strong> and the color behind it as <strong>Background</strong>.</li>
          <li>Use the preview to compare body text and headings, then read the WCAG result for the text size in your design.</li>
          <li>Adjust either color until it reaches the threshold you need. Select <strong>Copy color pair</strong> to copy the CSS declarations.</li>
        </ol>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Method" title="What the Contrast Ratio Measures" />
        <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
          The checker converts both HEX colors to sRGB channels and calculates their relative luminance.
          It divides the lighter luminance plus 0.05 by the darker luminance plus 0.05. Matching colors
          have a ratio of 1:1, while black on white has the maximum ratio of 21:1.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <InfoBox><strong className="block">Example for body text</strong>White text on #767676 is about 4.54:1 and passes AA for normal text.</InfoBox>
          <InfoBox><strong className="block">Example for headings</strong>White text on #808080 is about 3.95:1 and passes AA only for large text.</InfoBox>
        </div>
        <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
          The results apply to text against a solid background. Checking a full interface also involves
          distinct criteria for elements such as controls, focus indicators, and meaningful graphics.
        </p>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="FAQ" title="Frequently Asked Questions" />
        <div className="mt-4 grid gap-3">
          {faqs.map(({ question, answer }) => (
            <details key={question} className="rounded-[1.2rem] border border-[var(--ink-900)]/8 bg-[var(--page-cream)] p-4">
              <summary className="cursor-pointer text-sm font-semibold">{question}</summary>
              <p className="mt-3 text-sm leading-7 text-[var(--ink-700)]">{answer}</p>
            </details>
          ))}
        </div>
      </ToolPanel>

      <ToolPanel>
        <PanelHeader eyebrow="More tools" title="Related Design Tools" />
        <nav aria-label="Related tools" className="mt-4 grid gap-3 text-sm font-semibold">
          <Link href="/color-converter" className="hover:underline">Color Converter</Link>
          <Link href="/gradient-generator" className="hover:underline">Gradient Generator</Link>
          <Link href="/screen-reader-simulator" className="hover:underline">Screen Reader Simulator</Link>
        </nav>
      </ToolPanel>
      <ToolPanel>
        <PanelHeader eyebrow="Sources" title="WCAG References" />
        <ul className="mt-4 space-y-3 text-sm">
          {references.map(([label, href]) => (
            <li key={href}><a href={href} className="font-semibold underline-offset-4 hover:underline">{label}</a></li>
          ))}
        </ul>
      </ToolPanel>
    </ToolPage>
  )
}
