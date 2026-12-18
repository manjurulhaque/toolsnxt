import type { Metadata } from "next"
import { FileTextIcon } from "@/components/icons"
import { RelatedTools } from "@/components/related-tools"
import { EducationalDisclaimerCard, PanelHeader, ToolPanel } from "@/components/tool-page"
import { Badge } from "@/components/ui/surface"
import { SITE_NAME, SITE_URL } from "@/lib/site"
import { ToolPageTemplate } from "@/templates/tool-page-template"
import { LoremIpsumGeneratorTool } from "./lorem-ipsum-generator-tool"

const pagePath = "/lorem-ipsum-generator"
const pageUrl = `${SITE_URL}${pagePath}`
const pageTitle = "Lorem Ipsum Generator | Placeholder Text Online"
const pageDescription =
  "Generate Lorem Ipsum placeholder words, sentences, or paragraphs online. Choose classic, product UI, or editorial word sets, set quantity, copy the text, or download a UTF-8 text file."

const faqs = [
  { question: "What is a Lorem Ipsum Generator?", answer: "A Lorem Ipsum Generator creates placeholder text for layouts, mockups, prototypes, content tests, and design reviews." },
  { question: "Which output modes are available?", answer: "This tool generates paragraphs, sentences, or words." },
  { question: "How many paragraphs or sentences can I generate?", answer: "The quantity is clamped to whole numbers from 1 to 50 for paragraph and sentence modes." },
  { question: "How many words can I generate?", answer: "Word mode supports whole-number quantities from 1 to 500." },
  { question: "Which word sets are available?", answer: "The available sets are Classic lorem, Product UI, and Editorial. Each uses the tool's built-in word list." },
  { question: "What does Start with lorem ipsum do?", answer: "For the Classic lorem word set, it places lorem ipsum at the beginning when the generated text has at least two words. It does not change the Product UI or Editorial lists." },
  { question: "Are the generated sentences grammatically meaningful?", answer: "No. The tool assembles placeholder words into sentence-like output for layout testing; it does not create researched, factual, or grammar-aware copy." },
  { question: "Does the generator create the same text every time?", answer: "Word output follows the implemented word-order rule for the selected quantity. Sentence and paragraph output use a random sentence length from 8 to 15 words, so it can differ between updates." },
  { question: "How many sentences are in a generated paragraph?", answer: "Paragraph mode creates three, four, or five sentences per paragraph in a repeating pattern." },
  { question: "Can I copy the generated text?", answer: "Yes. Use Copy Text to place the current output on the clipboard when browser permissions allow it." },
  { question: "Can I download the generated text?", answer: "Yes. Download saves the current output as lorem-ipsum.txt using a UTF-8 plain-text Blob." },
  { question: "What statistics does the tool show?", answer: "It displays word count, character count, sentence count, and paragraph count for the current output." },
  { question: "Does it include custom word lists?", answer: "No. The current implementation supports only its three built-in word sets." },
  { question: "Does it work on mobile?", answer: "Yes. It uses standard browser inputs, a select field, a checkbox, buttons, and a read-only text area." },
  { question: "Is the Lorem Ipsum Generator free?", answer: "Yes. This is a free browser-based placeholder text generator." },
  { question: "Is generated text uploaded to a server?", answer: "The generator runs in your browser and does not intentionally upload generated text." },
]

