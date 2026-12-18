import type { Metadata } from "next"
import { CalendarIcon } from "@/components/icons"
import { RelatedTools } from "@/components/related-tools"
import { EducationalDisclaimerCard, PanelHeader, ToolPanel } from "@/components/tool-page"
import { SITE_NAME, SITE_URL } from "@/lib/site"
import { ToolPageTemplate } from "@/templates/tool-page-template"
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
    question: "Why are pregnancy weeks counted from before conception?",
    answer: "Standard pregnancy dating starts on the first day of the last period. In a typical 28-day cycle, ovulation occurs about two weeks later, so gestational age starts earlier than the time since conception.",
  },
  {
    question: "Why is a due date shown without pregnancy weeks and days?",
    answer: "The calculator shows weeks and days from 0 weeks through 42 weeks and 0 days. If the cycle adjustment puts the starting date after today or the estimate falls beyond that window, it shows the estimated due date by itself.",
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

const examples = [
  { cycle: 25, dueDate: "February 2, 2027", age: "9 weeks, 3 days" },
  { cycle: 28, dueDate: "February 5, 2027", age: "9 weeks, 0 days" },
  { cycle: 31, dueDate: "February 8, 2027", age: "8 weeks, 4 days" },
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
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ToolPageTemplate
        title={toolName}
        category="Health tool"
        description="Enter the first day of your last period to estimate your due date and how many weeks and days pregnant you are. If your cycle is regular, you can adjust the estimate for your usual cycle length."
        icon={<CalendarIcon />}
        workspace={<PregnancyDueDateTool />}
        workspaceId="pregnancy-due-date-workspace"
        relatedTools={
          <ToolPanel>
            <PanelHeader eyebrow="More Tools" title="Related Health and Date Tools" />
            <RelatedTools toolId="pregnancy-due-date-calculator" labels={{ "sleep-time-calculator": "Sleep Calculator" }} />
          </ToolPanel>
        }
        instructions={
          <ToolPanel>
            <PanelHeader eyebrow="Use" title="How to Calculate Your Due Date From Your Last Period" />
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-7 text-mds-muted-foreground">
              <li>Enter the first day of your last period.</li>
              <li>Enter your usual cycle length if your periods are regular. A blank field uses 28 days.</li>
              <li>Read the estimated due date and pregnancy age for today.</li>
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
          <PanelHeader eyebrow="Guide" title="What Your Estimated Due Date Means" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            Your estimated due date (EDD) is the day you reach 40 weeks in the pregnancy estimate.
            Birth can happen before or after that date. Use the date recorded by your maternity team for prenatal care.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Inputs" title="How to Count Your Cycle Length" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            Measure the gap between the start of one period and the start of the next. If your periods
            started on May 1 and May 31, that cycle lasted 30 days. The calculator adjusts the estimate
            for regular cycles of {minCycleLength}–{maxCycleLength} days.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Method" title="How Cycle Length Changes the Due Date" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            The standard estimate adds 280 calendar days to the date your last period started.
            Each day above a 28-day cycle moves the estimate one day later, and each day below 28
            moves it one day earlier. The calculator uses that adjusted date as the 40-week point
            when working out how far along you are.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Example" title="Due Date Examples for Shorter and Longer Cycles" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            These examples all use May 1, 2026, as the first day of the last period. Pregnancy age
            is shown as of July 3, 2026.
          </p>
          <div role="region" aria-label="Due date examples table" tabIndex={0} className="mt-mds-3 overflow-x-auto rounded-mds-md border border-mds-border">
            <table className="w-full min-w-96 text-left text-mds-body-sm">
              <caption className="sr-only">Comparison of due dates and pregnancy ages for 25-, 28-, and 31-day cycles</caption>
              <thead className="border-b border-mds-border bg-mds-secondary text-mds-secondary-foreground">
                <tr>
                  <th scope="col" className="px-mds-3 py-mds-2">Cycle length</th>
                  <th scope="col" className="px-mds-3 py-mds-2">Estimated due date</th>
                  <th scope="col" className="px-mds-3 py-mds-2">Pregnancy age</th>
                </tr>
              </thead>
              <tbody>
                {examples.map(({ cycle, dueDate, age }) => (
                  <tr key={cycle} className="border-b border-mds-border last:border-0">
                    <th scope="row" className="px-mds-3 py-mds-2 font-medium">{cycle} days</th>
                    <td className="px-mds-3 py-mds-2">{dueDate}</td>
                    <td className="px-mds-3 py-mds-2">{age}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Results" title="How to Read Pregnancy Weeks and Days" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            If you see 8 completed weeks and 4 extra days, you are four days into the ninth week
            by this estimate. Your maternity team may write that as <strong>8+4</strong>. The result
            uses today’s date in your browser’s time zone.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Limitations" title="When a Dating Scan Is More Helpful" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            A calendar estimate depends on a reliable period start date and a regular cycle.
            If either is uncertain, your maternity team can use an early ultrasound to help date
            the pregnancy. After fertility treatment, use the date provided by your care team.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Accuracy" title="Common Date Entry Mistakes" />
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-mds-muted-foreground">
            <li>Use the date your last period started. If you only remember when it ended, ask your clinician or midwife for help with dating.</li>
            <li>Count the full cycle from one period start to the next, including the days between periods.</li>
          </ul>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Privacy" title="Your Dates Stay in This Tab" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            The estimate is calculated in your browser. Select <strong>Reset dates</strong> or reload the page to clear the inputs.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Glossary" title="Pregnancy Dating Terms" />
          <dl className="mt-4 grid gap-4 text-sm leading-7 text-mds-muted-foreground md:grid-cols-2">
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

        <EducationalDisclaimerCard type="medical" headingLevel={2}>
          <p>Use this estimate for general planning. Your clinician or midwife can confirm the due date to use for prenatal care.</p>
        </EducationalDisclaimerCard>
      </ToolPageTemplate>
    </>
  )
}
