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
    question: "Why is my seven-day summary empty when I have saved readings?",
    answer: "The summary starts six calendar days before today. Older entries stay in Saved readings and appear in the printout.",
  },
  {
    question: "How do I correct a reading I already saved?",
    answer: "Select Edit next to the reading, correct the value or timestamp, then select Save changes. The history and averages update automatically.",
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
            A blood pressure log records readings from your home monitor alongside the date and time.
            You can review changes over several days and bring the individual measurements to a healthcare appointment.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Use" title="How to Log a Home Blood Pressure Reading" />
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
            <li>Set the date and time to when you took the reading.</li>
            <li>Enter the top number in <strong>Systolic</strong> and the bottom number in <strong>Diastolic</strong>. Both use mmHg.</li>
            <li>Add pulse and notes if you have them, then select <strong>Save reading</strong>.</li>
            <li>Find the entry under <strong>Saved readings</strong>. The newest measurements appear first.</li>
          </ol>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Inputs" title="What to Record Alongside Your Blood Pressure" />
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
            <li><strong>Pulse.</strong> If the monitor shows a pulse, record it in beats per minute.</li>
            <li><strong>Notes.</strong> Add details you may want to discuss later, such as which arm you used.</li>
            <li><strong>Repeat readings.</strong> If you take a second measurement, save it as a separate entry.</li>
          </ul>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Calculation" title="How Seven-Day Averages Are Calculated" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            The summary covers today and the previous six calendar days in your browser’s time zone.
            It averages systolic and diastolic pressure separately, giving every reading in that
            period equal weight. Average pulse uses only entries where you recorded a pulse.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Results" title="How to Read the Blood Pressure Trend Chart" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            Each date has one systolic point and one diastolic point, calculated from that day’s
            readings. A gap means you entered no reading for that day. If a point catches your eye,
            check the individual values and notes for that date under <strong>Saved readings</strong>.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Example" title="Daily vs. Seven-Day Average Example" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            Suppose you log 120/78 and 126/82 mmHg on Monday, then 132/88 mmHg on Tuesday.
            Monday’s chart points are 123 and 80, and Tuesday’s are 132 and 88. If those are your only
            readings in the seven-day window, the summary shows 126/82.7 mmHg because it averages
            all three measurements individually.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Print" title="Print Your Blood Pressure Log or Save It as a PDF" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            Select <strong>Print summary</strong>, then choose a printer or <strong>Save as PDF</strong>
            {" "}if your browser offers it. The report includes available seven-day averages, the time
            zone used, and your full saved history with notes.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Storage" title="Where Your Readings Are Saved" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            Your readings are stored in the current browser profile. Clearing site data or closing
            a private browsing session can erase them. If browser storage is unavailable, the log
            shows a notice and holds new entries in the current tab. Use the printout to keep a copy.
            Select <strong>Remove</strong> beside one entry or <strong>Clear log</strong> to delete the full history.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Practical Notes" title="Tips for Consistent Home Measurements" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            Follow the measurement schedule you agreed on with your clinician. Use a cuff that fits,
            sit quietly before measuring, and support your arm at heart level. The American Heart
            Association guide below explains cuff placement and repeat measurements.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Accuracy" title="Common Logging Mistakes" />
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
            <li>When adding an older reading, replace the prefilled time with the time you measured it.</li>
            <li>Copy the numbers shown by the cuff. The log calculates averages from individual readings.</li>
            <li>Leave optional fields blank if you did not record them.</li>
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
            <Link href="/target-heart-rate-calculator" className="hover:underline">Target Heart Rate Calculator</Link>
            <Link href="/pregnancy-due-date-calculator" className="hover:underline">Pregnancy Due Date Calculator</Link>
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