const jsonLd = [
  { "@context": "https://schema.org", "@type": "WebPage", name: pageTitle, description: pageDescription, url: pageUrl, isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL }, about: ["Lorem Ipsum Generator", "Placeholder Text", "Content Mockup" ] },
  { "@context": "https://schema.org", "@type": "WebApplication", name: "Lorem Ipsum Generator", applicationCategory: "UtilitiesApplication", operatingSystem: "Any", url: pageUrl, description: pageDescription, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, featureList: ["Paragraph, sentence, and word output", "Classic lorem word set", "Product UI word set", "Editorial word set", "Quantity controls", "Optional classic opening phrase", "Output statistics", "Copy text", "UTF-8 text download"] },
  { "@context": "https://schema.org", "@type": "SoftwareApplication", name: "Lorem Ipsum Generator", applicationCategory: "UtilitiesApplication", operatingSystem: "Any", url: pageUrl, description: pageDescription, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
  { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }, { "@type": "ListItem", position: 2, name: "Lorem Ipsum Generator", item: pageUrl }] },
  { "@context": "https://schema.org", "@type": "HowTo", name: "How to generate placeholder text", description: "Choose an output mode, word set, quantity, and opening phrase option, then copy or download the generated text.", step: [{ "@type": "HowToStep", name: "Choose output", text: "Select Paragraphs, Sentences, or Words." }, { "@type": "HowToStep", name: "Choose words", text: "Select Classic lorem, Product UI, or Editorial." }, { "@type": "HowToStep", name: "Set quantity", text: "Enter a supported whole-number quantity." }, { "@type": "HowToStep", name: "Export", text: "Review the generated output, then copy or download it." }] },
  { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })) },
]

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical: pagePath },
  openGraph: { title: pageTitle, description: pageDescription, url: pageUrl, siteName: SITE_NAME, type: "website" },
  twitter: { card: "summary", title: pageTitle, description: pageDescription },
}

