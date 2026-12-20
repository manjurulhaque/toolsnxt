import type { Metadata } from "next"
import { PaletteIcon } from "@/components/icons"
import { RelatedTools } from "@/components/related-tools"
import { ToolPageTemplate } from "@/templates/tool-page-template"
import { EducationalDisclaimerCard, InfoBox, PanelHeader, ToolPanel } from "@/components/tool-page"
import { SITE_NAME, SITE_URL } from "@/lib/site"
import { getContrastRatio, parseHexColor } from "@/lib/colors"
import { ColorContrastCheckerTool } from "./color-contrast-checker-tool"

const pagePath = "/color-contrast-checker"
const pageUrl = `${SITE_URL}${pagePath}`
const toolName = "Color Contrast Checker"
const title = "Color Contrast Checker | WCAG 2.2 AA & AAA"
const description =
  "Check the contrast ratio between two HEX colors. Preview normal and large text, check WCAG 2.2 AA and AAA, and copy the color pair as CSS."

const minimumContrastReference = "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html"
const enhancedContrastReference = "https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html"
const relativeLuminanceReference = "https://www.w3.org/TR/WCAG22/#dfn-relative-luminance"
const nonTextContrastReference = "https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html"
const useOfColorReference = "https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html"

const references = [
  ["WCAG 2.2 contrast minimum (AA)", minimumContrastReference],
  ["WCAG 2.2 enhanced contrast (AAA)", enhancedContrastReference],
  ["W3C relative luminance definition", relativeLuminanceReference],
  ["WCAG 2.2 non-text contrast", "https://www.w3.org/TR/WCAG22/#non-text-contrast"],
  ["Understanding non-text contrast", nonTextContrastReference],
  ["Understanding use of color", useOfColorReference],
]

const glossary = [
  ["Foreground", "The color of the text being checked."],
  ["Background", "The color immediately behind that text."],
  ["Relative luminance", "A measure of brightness on a scale from 0 for black to 1 for white."],
  ["Contrast ratio", "A comparison of lighter and darker luminance, written as a ratio such as 4.5:1."],
  ["Large text", "For these WCAG contrast checks, text at 18 pt or larger, or bold text at 14 pt or larger."],
  ["Opaque color", "A color that fully covers the background it is painted over."],
  ["sRGB", "The color space used by the HEX inputs and relative luminance calculation."],
  ["Compositing", "Combining partially transparent colors with the layers behind them to obtain the final visible colors."],
]

