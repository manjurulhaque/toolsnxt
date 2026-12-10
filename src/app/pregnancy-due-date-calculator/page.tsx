import type { Metadata } from "next"
import Link from "next/link"
import { EducationalDisclaimerCard, PanelHeader, ToolIntro, ToolPage, ToolPanel } from "@/components/tool-page"
import { SITE_NAME, SITE_URL } from "@/lib/site"
import { maxCycleLength, minCycleLength } from "./pregnancy-dates"
import { PregnancyDueDateTool } from "./pregnancy-due-date-tool"

const pagePath = "/pregnancy-due-date-calculator"
const pageUrl = `${SITE_URL}${pagePath}`
const toolName = "Pregnancy Due Date Calculator"
const title = "Pregnancy Due Date Calculator | Estimate Your Due Date"
const description =
  "Estimate your pregnancy due date and current weeks and days using the first day of your last period and your usual cycle length."

const faqs = [
  {
    question: "What if I only remember when my last period ended?",
    answer: "The calculation needs the date bleeding began. If you are unsure of that date, ask your clinician or midwife about dating the pregnancy.",
  },
  {
    question: "Can I use this calculator if my periods are irregular?",
    answer: "The cycle adjustment assumes a regular cycle, so the estimate may be less reliable when your cycle varies. Your maternity team can use an early ultrasound to help date the pregnancy.",
  },
  {
    question: "What if my dating scan gives me a different due date?",
    answer: "Use the due date recorded by your maternity team. A first-trimester ultrasound is the most accurate method for establishing or confirming gestational age.",
  },
  {
    question: "Can I calculate a due date after IVF?",
    answer: "Ask your fertility or maternity team for the date based on the embryo's age and transfer date. This calculator uses menstrual dates.",
  },
]

const glossary = [
  ["LMP", "Last menstrual period. For this calculation, use the first day it began."],
  ["Cycle length", "The number of days from the first day of one period to the first day of the next."],
  ["EDD", "Estimated due date, the date corresponding to 40 weeks in the pregnancy estimate."],
  ["Gestational age", "How far along a pregnancy is, expressed in completed weeks and additional days."],
]

const references = [
  ["NHS pregnancy due date calculator and dating scan guidance", "https://www.nhs.uk/pregnancy/finding-out/due-date-calculator/"],
  ["NSW Health guideline for estimating a due date and adjusting for cycle length", "https://www.seslhd.health.nsw.gov.au/sites/default/files/documents/Estimating_%20Due_%20Date_1.pdf#page=4"],
  ["ACOG and SMFM guidance on methods for estimating the due date", "https://publications.smfm.org/publications/239-acog-committee-opinion-700-methods-for-estimating-the/"],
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

export default function PregnancyDueDateCalculatorPage() {
  return (
    <ToolPage columns="wide-output">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ToolPanel className="lg:col-span-2">
        <ToolIntro eyebrow="Health tool" title={toolName}>
          Enter the first day of your last period to estimate your due date and how many weeks and days
          pregnant you are. If your cycle is regular, you can adjust the estimate for your usual cycle length.
        </ToolIntro>
      </ToolPanel>
      <PregnancyDueDateTool />

      <section aria-label="Pregnancy due date guide" className="space-y-6 lg:col-span-2">
        <ToolPanel>
          <PanelHeader eyebrow="Guide" title="What Is a Pregnancy Due Date Estimate?" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            An estimated due date (EDD) marks 40 weeks of gestational age. It gives you a date to plan around,
            and your maternity team can confirm or revise it using your pregnancy history and a dating scan.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Use" title="How to Calculate Your Due Date From Your Last Period" />
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
            <li>Enter the date your last period started.</li>
            <li>If you have a regular cycle, enter your usual cycle length. Leave it blank for the standard 28-day estimate.</li>
            <li>Read the estimated due date and completed pregnancy weeks and days for today.</li>
          </ol>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Inputs" title="How to Count Your Cycle Length" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            Count the days between the start dates of two consecutive periods. For example, if one
            started on May 1 and the next on May 31, the cycle length was 30 days. The adjustment
            field accepts regular cycles from {minCycleLength} to {maxCycleLength} days.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Method" title="How the Due Date and Pregnancy Weeks Are Calculated" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            A 28-day cycle uses a due date 280 calendar days after the first day of the last period.
            For each day the cycle is longer than 28 days, the estimate moves one day later. For
            each day it is shorter, it moves one day earlier. The weeks and days count uses that
            adjusted due date as the 40-week point.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Example" title="Worked Due Date Example" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            If your last period started on May 1, 2026, a 28-day cycle gives an estimated due date
            of February 5, 2027. A regular 31-day cycle shifts the estimate three days later, to
            February 8, 2027.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Results" title="Understanding Completed Weeks and Days" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            A result of 8 completed weeks and 4 extra days is often written as 8+4. The calculator
            uses today’s date in your browser’s time zone. It displays pregnancy weeks and days
            from 0 weeks through 42 weeks and 0 days.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Limitations" title="When a Dating Scan Is More Helpful" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            A calendar estimate depends on knowing when your period started and how regularly your
            cycles occur. If your last period is uncertain, your cycles are irregular, or you conceived
            through fertility treatment, ask your care team how they dated the pregnancy.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Accuracy" title="Common Date Entry Mistakes" />
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
            <li>Use the date bleeding began for your last period.</li>
            <li>Enter the full cycle length by counting between two period start dates.</li>
            <li>Use the date your maternity team recorded when making plans for care.</li>
          </ul>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Privacy" title="Where Your Dates Are Stored" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            The calculation runs in this browser tab. Reset dates or reload the page to clear the inputs.
          </p>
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
          <PanelHeader eyebrow="More Tools" title="Related Health and Date Tools" />
          <nav aria-label="Related tools" className="mt-4 grid gap-3 text-sm font-semibold md:grid-cols-3">
            <Link href="/blood-pressure-log" className="hover:underline">Blood Pressure Log</Link>
            <Link href="/age-calculator" className="hover:underline">Age Calculator</Link>
            <Link href="/sleep-time-calculator" className="hover:underline">Sleep Calculator</Link>
          </nav>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Glossary" title="Pregnancy Dating Terms" />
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

        <EducationalDisclaimerCard type="medical">
          <p>Use this estimate for general planning. Your clinician or midwife can confirm the due date to use for prenatal care.</p>
        </EducationalDisclaimerCard>
      </section>
    </ToolPage>
  )
}