export default function LoremIpsumGeneratorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ToolPageTemplate
        title="Lorem Ipsum Generator"
        category="Text tool"
        icon={<FileTextIcon />}
        description="Create placeholder words, sentences, or paragraphs for UI mockups, content tests, and design reviews. Choose the classic, product UI, or editorial word set, then copy or download the generated text for a non-production layout."
        headerActions={<Badge tone="success">100% In-Browser</Badge>}
        workspace={<LoremIpsumGeneratorTool />}
        workspaceId="lorem-generator-workspace"
        relatedTools={(
          <ToolPanel>
            <PanelHeader eyebrow="More Tools" title="Related Tools" />
            <RelatedTools toolId="lorem-ipsum-generator" labels={{ "word-character-counter": "Word & Character Counter" }} />
          </ToolPanel>
        )}
        instructions={(
          <ToolPanel><PanelHeader eyebrow="Workflow" title="How to Use the Lorem Ipsum Generator" /><ol className="mt-5 list-decimal space-y-3 pl-5 text-sm leading-7 text-mds-muted-foreground"><li>Select Paragraphs, Sentences, or Words.</li><li>Enter a quantity within the limit for that output mode.</li><li>Select a word set and choose whether eligible Classic lorem output begins with lorem ipsum.</li><li>Review the generated text and its statistics.</li><li>Copy the text or download it as lorem-ipsum.txt.</li></ol></ToolPanel>
        )}
        faq={(
          <ToolPanel><PanelHeader eyebrow="Questions" title="FAQ" /><div className="mt-6 grid gap-4">{faqs.map((faq) => <details key={faq.question} className="rounded-[1.1rem] border border-mds-border bg-mds-background p-4"><summary className="cursor-pointer font-semibold">{faq.question}</summary><p className="mt-3 text-sm leading-6 text-mds-muted-foreground">{faq.answer}</p></details>)}</div></ToolPanel>
        )}
      >
        <ToolPanel><PanelHeader eyebrow="Overview" title="What Is a Lorem Ipsum Generator?" /><div className="mt-5 space-y-4 text-sm leading-7 text-mds-muted-foreground"><p>A Lorem Ipsum Generator creates filler copy that helps teams evaluate visual hierarchy, spacing, component states, and text flow before final content is ready. It is useful for wireframes, prototypes, presentation mockups, interface demos, and editorial layout checks.</p><p>This page produces placeholder words, sentences, or paragraphs from one of three built-in word sets. It includes an optional classic opening phrase, current-output statistics, copy functionality, and a downloadable plain-text file.</p></div></ToolPanel>

        <ToolPanel><PanelHeader eyebrow="Features" title="Lorem Ipsum Generator Features" /><div className="mt-6 grid gap-4 md:grid-cols-2">{[["Three output modes", "Generate paragraphs, sentences, or individual words."], ["Three word sets", "Select Classic lorem, Product UI, or Editorial placeholder vocabulary."], ["Quantity limits", "Use 1–50 paragraphs or sentences, or 1–500 words."], ["Classic opening phrase", "Start Classic lorem output with lorem ipsum when eligible."], ["Generated text panel", "Read the current text in a labelled, read-only text area."], ["Output statistics", "Review current word, character, sentence, and paragraph counts."], ["Copy Text", "Copy the current placeholder output through the browser clipboard API."], ["Download", "Save the current output as a UTF-8 plain-text file named lorem-ipsum.txt."]].map(([title, text]) => <div key={title} className="rounded-[1.1rem] border border-mds-border bg-mds-background p-4"><h3 className="font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-mds-muted-foreground">{text}</p></div>)}</div></ToolPanel>

        <ToolPanel><PanelHeader eyebrow="Modes" title="Available Output Modes and Word Sets" /><div className="mt-6 grid gap-5 md:grid-cols-3 text-sm leading-7 text-mds-muted-foreground"><div><h3 className="font-semibold text-mds-foreground">Paragraphs</h3><p className="mt-2">Creates the selected number of paragraphs. Each paragraph contains three, four, or five generated sentences in a repeating pattern.</p></div><div><h3 className="font-semibold text-mds-foreground">Sentences</h3><p className="mt-2">Creates the selected number of generated sentences. Each sentence uses a random length from eight through fifteen words.</p></div><div><h3 className="font-semibold text-mds-foreground">Words</h3><p className="mt-2">Creates the selected number of words in a single space-separated output. Word mode is capped at 500 words.</p></div></div><div className="mt-6 grid gap-4 md:grid-cols-3 text-sm leading-7 text-mds-muted-foreground"><div><h3 className="font-semibold text-mds-foreground">Classic lorem</h3><p className="mt-2">Uses the page&apos;s built-in traditional lorem-style vocabulary and can begin with lorem ipsum.</p></div><div><h3 className="font-semibold text-mds-foreground">Product UI</h3><p className="mt-2">Uses product-oriented placeholder terms such as dashboard, workflow, metric, and customer.</p></div><div><h3 className="font-semibold text-mds-foreground">Editorial</h3><p className="mt-2">Uses editorial placeholder terms such as story, archive, chapter, journal, and passage.</p></div></div></ToolPanel>

        <ToolPanel><PanelHeader eyebrow="Method" title="How the Generator Works" /><div className="mt-5 space-y-4 text-sm leading-7 text-mds-muted-foreground"><p>The page uses the selected built-in word list and quantity to assemble the current output. In sentence and paragraph modes, the sentence length is selected from the implementation&apos;s eight-to-fifteen-word range. Paragraphs are separated by blank lines.</p><p>The tool is designed for placeholder content, not factual copy, translation, proofreading, spelling correction, accessibility copy, or final publishing. Review and replace placeholder text before sending, publishing, or presenting a finished product.</p></div></ToolPanel>

        <ToolPanel><PanelHeader eyebrow="Examples" title="Common Uses" /><div className="mt-6 grid gap-4 md:grid-cols-2">{[["Wireframes", "Fill content areas while testing layout, hierarchy, and component dimensions."], ["Product mockups", "Use Product UI words to create neutral example copy for dashboards and interface states."], ["Editorial layouts", "Use Editorial words while testing article cards, pull quotes, or publication templates."], ["Design review", "Populate a prototype with non-final copy so feedback can focus on the structure and flow."], ["Development fixtures", "Create temporary text for visual regression work or a component demonstration."]].map(([title, text]) => <div key={title} className="rounded-[1.1rem] border border-mds-border bg-mds-background p-4"><h3 className="font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-mds-muted-foreground">{text}</p></div>)}</div></ToolPanel>

        <div className="grid gap-6 lg:grid-cols-2"><ToolPanel><PanelHeader eyebrow="Advantages" title="Benefits" /><ul className="mt-5 list-disc space-y-3 pl-5 text-sm leading-7 text-mds-muted-foreground"><li>Creates layout-ready placeholder content quickly.</li><li>Supports compact word output and longer sentence or paragraph output.</li><li>Offers word sets suited to general, product, and editorial contexts.</li><li>Shows basic current-output statistics for sizing and review.</li><li>Copies or downloads the exact current text without extra dependencies.</li></ul></ToolPanel><ToolPanel><PanelHeader eyebrow="Boundaries" title="Limitations" /><ul className="mt-5 list-disc space-y-3 pl-5 text-sm leading-7 text-mds-muted-foreground"><li>Text is placeholder content and is not intended to be factual, meaningful, or publish-ready.</li><li>Only the three built-in word sets are available; custom lists and templates are not supported.</li><li>Sentence and paragraph mode can vary because sentence lengths use randomness.</li><li>Quantity limits are 50 for paragraphs/sentences and 500 for words.</li><li>Clipboard access can be unavailable where browser permissions or secure-context requirements prevent it.</li></ul></ToolPanel></div>

        <div className="grid gap-6 lg:grid-cols-2"><ToolPanel><PanelHeader eyebrow="Guidance" title="Tips for Best Results" /><ul className="mt-5 list-disc space-y-3 pl-5 text-sm leading-7 text-mds-muted-foreground"><li>Choose the output mode that matches the component or layout you are testing.</li><li>Use Product UI or Editorial vocabulary when a generic Latin-like list makes the mockup harder to assess.</li><li>Use realistic text lengths when testing truncation, wrapping, and responsive layouts.</li><li>Replace all placeholder content before publishing or shipping a product.</li><li>Keep a copy of the downloaded text when a review requires a stable sample.</li></ul></ToolPanel><ToolPanel><PanelHeader eyebrow="Avoid" title="Common Mistakes" /><ul className="mt-5 list-disc space-y-3 pl-5 text-sm leading-7 text-mds-muted-foreground"><li>Using placeholder text as final customer-facing content.</li><li>Assuming sentence output will be identical after every mode or setting change.</li><li>Expecting the opening-phrase option to alter Product UI or Editorial output.</li><li>Using a text count as a guarantee of visual fit across fonts and screen sizes.</li><li>Ignoring browser clipboard permissions when Copy Text is unavailable.</li></ul></ToolPanel></div>

        <ToolPanel><PanelHeader eyebrow="Terms" title="Glossary" /><div className="mt-6 grid gap-4 md:grid-cols-2">{[["Placeholder Text", "Temporary copy used to test a layout before final content is available."], ["Lorem Ipsum", "A conventional label for filler text used in design and typesetting workflows."], ["Paragraph", "A block of one or more sentences separated here by blank lines."], ["Sentence", "A generated group of words ending with a period in this implementation."], ["Word Set", "One of the page's fixed lists of available placeholder words."], ["Quantity", "The requested number of paragraphs, sentences, or words."], ["Character Count", "The current output string length reported by the tool."], ["Copy", "Writing the current output to the system clipboard through the browser."], ["Download", "Saving the current output as a plain-text file in the browser."], ["Mockup", "A visual representation of a design or interface before final production content."]].map(([term, definition]) => <div key={term}><h3 className="font-semibold">{term}</h3><p className="mt-1 text-sm leading-6 text-mds-muted-foreground">{definition}</p></div>)}</div></ToolPanel>

        <ToolPanel><PanelHeader eyebrow="Sources" title="References" /><ul className="mt-5 list-disc space-y-3 pl-5 text-sm leading-7 text-mds-muted-foreground"><li><a href="https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/textarea" className="font-semibold underline" rel="noopener noreferrer" target="_blank">MDN: &lt;textarea&gt;</a></li><li><a href="https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText" className="font-semibold underline" rel="noopener noreferrer" target="_blank">MDN: Clipboard.writeText()</a></li><li><a href="https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL_static" className="font-semibold underline" rel="noopener noreferrer" target="_blank">MDN: URL.createObjectURL()</a></li></ul></ToolPanel>

        <EducationalDisclaimerCard type="educational" headingLevel={2}>
          <p>
            This tool generates placeholder text from its implemented word sets and generation rules. Output is intended for design, testing, prototyping, and general productivity use. It is not a source of factual content, professional writing, legal text, accessibility copy, or publish-ready material.
          </p>
        </EducationalDisclaimerCard>
      </ToolPageTemplate>
    </>
  )
}
