import type { Metadata } from "next"
import Link from "next/link"
import { EducationalDisclaimerCard, InfoBox, PanelHeader, ToolIntro, ToolPage, ToolPanel } from "@/components/tool-page"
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
  ["WCAG 2.2 non-text contrast", "https://www.w3.org/TR/WCAG22/#non-text-contrast"],
]

const glossary = [
  ["Foreground", "The color of the text being checked."],
  ["Background", "The color immediately behind that text."],
  ["Relative luminance", "A measure of brightness on a scale from 0 for black to 1 for white."],
  ["Contrast ratio", "A comparison of lighter and darker luminance, written as a ratio such as 4.5:1."],
  ["Large text", "For these WCAG contrast checks, text at 18 pt or larger, or bold text at 14 pt or larger."],
  ["Opaque color", "A color that fully covers the background it is painted over."],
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
        <PanelHeader eyebrow="Overview" title="What Is a Color Contrast Checker?" />
        <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
          A color contrast checker measures how strongly text stands out from its background.
          Designers and developers can use it to compare candidate colors for labels, links,
          and headings before applying them to a website or app.
        </p>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Formats" title="Supported Color Formats" />
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <InfoBox>
            <strong className="block">Short HEX</strong>
            Enter a three-digit value such as <code>#369</code>. Each digit is doubled, so it represents
            the same color as <code>#336699</code>.
          </InfoBox>
          <InfoBox>
            <strong className="block">Full HEX</strong>
            Enter a six-digit value such as <code>#243A52</code>. Both fields accept uppercase or lowercase
            digits, and the leading <code>#</code> is optional.
          </InfoBox>
        </div>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Method" title="What the Contrast Ratio Measures" />
        <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
          The checker converts both HEX colors to sRGB channels and calculates their relative luminance.
          It divides the lighter luminance plus 0.05 by the darker luminance plus 0.05. Matching colors
          have a ratio of 1:1, while black on white has the maximum ratio of 21:1.
        </p>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Accuracy" title="Calculation Accuracy and Text Preview" />
        <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
          The displayed ratio is rounded to two decimal places. The pass and fail checks use the
          full calculation. The preview uses 16 CSS px body text and a 24 CSS px heading.
          Check the typeface, weight, and size in your final layout as well, since thin strokes
          can look faint even when a color pair passes.
        </p>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Examples" title="Common Text Contrast Examples" />
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <InfoBox>
            <strong className="block">Body text</strong>
            White text on <code>#767676</code> is about 4.54:1 and passes AA for normal text.
          </InfoBox>
          <InfoBox>
            <strong className="block">Large headings</strong>
            White text on <code>#808080</code> is about 3.95:1 and passes AA only for large text.
          </InfoBox>
        </div>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Features" title="Color Contrast Checker Features" />
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
          <li>Paste HEX values or choose both colors with the browser color pickers.</li>
          <li>Swap foreground and background to compare light and dark treatments of the same pair.</li>
          <li>Copy the pair as CSS <code>color</code> and <code>background-color</code> declarations.</li>
          <li>Reset both fields to the starting colors to begin another comparison.</li>
        </ul>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Workflow" title="How to Check Text Color Contrast" />
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
          <li>Enter the text color as <strong>Foreground</strong> and the color behind it as <strong>Background</strong>.</li>
          <li>Use the preview to compare body text and headings, then read the WCAG result for the text size in your design.</li>
          <li>Adjust either color until it reaches the threshold you need. Select <strong>Copy color pair</strong> to copy the CSS declarations.</li>
        </ol>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Results" title="Understanding WCAG AA and AAA Results" />
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <InfoBox>
            <strong className="block">AA minimum contrast</strong>
            The thresholds are 4.5:1 for normal text and 3:1 for large text.
          </InfoBox>
          <InfoBox>
            <strong className="block">AAA enhanced contrast</strong>
            The thresholds are 7:1 for normal text and 4.5:1 for large text.
          </InfoBox>
        </div>
        <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
          Large text starts at 18 pt (24 CSS px), or 14 pt (about 18.7 CSS px) when bold.
          Use the normal-text result for smaller text, even when it appears in a heading.
        </p>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Color Science" title="sRGB and Relative Luminance" />
        <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
          The checker interprets HEX values as sRGB. It linearizes the red, green, and blue channels
          before combining them into a luminance value. Green carries the most weight in that
          calculation, so changing different channels by the same amount can affect contrast differently.
        </p>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Applications" title="Common Use Cases" />
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
          <li><strong>Design systems.</strong> Document which text and background tokens can be paired for small labels and body copy.</li>
          <li><strong>Light and dark themes.</strong> Check each theme’s actual color values, including secondary text on cards and dialogs.</li>
          <li><strong>Forms and buttons.</strong> Check text labels, help messages, and errors on the surfaces where they appear.</li>
        </ul>
      </ToolPanel>

      <div className="grid gap-6 md:grid-cols-2 lg:col-span-2">
        <ToolPanel>
          <PanelHeader eyebrow="Advantages" title="Benefits" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            Live results make it easy to compare candidate colors and keep a verified pair together
            when you hand off CSS. The check runs locally in your browser.
          </p>
        </ToolPanel>
        <ToolPanel>
          <PanelHeader eyebrow="Boundaries" title="Limitations" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            Each check covers one pair of opaque sRGB colors. A full accessibility review also checks
            the final page, including non-text elements such as control outlines and meaningful graphics.
          </p>
        </ToolPanel>
        <ToolPanel>
          <PanelHeader eyebrow="Guidance" title="Tips for Best Results" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            Use the rendered text and background colors from the final page. Check default, hover,
            and other states that change either color. Leave room above the threshold for thin type.
          </p>
        </ToolPanel>
        <ToolPanel>
          <PanelHeader eyebrow="Avoid" title="Common Mistakes" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            A brand color can pass on a white page and fail on a tinted card. Check every surface
            that uses it. When a background varies across an image or gradient, sample multiple
            points behind the text instead of testing an average color.
          </p>
        </ToolPanel>
      </div>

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

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="More tools" title="Related Design Tools" />
        <nav aria-label="Related tools" className="mt-4 grid gap-3 text-sm font-semibold md:grid-cols-3">
          <Link href="/color-converter" className="hover:underline">Color Converter</Link>
          <Link href="/gradient-generator" className="hover:underline">Gradient Generator</Link>
          <Link href="/screen-reader-simulator" className="hover:underline">Screen Reader Simulator</Link>
        </nav>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Terms" title="Color Contrast Glossary" />
        <dl className="mt-4 grid gap-4 text-sm leading-7 text-[var(--ink-700)] md:grid-cols-2">
          {glossary.map(([term, definition]) => (
            <div key={term}>
              <dt className="font-semibold text-[var(--ink-900)]">{term}</dt>
              <dd>{definition}</dd>
            </div>
          ))}
        </dl>
      </ToolPanel>

      <ToolPanel className="lg:col-span-2">
        <PanelHeader eyebrow="Sources" title="WCAG References" />
        <ul className="mt-4 space-y-3 text-sm">
          {references.map(([label, href]) => (
            <li key={href}><a href={href} className="font-semibold underline-offset-4 hover:underline">{label}</a></li>
          ))}
        </ul>
      </ToolPanel>

      <div className="lg:col-span-2">
        <EducationalDisclaimerCard type="educational">
          <p>
            Use these results when choosing text and background colors. For an accessibility
            review, test the colors in the final interface at their actual sizes and weights
            and check any other criteria that apply.
          </p>
        </EducationalDisclaimerCard>
      </div>
    </ToolPage>
  )
}
