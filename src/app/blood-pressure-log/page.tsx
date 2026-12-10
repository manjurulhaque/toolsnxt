import type { Metadata } from "next"
import Link from "next/link"
import { EducationalDisclaimerCard, PanelHeader, ToolIntro, ToolPage, ToolPanel } from "@/components/tool-page"
import { SITE_NAME, SITE_URL } from "@/lib/site"
import { BloodPressureLogTool } from "./blood-pressure-log-tool"

const pagePath = "/blood-pressure-log"
const pageUrl = `${SITE_URL}${pagePath}`
const toolName = "Blood Pressure Log"
const title = "Blood Pressure Log | Track Home Readings & Print a Summary"
const description =
  "Record systolic and diastolic blood pressure, pulse, and notes. See seven-day averages and trends, then print a summary of your home readings."

const references = [
  ["American Heart Association home blood pressure monitoring guide", "https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/monitoring-your-blood-pressure-at-home"],
  ["American Heart Association printable blood pressure log", "https://www.heart.org/-/media/Files/Health-Topics/High-Blood-Pressure/My-Blood-Pressure-Log.pdf"],
]

const faqs = [
  {
    question: "Can I save two readings taken close together?",
    answer: "Yes. Add both readings separately at the times they were taken. The log keeps both entries even if they have the same timestamp.",
  },
  {
    question: "What if my monitor does not show pulse?",
    answer: "Leave Pulse blank. The pressure readings still count toward the pressure average, and the pulse average uses only entries with a pulse value.",
  },
  {
    question: "Will the log be available on another device?",
    answer: "Readings are stored in the current browser profile. They can disappear if you clear site data or close a private browsing session. Use the printable summary to keep a separate copy.",
  },
  {
    question: "Which readings are included in the printout?",
    answer: "The report includes seven-day averages when available and the full saved history, including any notes.",
  },
]

const glossary = [
  ["Systolic pressure", "The upper number, which measures pressure when the heart contracts."],
  ["Diastolic pressure", "The lower number, which measures pressure between heartbeats."],
  ["mmHg", "Millimeters of mercury, the unit used for blood pressure."],
  ["bpm", "Beats per minute, the unit used for pulse."],
]

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      name: title,
      description,
      url: pageUrl,
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
      mainEntity: { "@id": `${pageUrl}#app` },
    },
    {
      "@type": "WebApplication",
      "@id": `${pageUrl}#app`,
      name: toolName,
      description,
      url: pageUrl,
      applicationCategory: "HealthApplication",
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

export default function BloodPressureLogPage() {
  return (
    <ToolPage columns="wide-output">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ToolPanel className="lg:col-span-2">
        <ToolIntro eyebrow="Health tool" title={toolName}>
          Record home blood pressure readings, review seven-day averages, and print a summary to bring
          to an appointment. Your readings are stored in this browser.
        </ToolIntro>
      </ToolPanel>
      <BloodPressureLogTool />

      <section aria-label="Blood Pressure Log guide" className="space-y-6 lg:col-span-2">
        <ToolPanel>
          <PanelHeader eyebrow="Guide" title="What Is a Blood Pressure Log?" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            A blood pressure log keeps the numbers from a home monitor alongside the date and time
            they were taken. A series of readings gives you and your clinician more context than
            a single measurement.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Method" title="How the Log Works" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            The log saves each entry in your browser and shows the newest readings first. Use Edit
            to fix a mistake, Remove to delete one entry, or Clear log to remove the saved readings
            from this browser.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Inputs" title="What to Record With Each Reading" />
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
            <li>Enter the date and time you took the reading, along with the upper and lower numbers in mmHg.</li>
            <li>Enter pulse in beats per minute if your monitor shows it.</li>
            <li>Use notes for context you want to remember, such as which arm you used.</li>
          </ul>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Calculation" title="How Seven-Day Averages Are Calculated" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            The summary includes today and the six previous calendar days in your browser’s time zone.
            Systolic and diastolic averages use all readings in that period, with each reading counting
            once. The pulse average uses only recorded pulses. Days without readings leave gaps in the chart.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Example" title="Example Blood Pressure Log Entry" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            For example, if you save readings of 120/78 and 126/82 mmHg on the same morning, that day’s
            averages are 123 mmHg systolic and 80 mmHg diastolic. The history keeps both original measurements.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Use" title="How to Use the Blood Pressure Log" />
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
            <li>Measure your blood pressure with your home monitor and enter the numbers it shows.</li>
            <li>Confirm when you took the reading and add optional pulse or notes.</li>
            <li>Save the entry. Review the seven-day chart and the individual readings in your history.</li>
            <li>Select <strong>Print summary</strong> to print the report or save it as a PDF in your browser’s print dialog.</li>
          </ol>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Results" title="Understanding the Trend and Printout" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            The chart plots one average systolic and one average diastolic value per day with readings.
            When a point looks different from nearby days, the history lets you review the readings and
            notes behind it. The printout shows your weekly averages and the full reading history.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Practical Notes" title="Benefits, Limitations, and Accuracy Tips" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            Recording readings close to the time you take them makes the log easier to review. Follow
            your clinician’s measurement schedule and use the same technique each time. The American
            Heart Association’s home monitoring guide covers cuff fit, positioning, and repeat readings.
            The log summarizes the numbers you enter for review with your healthcare professional.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Mistakes" title="Common Mistakes to Avoid" />
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
            <li>Check that the top number is in the systolic field and the bottom number is in the diastolic field.</li>
            <li>For an older reading, change the default timestamp to the time on your monitor or notes.</li>
            <li>Save duplicate-looking measurements as separate entries when they came from separate cuff readings.</li>
          </ul>
        </ToolPanel>

        <ToolPanel>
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
          <PanelHeader eyebrow="More Tools" title="Related Health Tools" />
          <nav aria-label="Related tools" className="mt-4 grid gap-3 text-sm font-semibold md:grid-cols-3">
            <Link href="/bmi-calculator" className="hover:underline">BMI Calculator</Link>
            <Link href="/body-weight-calculator" className="hover:underline">Body Weight Calculator</Link>
            <Link href="/sleep-time-calculator" className="hover:underline">Sleep Calculator</Link>
          </nav>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Glossary" title="Blood Pressure Terms" />
          <dl className="mt-4 grid gap-4 text-sm leading-7 text-[var(--ink-700)] md:grid-cols-2">
            {glossary.map(([term, definition]) => (
              <div key={term}><dt className="font-semibold">{term}</dt><dd>{definition}</dd></div>
            ))}
          </dl>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Sources" title="References" />
          <ul className="mt-4 space-y-2 text-sm leading-7">
            {references.map(([label, href]) => (
              <li key={href}><a href={href} className="font-semibold underline-offset-4 hover:underline">{label}</a></li>
            ))}
          </ul>
        </ToolPanel>

        <EducationalDisclaimerCard type="medical" badge="Reading log">
          <p>Share your readings with a qualified healthcare professional for interpretation. Follow the measurement schedule and treatment plan you agreed on with them.</p>
        </EducationalDisclaimerCard>
      </section>
    </ToolPage>
  )
}