const contrastExamples = [
  ["#000000", "#FFFFFF"],
  ["#595959", "#FFFFFF"],
  ["#767676", "#FFFFFF"],
  ["#777777", "#FFFFFF"],
  ["#FFFFFF", "#808080"],
  ["#A0A0A0", "#FFFFFF"],
  ["#070707", "#777777"],
  ["#315478", "#F5F1E7"],
  ["#336699", "#336699"],
] as const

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
  {
    question: "What color values can I enter?",
    answer: "Enter three- or six-digit HEX values with or without the # prefix, or use the color pickers. Convert RGB, HSL, color names, or other formats to an opaque sRGB HEX color first. For a translucent color, use its final composited value.",
  },
  {
    question: "Does every heading qualify as large text?",
    answer: "Check its actual size and weight. The large-text thresholds apply from 24 CSS px at ordinary weight, or about 18.7 CSS px when bold. Use the normal-text thresholds for smaller headings and other smaller text.",
  },
  {
    question: "Can I use the checker to evaluate icons and control borders?",
    answer: "You can calculate their contrast against adjacent colors. WCAG 2.2 non-text contrast has a 3:1 requirement for applicable meaningful graphics and visual information used to identify controls or states. The displayed AA and AAA pass results in this tool are for text.",
  },
  {
    question: "Does passing the contrast checks establish WCAG conformance?",
    answer: "The results establish whether the selected opaque color pair reaches the listed text contrast thresholds. A complete review also evaluates the actual page, applicable exceptions, controls, interaction, content, and other WCAG success criteria.",
  },
  {
    question: "How can I improve the contrast of a failing color pair?",
    answer: "Try a darker foreground on a light surface or a lighter foreground on a dark surface. Adjust one color at a time, compare the new ratio, and retest every surface or interaction state that uses the changed color.",
  },
  {
    question: "What happens when copying the color pair fails?",
    answer: "The workspace displays the CSS declarations so you can select and copy them manually. You can also retry Copy color pair after allowing clipboard access in your browser.",
  },
  {
    question: "Can I check contrast without an internet connection?",
    answer: "The calculation runs locally in your browser. Once the app has cached the checker and its resources, you can check colors offline. Copy your preferred pair before closing or reloading the page if you want to keep it.",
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
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ToolPageTemplate
        title={toolName}
        category="Design tool"
        description="Check the contrast between text and its background. Compare WCAG 2.2 AA and AAA results for normal and large text."
        icon={<PaletteIcon />}
        workspace={<ColorContrastCheckerTool />}
        workspaceId="color-contrast-workspace"
        relatedTools={
          <ToolPanel>
            <PanelHeader eyebrow="More tools" title="Related Design Tools" />
            <RelatedTools toolId="color-contrast-checker" />
          </ToolPanel>
        }
        instructions={
          <ToolPanel>
            <PanelHeader eyebrow="Workflow" title="How to Check Text Color Contrast" />
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-7 text-mds-muted-foreground">
              <li>Enter the text color as <strong>Foreground</strong> and the color behind it as <strong>Background</strong>.</li>
              <li>Enter valid HEX values or use the color pickers. The preview, ratio, and threshold results update as you edit.</li>
              <li>Use the preview to compare body text and headings, then read the WCAG result for the text size in your design.</li>
              <li>Adjust either color until it reaches the threshold you need. Select <strong>Copy color pair</strong> to copy the CSS declarations.</li>
              <li>Apply the chosen colors to the final design, then review other states and surfaces where the text appears.</li>
            </ol>
          </ToolPanel>
        }
        faq={
          <ToolPanel>
            <PanelHeader eyebrow="FAQ" title="Frequently Asked Questions" />
            <div className="mt-4 grid gap-3">
              {faqs.map(({ question, answer }) => (
                <details key={question} className="rounded-[1.2rem] border border-mds-border bg-mds-background p-4">
                  <summary className="cursor-pointer text-sm font-semibold">{question}</summary>
                  <p className="mt-3 text-sm leading-7 text-mds-muted-foreground">{answer}</p>
                </details>
              ))}
            </div>
          </ToolPanel>
        }
      >
        <ToolPanel>
          <PanelHeader eyebrow="Overview" title="What Is a Color Contrast Checker?" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            A color contrast checker measures how strongly text stands out from its background.
            Designers and developers can use it to compare candidate colors for labels, links,
            and headings before applying them to a website or app.
          </p>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            Contrast affects how easily readers can distinguish characters from their surroundings. A light gray description on white may be difficult to read,
            particularly for someone with low vision. Comparing the two color values helps you choose a more readable combination for that specific surface.
          </p>
        </ToolPanel>

        <ToolPanel>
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
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            HEX encodes red, green, and blue using the digits 0–9 and the letters A–F. Each full HEX color has two digits for each channel.
            For example, <code>#336699</code> has red 51, green 102, and blue 153 on the 0–255 scale.
            Use the Color Converter for other color formats. If your design uses opacity, calculate the final visible sRGB color before entering it.
            Invalid entries display an explanation and pause the preview and results until both colors are valid.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Method" title="What the Contrast Ratio Measures" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            The checker converts both HEX colors to sRGB channels and calculates their relative luminance.
            It divides the lighter luminance plus 0.05 by the darker luminance plus 0.05. Matching colors
            have a ratio of 1:1, while black on white has the maximum ratio of 21:1.
          </p>
          <div className="mt-mds-4 rounded-mds-md border border-mds-border bg-mds-background p-mds-4">
            <p className="text-mds-label font-semibold text-mds-foreground">Contrast ratio formula</p>
            <p className="mt-mds-2 font-mds-mono text-mds-body-sm leading-7 text-mds-foreground">(Lighter luminance + 0.05) ÷ (Darker luminance + 0.05)</p>
            <p className="mt-mds-2 text-mds-body-sm leading-7 text-mds-muted-foreground">
              Because the lighter color always goes in the numerator, swapping the two colors leaves the calculated ratio the same.
              Their appearance changes when the text and surface exchange colors.
            </p>
          </div>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Accuracy" title="Calculation Accuracy and Text Preview" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            The displayed ratio is rounded to two decimal places. The pass and fail checks use the
            full calculation. The preview uses 16 CSS px body text and a 24 CSS px heading.
            Check the typeface, weight, and size in your final layout as well, since thin strokes
            can look faint even when a color pair passes.
          </p>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            For example, <code>#070707</code> against <code>#777777</code> produces a ratio of approximately 4.4983:1.
            The display rounds it to two decimal places, while its AA normal-text result remains Fail. Use the actual pass and fail labels to interpret pairs near a threshold.
            See the <a href={minimumContrastReference} className="font-semibold text-mds-primary underline-offset-4 hover:underline">WCAG minimum contrast explanation</a> for the threshold and rendering guidance.
          </p>
        </ToolPanel>

        <ToolPanel>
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
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            The following pairs use the same contrast calculation as the workspace. The AA and AAA columns identify which text sizes meet their respective thresholds.
          </p>
          <div role="region" aria-label="Worked color contrast examples table" tabIndex={0} className="mt-mds-4 overflow-x-auto rounded-mds-md border border-mds-border">
            <table className="w-full min-w-96 whitespace-nowrap text-left text-mds-body-sm">
              <caption className="sr-only">Nine opaque sRGB color pairs, calculated contrast ratios, and passing text sizes</caption>
              <thead className="border-b border-mds-border bg-mds-secondary text-mds-secondary-foreground">
                <tr>
                  <th scope="col" className="px-mds-3 py-mds-2">Foreground</th>
                  <th scope="col" className="px-mds-3 py-mds-2">Background</th>
                  <th scope="col" className="px-mds-3 py-mds-2">Ratio</th>
                  <th scope="col" className="px-mds-3 py-mds-2">AA text</th>
                  <th scope="col" className="px-mds-3 py-mds-2">AAA text</th>
                </tr>
              </thead>
              <tbody>
                {contrastExamples.map(([foreground, background]) => {
                  const ratio = getContrastRatio(parseHexColor(foreground).color!, parseHexColor(background).color!)
                  return (
                    <tr key={`${foreground}-${background}`} className="border-b border-mds-border last:border-0">
                      <th scope="row" className="px-mds-3 py-mds-2 font-mds-mono font-medium">{foreground}</th>
                      <td className="px-mds-3 py-mds-2 font-mds-mono">{background}</td>
                      <td className="px-mds-3 py-mds-2 tabular-nums">{ratio.toFixed(2)}:1</td>
                      <td className="px-mds-3 py-mds-2">{ratio >= 4.5 ? "Both sizes" : ratio >= 3 ? "Large only" : "Neither"}</td>
                      <td className="px-mds-3 py-mds-2">{ratio >= 7 ? "Both sizes" : ratio >= 4.5 ? "Large only" : "Neither"}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            For instance, changing <code>#777777</code> text on white to <code>#767676</code> moves the pair above the AA normal-text threshold.
            A darker gray such as <code>#595959</code> provides more contrast. The result for identical blue colors illustrates the minimum possible ratio.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Features" title="Color Contrast Checker Features" />
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-mds-muted-foreground">
            <li>Paste HEX values or choose both colors with the browser color pickers.</li>
            <li>Swap foreground and background to compare light and dark treatments of the same pair.</li>
            <li>Copy the pair as CSS <code>color</code> and <code>background-color</code> declarations.</li>
            <li>Reset both fields to the starting colors to begin another comparison.</li>
          </ul>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            Copying produces two CSS declarations using normalized six-digit HEX values. For example, entering <code>#000</code> and <code>#fff</code> produces the following pair.
          </p>
          <pre className="mt-mds-4 wrap-anywhere whitespace-pre-wrap rounded-mds-md border border-mds-border bg-mds-background p-mds-4 font-mds-mono text-mds-body-sm text-mds-foreground"><code>{"color: #000000;\nbackground-color: #FFFFFF;"}</code></pre>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            Paste the declarations into the relevant CSS rule. If clipboard access fails, select the declarations shown in the workspace and copy them manually.
          </p>
        </ToolPanel>

        <ToolPanel>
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
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            Large text starts at 18 pt (24 CSS px), or 14 pt (about 18.7 CSS px) when bold.
            Use the normal-text result for smaller text, even when it appears in a heading.
          </p>
          <dl className="mt-mds-4 grid gap-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground sm:grid-cols-2">
            <div className="rounded-mds-md border border-mds-border bg-mds-background p-mds-4">
              <dt className="font-semibold text-mds-foreground">Normal text</dt>
              <dd className="mt-mds-2">Common body text at 16 CSS px, compact labels, and small button captions use the normal-text thresholds.</dd>
            </div>
            <div className="rounded-mds-md border border-mds-border bg-mds-background p-mds-4">
              <dt className="font-semibold text-mds-foreground">Large text</dt>
              <dd className="mt-mds-2">A 24 CSS px regular heading or a 20 CSS px bold heading meets the size condition. Check the actual rendered font, weight, and size.</dd>
            </div>
          </dl>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            WCAG 2.2 specifies text contrast in success criteria 1.4.3 and 1.4.6. Some content, including text within logos,
            decorative content and inactive controls, has exceptions. Evaluate the relevant criterion in the context of your page.
            See the <a href={minimumContrastReference} className="font-semibold text-mds-primary underline-offset-4 hover:underline">AA guidance</a> and <a href={enhancedContrastReference} className="font-semibold text-mds-primary underline-offset-4 hover:underline">AAA guidance</a>.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Color Science" title="sRGB and Relative Luminance" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            The checker interprets HEX values as sRGB. It linearizes the red, green, and blue channels
            before combining them into a luminance value. Green carries the most weight in that
            calculation, so changing different channels by the same amount can affect contrast differently.
          </p>
          <ol className="mt-mds-4 list-decimal space-y-mds-3 ps-mds-5 text-mds-body-sm leading-7 text-mds-muted-foreground">
            <li>Divide each red, green, and blue channel value by 255 to obtain a normalized sRGB value <code>c</code>.</li>
            <li>Convert each normalized value to linear light using <code>c / 12.92</code> for values up to 0.04045 and <code>((c + 0.055) / 1.055) ** 2.4</code> for larger values.</li>
            <li>Calculate luminance from the converted channels using <code>0.2126 × R + 0.7152 × G + 0.0722 × B</code>.</li>
            <li>Use the lighter and darker luminances in the contrast ratio formula.</li>
          </ol>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            For white against <code>#808080</code>, the white luminance is 1 and the gray luminance is approximately 0.21586.
            The ratio is approximately (1 + 0.05) ÷ (0.21586 + 0.05) = 3.95:1. This meets AA for large text.
            The calculation follows the <a href={relativeLuminanceReference} className="font-semibold text-mds-primary underline-offset-4 hover:underline">W3C relative luminance definition</a>.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Practical workflow" title="Improving Contrast in a Real Interface" />
          <ol className="mt-mds-4 list-decimal space-y-mds-3 ps-mds-5 text-mds-body-sm leading-7 text-mds-muted-foreground">
            <li><strong className="text-mds-foreground">Identify the pair.</strong> Inspect the text color and immediate background in your design or browser developer tools.</li>
            <li><strong className="text-mds-foreground">Select the target.</strong> Use the relevant text size and weight to choose a minimum ratio for the required WCAG level.</li>
            <li><strong className="text-mds-foreground">Adjust the colors.</strong> Darken foreground text on a light surface or lighten it on a dark surface. Compare the ratio after each change.</li>
            <li><strong className="text-mds-foreground">Allow a margin.</strong> Choose a pair with room above the target where possible, especially for thin typefaces and small controls.</li>
            <li><strong className="text-mds-foreground">Review related states.</strong> Repeat the check on hover, focus, selected, error, and other applicable states and in both light and dark themes.</li>
          </ol>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            When text sits over a photo or gradient, check the underlying colors across the text area, including where the contrast is weakest.
            A consistent background or an appropriately chosen overlay may help establish sufficient contrast throughout that area.
            If text or its background has transparency, use the final composited colors. Determine the text color and background from the computed styles, accounting for any transparency.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Accessibility" title="Non-Text Contrast and Meaningful Color" />
          <p className="mt-mds-4 text-mds-body-sm leading-7 text-mds-muted-foreground">
            WCAG 2.2 success criterion 1.4.11 calls for at least 3:1 contrast against adjacent colors for applicable visual information identifying controls or their states and for meaningful graphical details.
            For example, check an essential input boundary against the surrounding surface or an icon needed to identify an action against its background.
            A pair of opaque colors can be checked here, with the ratio compared to that threshold in the context of the component. See the <a href={nonTextContrastReference} className="font-semibold text-mds-primary underline-offset-4 hover:underline">non-text contrast guidance</a> for applicability and exceptions.
          </p>
          <div className="mt-mds-4 rounded-mds-md border border-mds-information-border bg-mds-information-subtle p-mds-4 text-mds-information-text">
            <p className="text-mds-label font-semibold">Provide meaning through text or shape as well as color.</p>
            <p className="mt-mds-2 text-mds-body-sm leading-7">
              Include descriptive error messages, selection indicators or other visible cues alongside color changes. WCAG 2.2 criterion 1.4.1 addresses information conveyed through color.
              Review the <a href={useOfColorReference} className="font-semibold underline-offset-4 underline">use of color guidance</a> when designing these states.
            </p>
          </div>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Applications" title="Common Use Cases" />
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-mds-muted-foreground">
            <li><strong>Design systems.</strong> Document which text and background tokens can be paired for small labels and body copy.</li>
            <li><strong>Light and dark themes.</strong> Check each theme’s actual color values, including secondary text on cards and dialogs.</li>
            <li><strong>Forms and buttons.</strong> Check text labels, help messages, and errors on the surfaces where they appear.</li>
          </ul>
        </ToolPanel>

        <div className="grid gap-6 md:grid-cols-2">
          <ToolPanel>
            <PanelHeader eyebrow="Advantages" title="Benefits" />
            <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
              Live results make it easy to compare candidate colors and keep a verified pair together
              when you hand off CSS. The check runs locally in your browser.
            </p>
          </ToolPanel>
          <ToolPanel>
            <PanelHeader eyebrow="Boundaries" title="Limitations" />
            <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
              Each check covers one pair of opaque sRGB colors. A full accessibility review also checks
              the final page, including non-text elements such as control outlines and meaningful graphics.
            </p>
          </ToolPanel>
          <ToolPanel>
            <PanelHeader eyebrow="Guidance" title="Tips for Best Results" />
            <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
              Use the rendered text and background colors from the final page. Check default, hover,
              and other states that change either color. Leave room above the threshold for thin type.
            </p>
          </ToolPanel>
          <ToolPanel>
            <PanelHeader eyebrow="Avoid" title="Common Mistakes" />
            <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
              A brand color can pass on a white page and fail on a tinted card. Check every surface
              that uses it. When a background varies across an image or gradient, sample multiple
              points behind the text instead of testing an average color.
            </p>
          </ToolPanel>
        </div>

        <ToolPanel>
          <PanelHeader eyebrow="Terms" title="Color Contrast Glossary" />
          <dl className="mt-4 grid gap-4 text-sm leading-7 text-mds-muted-foreground md:grid-cols-2">
            {glossary.map(([term, definition]) => (
              <div key={term}>
                <dt className="font-semibold text-mds-foreground">{term}</dt>
                <dd>{definition}</dd>
              </div>
            ))}
          </dl>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Sources" title="WCAG References" />
          <ul className="mt-4 space-y-3 text-sm">
            {references.map(([label, href]) => (
              <li key={href}><a href={href} className="font-semibold underline-offset-4 hover:underline">{label}</a></li>
            ))}
          </ul>
        </ToolPanel>

        <EducationalDisclaimerCard type="educational" headingLevel={2}>
          <p>
            Use these results when choosing text and background colors. For an accessibility
            review, test the colors in the final interface at their actual sizes and weights
            and check any other criteria that apply.
          </p>
        </EducationalDisclaimerCard>
      </ToolPageTemplate>
    </>
  )
}
