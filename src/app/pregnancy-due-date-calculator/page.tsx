import type { Metadata } from "next"
import { CalendarIcon } from "@/components/icons"
import { RelatedTools } from "@/components/related-tools"
import { EducationalDisclaimerCard, PanelHeader, ToolPanel } from "@/components/tool-page"
import { SITE_NAME, SITE_URL } from "@/lib/site"
import { ToolPageTemplate } from "@/templates/tool-page-template"
import { calculatePregnancyDates, maxCycleLength, minCycleLength } from "./pregnancy-dates"
import { PregnancyDueDateTool } from "./pregnancy-due-date-tool"

const pagePath = "/pregnancy-due-date-calculator"
const pageUrl = `${SITE_URL}${pagePath}`
const toolName = "Pregnancy Due Date Calculator"
const title = "Pregnancy Due Date Calculator | Estimate Your Due Date"
const description =
  "Estimate your pregnancy due date and current weeks and days using the first day of your last period and your usual cycle length."

const antenatalCareReference = "https://www.nhs.uk/pregnancy/your-pregnancy-care/your-antenatal-care-and-appointments/"
const ultrasoundReference = "https://www.nhs.uk/pregnancy/your-pregnancy-care/12-week-scan/"
const symptomReference = "https://www.nhs.uk/pregnancy/common-symptoms/pregnancy-symptoms-you-need-to-get-help-for/"
const bleedingReference = "https://www.nhs.uk/pregnancy/common-symptoms/vaginal-bleeding/"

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
  {
    question: "What happens if I leave the cycle-length field blank?",
    answer: "The calculator uses 28 days and adds 280 days to the first day of your last period. If you know your usual regular cycle length, entering it adjusts the estimate accordingly.",
  },
  {
    question: "Can I use the calculator if my periods are irregular?",
    answer: "An uncertain period date or irregular cycle makes menstrual dating less reliable. Ask your clinician or midwife to help establish your gestational age and due date, including with an early ultrasound when appropriate.",
  },
  {
    question: "Will my estimated due date change every day?",
    answer: "The due date is calculated from your period date and cycle length. It stays the same while those inputs stay the same. The weeks, days and countdown update with the current local calendar date.",
  },
  {
    question: "Can this calculator confirm that I am pregnant?",
    answer: "The result is a calendar estimate based on the dates you supply. A pregnancy test and appropriate medical care can help establish and assess a pregnancy.",
  },
  {
    question: "Can I use the due date calculator offline?",
    answer: "Once the website has completed its offline setup, the calculator can perform the same date calculation without a network connection. Reset dates clears your entered period and cycle information.",
  },
]

const exampleDate = "2026-05-01"
const exampleAsOfDate = "2026-07-03"
const exampleDateFormatter = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" })
const examples = [21, 24, 25, 26, 28, 30, 31, 32, 35].map((cycle) => ({
  cycle,
  estimate: calculatePregnancyDates(exampleDate, String(cycle), exampleAsOfDate).estimate,
}))

const glossary = [
  ["LMP", "Last menstrual period. For this calculation, use the first day it began."],
  ["Cycle length", "The number of days from the first day of one period to the first day of the next."],
  ["EDD", "Estimated due date, the date corresponding to 40 weeks in the pregnancy estimate."],
  ["Gestational age", "How far along a pregnancy is, expressed in completed weeks and additional days."],
  ["Dating scan", "An ultrasound assessment that helps the maternity team establish or confirm how far along the pregnancy is."],
  ["Antenatal care", "Care provided by healthcare professionals during pregnancy, also called prenatal care."],
]

const references = [
  ["NHS pregnancy due date calculator and dating scan guidance", "https://www.nhs.uk/pregnancy/finding-out/due-date-calculator/"],
  ["NSW Health guideline for estimating a due date and adjusting for cycle length", "https://www.seslhd.health.nsw.gov.au/sites/default/files/documents/Estimating_%20Due_%20Date_1.pdf#page=4"],
  ["ACOG and SMFM guidance on methods for estimating the due date", "https://publications.smfm.org/publications/239-acog-committee-opinion-700-methods-for-estimating-the/"],
  ["NHS guide to the menstrual cycle", "https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/"],
  ["NHS guidance on taking a pregnancy test", "https://www.nhs.uk/pregnancy/trying-for-a-baby/doing-a-pregnancy-test/"],
  ["NHS antenatal care and appointment guidance", antenatalCareReference],
  ["NHS information about the dating ultrasound", ultrasoundReference],
  ["NHS guidance on pregnancy symptoms that need medical attention", symptomReference],
  ["NHS advice about vaginal bleeding during pregnancy", bleedingReference],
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
              <li>Check that the date is today or earlier and that a supplied cycle length is a whole number from {minCycleLength} to {maxCycleLength} days.</li>
              <li>Read the estimated due date and pregnancy age for today.</li>
              <li>Review the completed weeks, extra days and days remaining or past the estimated date, when available. Use Reset dates to clear the calculation.</li>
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
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            A due date provides a calendar reference for understanding pregnancy progress and discussing the timing of
            appointments with your care team. The first day of your last menstrual period is the starting point for the
            usual dating convention. The NHS describes a typical pregnancy duration of about 37 to 42 weeks from that date.
          </p>
          <dl className="mt-mds-4 grid gap-mds-3 md:grid-cols-3">
            {[
              ["Estimated due date", "The calendar date corresponding to 40 weeks using the entered period and regular cycle length."],
              ["Pregnancy age", "The number of completed weeks and additional days since the estimated start of pregnancy dating."],
              ["Days remaining", "The calendar-day difference between your current local date and the estimated due date, when pregnancy age is available."],
            ].map(([label, detail]) => (
              <div key={label} className="rounded-mds-md border border-mds-border bg-mds-background p-mds-4">
                <dt className="text-mds-label text-mds-foreground">{label}</dt>
                <dd className="mt-mds-2 text-mds-body-sm leading-6 text-mds-muted-foreground">{detail}</dd>
              </div>
            ))}
          </dl>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Inputs" title="How to Count Your Cycle Length" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            Measure the gap between the start of one period and the start of the next. If your periods
            started on May 1 and May 31, that cycle lasted 30 days. The calculator adjusts the estimate
            for regular cycles of {minCycleLength}–{maxCycleLength} days.
          </p>
          <div className="mt-mds-4 rounded-mds-md border border-mds-border bg-mds-background p-mds-4">
            <h3 className="text-mds-label">Example of counting two regular cycles</h3>
            <dl className="mt-mds-3 grid gap-mds-3 sm:grid-cols-2">
              <div><dt className="text-mds-label">June 1 to June 29</dt><dd className="mt-mds-1 text-mds-body-sm text-mds-muted-foreground">28 calendar days between period start dates.</dd></div>
              <div><dt className="text-mds-label">June 29 to July 27</dt><dd className="mt-mds-1 text-mds-body-sm text-mds-muted-foreground">Another 28-day cycle.</dd></div>
            </dl>
            <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
              Use your usual cycle length when the recorded cycles follow a regular pattern. The cycle includes the days of
              bleeding and the intervening days before the next period. If the dates vary substantially, discuss the
              uncertainty with your maternity team.
            </p>
          </div>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Method" title="How Cycle Length Changes the Due Date" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            The standard estimate adds 280 calendar days to the date your last period started.
            Each day above a 28-day cycle moves the estimate one day later, and each day below 28
            moves it one day earlier. The calculator uses that adjusted date as the 40-week point
            when working out how far along you are.
          </p>
          <div className="mt-mds-4 rounded-mds-md border border-mds-border bg-mds-background p-mds-4">
            <h3 className="text-mds-label">Due date calculation</h3>
            <p className="mt-mds-2 wrap-anywhere font-mds-mono text-mds-body-sm text-mds-foreground">
              Due date = LMP + 280 days + (cycle length − 28 days)
            </p>
            <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
              For a 31-day regular cycle, the adjustment is 31 − 28 = 3 days, making the estimate 283 days after the period
              started. For a 25-day cycle, the adjustment is −3 days, making the estimate 277 days after the start date.
            </p>
            <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
              The pregnancy age is calculated relative to the adjusted 40-week date, so the same cycle adjustment affects
              both results. The method follows the NSW Health guidance for a known period date and a regular cycle.
            </p>
          </div>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Example" title="Due Date Examples for Shorter and Longer Cycles" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            These examples all use May 1, 2026, as the first day of the last period. Pregnancy age
            is shown as of July 3, 2026.
          </p>
          <div role="region" aria-label="Due date examples table" tabIndex={0} className="mt-mds-3 overflow-x-auto rounded-mds-md border border-mds-border">
            <table className="w-full min-w-96 text-left text-mds-body-sm">
              <caption className="sr-only">Comparison of estimated due dates, pregnancy ages, and days until the due date for nine regular cycle lengths</caption>
              <thead className="border-b border-mds-border bg-mds-secondary text-mds-secondary-foreground">
                <tr>
                  <th scope="col" className="px-mds-3 py-mds-2">Cycle length</th>
                  <th scope="col" className="px-mds-3 py-mds-2">Estimated due date</th>
                  <th scope="col" className="px-mds-3 py-mds-2">Pregnancy age</th>
                  <th scope="col" className="px-mds-3 py-mds-2">Days remaining</th>
                </tr>
              </thead>
              <tbody>
                {examples.map(({ cycle, estimate }) => estimate?.gestationalAge ? (
                  <tr key={cycle} className="border-b border-mds-border last:border-0">
                    <th scope="row" className="px-mds-3 py-mds-2 font-medium">{cycle} days</th>
                    <td className="px-mds-3 py-mds-2">{exampleDateFormatter.format(new Date(`${estimate.dueDate}T00:00:00Z`))}</td>
                    <td className="px-mds-3 py-mds-2">{estimate.gestationalAge.weeks} weeks, {estimate.gestationalAge.days} {estimate.gestationalAge.days === 1 ? "day" : "days"}</td>
                    <td className="px-mds-3 py-mds-2 tabular-nums">{estimate.daysUntilDueDate}</td>
                  </tr>
                ) : null)}
              </tbody>
            </table>
          </div>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            The 28-day example estimates February 5, 2027. A 25-day cycle gives February 2, and a 31-day cycle gives
            February 8. The longer cycle moves the estimated 40-week date later and the pregnancy age on July 3 becomes
            three days lower than the 28-day calculation. All examples use the same calculation as the interactive tool.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Results" title="How to Read Pregnancy Weeks and Days" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            If you see 8 completed weeks and 4 extra days, you are four days into the ninth week
            by this estimate. Your maternity team may write that as <strong>8+4</strong>. The result
            uses today’s date in your browser’s time zone.
          </p>
          <dl className="mt-mds-4 grid gap-mds-3 md:grid-cols-2">
            {[
              ["8 weeks and 4 days (8+4)", "Eight full weeks and four more days have elapsed in the estimate. This is 60 days in total."],
              ["40 weeks and 0 days (40+0)", "The estimated due date has arrived. Your maternity team can advise you about the plan for care around the due date."],
              ["The estimate is in the past", "Within the supported age range, the result shows how many calendar days have elapsed since the estimated due date."],
              ["Weeks and days are unavailable", "The adjusted starting date falls after today, or the calculated age exceeds 42 weeks and 0 days. The due date is shown separately. Check the inputs and discuss the dating with your maternity team."],
            ].map(([label, detail]) => (
              <div key={label} className="rounded-mds-md border border-mds-border bg-mds-background p-mds-4">
                <dt className="text-mds-label text-mds-foreground">{label}</dt>
                <dd className="mt-mds-2 text-mds-body-sm leading-6 text-mds-muted-foreground">{detail}</dd>
              </div>
            ))}
          </dl>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Planning" title="Using Your Due Date for Prenatal Care" />
          <ol className="mt-mds-4 list-decimal space-y-mds-3 ps-mds-5 text-mds-body-sm leading-7 text-mds-muted-foreground">
            <li><strong className="text-mds-foreground">Before the first appointment.</strong> Contact your local maternity service or healthcare professional when you know you are pregnant. Note the first day of your last period, usual cycle length, and any uncertainty in those dates.</li>
            <li><strong className="text-mds-foreground">Discuss the estimate.</strong> Your clinician or midwife can use your information when planning prenatal care. Bring any pregnancy dates provided by a fertility clinic or previous scan.</li>
            <li><strong className="text-mds-foreground">Confirm the dating.</strong> An early dating ultrasound can help establish how far along you are, determine the due date, and assess whether you are expecting more than one baby.</li>
            <li><strong className="text-mds-foreground">Use the confirmed date.</strong> Keep the due date recorded by your maternity team with your appointment and scan information. Follow their plan for appointments, screening and care around the birth.</li>
          </ol>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            Appointment and screening schedules vary by health service and individual needs. The NHS provides examples in its <a href={antenatalCareReference} className="font-semibold text-mds-primary underline-offset-4 hover:underline">antenatal care guide</a> and explains what happens at the <a href={ultrasoundReference} className="font-semibold text-mds-primary underline-offset-4 hover:underline">dating scan</a>.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Limitations" title="When a Dating Scan Is More Helpful" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            A calendar estimate depends on a reliable period start date and a regular cycle.
            If either is uncertain, your maternity team can use an early ultrasound to help date
            the pregnancy. After fertility treatment, use the date provided by your care team.
          </p>
          <ul className="mt-mds-4 list-disc space-y-mds-2 ps-mds-5 text-mds-body-sm leading-7 text-mds-muted-foreground">
            <li><strong className="text-mds-foreground">Uncertain period date.</strong> If you cannot remember when your last period started, explain that uncertainty at your appointment.</li>
            <li><strong className="text-mds-foreground">Irregular cycle.</strong> A single average may give a misleading estimate when cycle lengths vary. Discuss how to establish the dating with your maternity team.</li>
            <li><strong className="text-mds-foreground">Fertility treatment.</strong> The care team may establish pregnancy dates using the treatment and embryo dates. Keep their estimate for prenatal care.</li>
            <li><strong className="text-mds-foreground">Dating scan results.</strong> Your clinician may revise an initial menstrual estimate after considering the ultrasound measurements.</li>
          </ul>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Pregnancy safety" title="When to Seek Help During Pregnancy" />
          <div className="mt-mds-4 rounded-mds-md border border-mds-warning-border bg-mds-warning-subtle p-mds-4 text-mds-warning-text">
            <p className="text-mds-label font-semibold">Contact a healthcare professional promptly if you have bleeding or concerning symptoms during pregnancy.</p>
            <p className="mt-mds-2 text-mds-body-sm leading-7">
              Seek emergency medical care or call your local emergency number for heavy bleeding, severe abdominal pain with bleeding, fainting, or other symptoms that may indicate a life-threatening emergency. Seek help whenever you are concerned, including before your first maternity appointment.
            </p>
          </div>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            The NHS provides further information on <a href={bleedingReference} className="font-semibold text-mds-primary underline-offset-4 hover:underline">bleeding during pregnancy</a> and <a href={symptomReference} className="font-semibold text-mds-primary underline-offset-4 hover:underline">pregnancy symptoms requiring medical attention</a>.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Accuracy" title="Common Date Entry Mistakes" />
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-mds-muted-foreground">
            <li>Use the date your last period started. If you only remember when it ended, ask your clinician or midwife for help with dating.</li>
            <li>Count the full cycle from one period start to the next, including the days between periods.</li>
            <li>Check the month, day and year, especially when entering dates near the end of a calendar year.</li>
            <li>Use the blank cycle field for the default 28-day calculation when appropriate. Enter a whole number in the supported range for another regular cycle length.</li>
            <li>Check your device&apos;s calendar date and time zone if the pregnancy age or days remaining differs from your expectation.</li>
          </ul>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Privacy" title="Your Dates Stay in This Tab" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            The estimate is calculated in your browser. Select <strong>Reset dates</strong> or reload the page to clear the inputs.
          </p>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            You can recalculate after confirming your information. For an ongoing pregnancy record, keep your clinically confirmed
            due date in your maternity notes. The calculator&apos;s date fields are temporary and require no file upload or account.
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
