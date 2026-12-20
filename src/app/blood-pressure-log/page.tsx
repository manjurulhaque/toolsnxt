import type { Metadata } from "next"
import { HeartPulseIcon } from "@/components/icons"
import { RelatedTools } from "@/components/related-tools"
import { EducationalDisclaimerCard, PanelHeader, ToolPanel } from "@/components/tool-page"
import { SITE_NAME, SITE_URL } from "@/lib/site"
import { ToolPageTemplate } from "@/templates/tool-page-template"
import { BloodPressureLogTool } from "./blood-pressure-log-tool"

const pagePath = "/blood-pressure-log"
const pageUrl = `${SITE_URL}${pagePath}`
const toolName = "Blood Pressure Log"
const title = "Blood Pressure Log | Track Home Readings & Print a Summary"
const description =
  "Record systolic and diastolic blood pressure, pulse, and notes. See seven-day averages and trends, then print a summary of your home readings."

const pressureReference = "https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings"
const emergencyReference = "https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/when-to-call-911-for-high-blood-pressure"
const measurementReference = "https://www.cdc.gov/high-blood-pressure/measure/"
const pregnancyReference = "https://www.cdc.gov/high-blood-pressure/about/high-blood-pressure-during-pregnancy.html"
const pregnancyRangeReference = "https://professional.heart.org/en/-/media/grfw-files/know-your-risk/maternal-health/pregnancy_blood_pressure_categories.pdf"

const references = [
  ["American Heart Association home blood pressure monitoring guide", "https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/monitoring-your-blood-pressure-at-home"],
  ["American Heart Association printable blood pressure log", "https://www.heart.org/-/media/Files/Health-Topics/High-Blood-Pressure/My-Blood-Pressure-Log.pdf"],
  ["American Heart Association adult blood pressure categories", pressureReference],
  ["American Heart Association guidance on severe blood pressure readings and emergencies", emergencyReference],
  ["CDC guidance on measuring blood pressure accurately", measurementReference],
  ["CDC guidance on high blood pressure during pregnancy", pregnancyReference],
  ["American Heart Association pregnancy-specific blood pressure categories", pregnancyRangeReference],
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
  {
    question: "Can I enter readings from previous days?",
    answer: "Yes. Before saving, change Date and time to the actual measurement time. Readings older than the current seven-day window remain in your history and printable summary.",
  },
  {
    question: "Why do my average pressure numbers contain decimal places?",
    answer: "The log totals each pressure number separately and divides by the number of included measurements. It displays the resulting average to a maximum of one decimal place, while your individual readings remain whole numbers.",
  },
  {
    question: "Does Print summary include my older readings and notes?",
    answer: "Yes. The printable report includes the current seven-day summary, its date range and time zone, and your entire saved reading history. Notes appear in the history when any have been recorded.",
  },
  {
    question: "Will my readings appear on another device?",
    answer: "Your log belongs to this browser profile. Open tabs using the same website and profile can share saved entries. To keep a copy or share your measurements with a clinician, use the printable summary.",
  },
  {
    question: "Can I record blood pressure without an internet connection?",
    answer: "Once the website has completed its offline setup, it can open the log, save new measurements to available browser storage, and calculate averages without a network connection.",
  },
]

const glossary = [
  ["Systolic pressure", "The upper number, which measures pressure when the heart contracts."],
  ["Diastolic pressure", "The lower number, which measures pressure between heartbeats."],
  ["mmHg", "Millimeters of mercury, the unit used for blood pressure."],
  ["bpm", "Beats per minute, the unit used for pulse."],
  ["Home monitoring", "Measuring blood pressure away from a clinical setting using a suitable personal device."],
  ["Seven-day average", "The mean of the individual readings recorded today and during the preceding six local calendar days."],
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
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ToolPageTemplate
        title={toolName}
        category="Health tool"
        description="Record home blood pressure readings, review seven-day averages, and print a summary to bring to an appointment. Your readings are stored in this browser."
        icon={<HeartPulseIcon />}
        workspace={<BloodPressureLogTool />}
        workspaceId="blood-pressure-log-workspace"
        relatedTools={
          <ToolPanel>
            <PanelHeader eyebrow="More Tools" title="Related Health Tools" />
            <RelatedTools toolId="blood-pressure-log" labels={{ "sleep-time-calculator": "Sleep Calculator" }} />
          </ToolPanel>
        }
        instructions={
          <ToolPanel>
            <PanelHeader eyebrow="Use" title="How to Log a Home Blood Pressure Reading" />
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-7 text-mds-muted-foreground">
              <li>Set the date and time to when you took the reading.</li>
              <li>Enter the top number in <strong>Systolic</strong> and the bottom number in <strong>Diastolic</strong>. Both use mmHg.</li>
              <li>Add pulse and notes if you have them, then select <strong>Save reading</strong>.</li>
              <li>Find the entry under <strong>Saved readings</strong>. The newest measurements appear first.</li>
              <li>Review <strong>Last 7 days</strong> for the current average and daily trend. Save each repeat measurement as a separate reading.</li>
              <li>When you need a copy for a healthcare appointment, select <strong>Print summary</strong> above the saved history.</li>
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
          <PanelHeader eyebrow="Guide" title="What Is a Blood Pressure Log?" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            A blood pressure log records readings from your home monitor alongside the date and time.
            You can review changes over several days and bring the individual measurements to a healthcare appointment.
          </p>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            Blood pressure varies over time and can be affected by the way a measurement is taken. A dated record helps you
            and your healthcare professional compare readings from similar circumstances. This log combines chronological
            measurements with a short-term summary and a printable record for those discussions.
          </p>
          <dl className="mt-mds-4 grid gap-mds-3 md:grid-cols-3">
            {[
              ["Systolic", "Pressure in the arteries as the heart pumps, shown as the first number."],
              ["Diastolic", "Pressure in the arteries between beats, shown as the second number."],
              ["Pulse (optional)", "The number of heartbeats per minute, if your monitor provides it."],
            ].map(([label, detail]) => (
              <div key={label} className="rounded-mds-md border border-mds-border bg-mds-background p-mds-4">
                <dt className="text-mds-label text-mds-foreground">{label}</dt>
                <dd className="mt-mds-2 text-mds-body-sm leading-6 text-mds-muted-foreground">{detail}</dd>
              </div>
            ))}
          </dl>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Inputs" title="What to Record Alongside Your Blood Pressure" />
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-mds-muted-foreground">
            <li><strong>Pulse.</strong> If the monitor shows a pulse, record it in beats per minute.</li>
            <li><strong>Notes.</strong> Add details you may want to discuss later, such as which arm you used.</li>
            <li><strong>Repeat readings.</strong> If you take a second measurement, save it as a separate entry.</li>
            <li><strong>Date and time.</strong> Enter when your monitor took the measurement, including when entering an older reading.</li>
            <li><strong>Measurement context.</strong> Notes can identify the circumstances of a reading, such as a morning or evening measurement or a change in your normal routine.</li>
          </ul>
          <div className="mt-mds-4 rounded-mds-md border border-mds-border bg-mds-background p-mds-4">
            <h3 className="text-mds-label">Example of a complete entry</h3>
            <dl className="mt-mds-3 grid gap-mds-3 sm:grid-cols-2">
              <div><dt className="text-mds-label">Date and time</dt><dd className="text-mds-body-sm text-mds-muted-foreground">December 7, 2026, 8:00 AM</dd></div>
              <div><dt className="text-mds-label">Pressure</dt><dd className="text-mds-body-sm text-mds-muted-foreground">120 systolic, 78 diastolic (mmHg)</dd></div>
              <div><dt className="text-mds-label">Pulse</dt><dd className="text-mds-body-sm text-mds-muted-foreground">66 bpm</dd></div>
              <div><dt className="text-mds-label">Notes</dt><dd className="text-mds-body-sm text-mds-muted-foreground">Seated, first morning reading</dd></div>
            </dl>
            <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
              The date, time and both pressure numbers are required. Pulse and notes can be omitted. Enter positive whole numbers for the pressure and any optional pulse measurement, exactly as recorded by your monitor.
            </p>
          </div>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Calculation" title="How Seven-Day Averages Are Calculated" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            The summary covers today and the previous six calendar days in your browser’s time zone.
            It averages systolic and diastolic pressure separately, giving every reading in that
            period equal weight. Average pulse uses only entries where you recorded a pulse.
          </p>
          <dl className="mt-mds-4 grid gap-mds-3 md:grid-cols-2">
            {[
              ["Average pressure", "Add all included systolic readings and divide by the number of readings. Repeat with the diastolic numbers. The two results are displayed side by side, rounded to at most one decimal place."],
              ["Average pulse", "Use only the entries that include a pulse reading. An omitted pulse does not enter the calculation as zero. If every pulse is blank, the average pulse is unavailable."],
              ["Daily chart values", "The chart groups entries by their local measurement date and calculates daily averages. A day with no readings has no chart point."],
              ["Moving time window", "At the next local calendar day, the current seven-day range advances. Entries that move outside the range remain in the saved history."],
            ].map(([label, detail]) => (
              <div key={label} className="rounded-mds-md border border-mds-border bg-mds-background p-mds-4">
                <dt className="text-mds-label text-mds-foreground">{label}</dt>
                <dd className="mt-mds-2 text-mds-body-sm leading-6 text-mds-muted-foreground">{detail}</dd>
              </div>
            ))}
          </dl>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Results" title="How to Read the Blood Pressure Trend Chart" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            Each date has one systolic point and one diastolic point, calculated from that day’s
            readings. A gap means you entered no reading for that day. If a point catches your eye,
            check the individual values and notes for that date under <strong>Saved readings</strong>.
          </p>
          <ul className="mt-mds-4 list-disc space-y-mds-2 ps-mds-5 text-mds-body-sm leading-7 text-mds-muted-foreground">
            <li>The solid line follows systolic averages, and the dashed line follows diastolic averages.</li>
            <li>Read the dates and the pressure scale together. The vertical axis adapts to the recorded values, so a visually steep change may represent a small numerical difference.</li>
            <li>Use the individual readings to check any daily average. The chart groups multiple readings on the same date, while the history preserves each measurement.</li>
            <li>Compare similar measurement times and circumstances. Take the recorded values and context to your healthcare professional for interpretation.</li>
          </ul>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Example" title="Daily vs. Seven-Day Average Example" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            Suppose you log 120/78 and 126/82 mmHg on Monday, then 132/88 mmHg on Tuesday.
            Monday’s chart points are 123 and 80, and Tuesday’s are 132 and 88. If those are your only
            readings in the seven-day window, the summary shows 126/82.7 mmHg because it averages
            all three measurements individually.
          </p>
          <div role="region" aria-label="Illustrative blood pressure readings table" tabIndex={0} className="mt-mds-4 overflow-x-auto rounded-mds-md border border-mds-border">
            <table className="w-full min-w-96 text-left text-mds-body-sm">
              <caption className="sr-only">Three fictional readings illustrating how pressure and optional pulse are averaged</caption>
              <thead className="border-b border-mds-border bg-mds-secondary text-mds-secondary-foreground">
                <tr>
                  <th scope="col" className="px-mds-3 py-mds-2">Measurement</th>
                  <th scope="col" className="px-mds-3 py-mds-2">Systolic (mmHg)</th>
                  <th scope="col" className="px-mds-3 py-mds-2">Diastolic (mmHg)</th>
                  <th scope="col" className="px-mds-3 py-mds-2">Pulse (bpm)</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Monday, first", "120", "78", "66"],
                  ["Monday, second", "126", "82", "Not recorded"],
                  ["Tuesday", "132", "88", "72"],
                ].map(([label, systolic, diastolic, pulse]) => (
                  <tr key={label} className="border-b border-mds-border last:border-0">
                    <th scope="row" className="px-mds-3 py-mds-2 font-medium">{label}</th>
                    <td className="px-mds-3 py-mds-2 tabular-nums">{systolic}</td>
                    <td className="px-mds-3 py-mds-2 tabular-nums">{diastolic}</td>
                    <td className="px-mds-3 py-mds-2 tabular-nums">{pulse}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="mt-mds-4 list-disc space-y-mds-2 ps-mds-5 text-mds-body-sm leading-7 text-mds-muted-foreground">
            <li>Systolic mean: (120 + 126 + 132) ÷ 3 = 126 mmHg.</li>
            <li>Diastolic mean: (78 + 82 + 88) ÷ 3 = 82.7 mmHg when rounded.</li>
            <li>Pulse mean: (66 + 72) ÷ 2 = 69 bpm. The missing pulse is omitted.</li>
          </ul>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            The weekly summary uses all three readings, including both Monday measurements. Averaging the two daily means
            would give each day equal weight and produce a different value. These fictional entries demonstrate the log&apos;s calculation method.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Print" title="Print Your Blood Pressure Log or Save It as a PDF" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            Select <strong>Print summary</strong>, then choose a printer or <strong>Save as PDF</strong>
            {" "}if your browser offers it. The report includes available seven-day averages, the time
            zone used, and your full saved history with notes.
          </p>
          <ol className="mt-mds-4 list-decimal space-y-mds-2 ps-mds-5 text-mds-body-sm leading-7 text-mds-muted-foreground">
            <li>Save at least one reading to make the Print summary action available.</li>
            <li>Check the entries and the seven-day date range. Use Edit to correct details before preparing your report.</li>
            <li>Open Print summary to view the print-formatted reading history. Choose the available printer or PDF destination and review the preview.</li>
            <li>Keep the copy securely and share it with your healthcare team when appropriate. A PDF is a snapshot of the log at the time you print it.</li>
          </ol>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Storage" title="Where Your Readings Are Saved" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            Your readings are stored in the current browser profile. Clearing site data or closing
            a private browsing session can erase them. If browser storage is unavailable, the log
            shows a notice and holds new entries in the current tab. Use the printout to keep a copy.
            Select <strong>Remove</strong> beside one entry or <strong>Clear log</strong> to delete the full history.
          </p>
          <dl className="mt-mds-4 grid gap-mds-3 md:grid-cols-2">
            {[
              ["Saved readings", "Entries saved successfully to browser storage are available after a normal reload in the same browser profile. Open tabs for the website can reflect changes made in another tab."],
              ["Temporary readings", "If the storage warning appears, print your history before closing or reloading the tab to retain a copy of the measurements."],
              ["Editing or removing a reading", "Select Edit, correct the fields and save the changes. Remove deletes the selected entry. The current summary and trend reflect the updated history."],
              ["Clearing the log", "To erase your history, use Clear log and review the confirmation. Print any records you need before clearing. If browser storage cannot be cleared, the interface displays a notice."],
            ].map(([label, detail]) => (
              <div key={label} className="rounded-mds-md border border-mds-border bg-mds-background p-mds-4">
                <dt className="text-mds-label text-mds-foreground">{label}</dt>
                <dd className="mt-mds-2 text-mds-body-sm leading-6 text-mds-muted-foreground">{detail}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            Blood pressure records can contain sensitive health information. Keep access to your browser profile and any
            printed or PDF copies private, and share only the information you choose to provide to your healthcare team.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Practical Notes" title="Tips for Consistent Home Measurements" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            Follow the measurement schedule you agreed on with your clinician. Use a cuff that fits,
            sit quietly before measuring, and support your arm at heart level. The American Heart
            Association guide below explains cuff placement and repeat measurements.
          </p>
          <ol className="mt-mds-4 list-decimal space-y-mds-3 ps-mds-5 text-mds-body-sm leading-7 text-mds-muted-foreground">
            <li><strong className="text-mds-foreground">Choose appropriate equipment.</strong> Ask your healthcare professional about a validated upper-arm monitor and the correct cuff size. Bring the monitor to an appointment if you need help checking its use.</li>
            <li><strong className="text-mds-foreground">Prepare.</strong> Avoid exercise, smoking and caffeine in the half-hour before measuring, and empty your bladder.</li>
            <li><strong className="text-mds-foreground">Sit and rest.</strong> Allow at least five quiet minutes. Sit with your back supported and both feet resting on the floor.</li>
            <li><strong className="text-mds-foreground">Position the cuff.</strong> Place it on your uncovered upper arm according to the device instructions, with the arm supported at heart height. Stay quiet and still during measurement.</li>
            <li><strong className="text-mds-foreground">Record the measurements.</strong> Home-monitoring guidance commonly uses two readings taken one minute apart. Enter each reading separately and follow the schedule from your care team.</li>
          </ol>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            See the <a href={measurementReference} className="font-semibold text-mds-primary underline-offset-4 hover:underline">CDC measurement guide</a> for more information about preparing and positioning yourself when using a blood pressure monitor.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Clinical context" title="Understanding Common Adult Blood Pressure Ranges" />
          <p className="mt-mds-4 text-mds-body-sm leading-7 text-mds-muted-foreground">
            The American Heart Association uses the following reference ranges for adults outside pregnancy. When the two
            numbers fall into different categories, the higher category matters. Discuss your individual readings with your
            healthcare professional, who can interpret them over time and recommend appropriate personal targets.
          </p>
          <div role="region" aria-label="General adult blood pressure reference ranges" tabIndex={0} className="mt-mds-4 overflow-x-auto rounded-mds-md border border-mds-border">
            <table className="w-full min-w-96 text-left text-mds-body-sm">
              <caption className="sr-only">American Heart Association adult blood pressure reference categories, in mmHg</caption>
              <thead className="border-b border-mds-border bg-mds-secondary text-mds-secondary-foreground">
                <tr>
                  <th scope="col" className="px-mds-3 py-mds-2">Category</th>
                  <th scope="col" className="px-mds-3 py-mds-2">Systolic</th>
                  <th scope="col" className="px-mds-3 py-mds-2">Relationship</th>
                  <th scope="col" className="px-mds-3 py-mds-2">Diastolic</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Normal", "<120", "and", "<80"],
                  ["Elevated", "120–129", "and", "<80"],
                  ["Stage 1", "130–139", "or", "80–89"],
                  ["Stage 2", "≥140", "or", "≥90"],
                ].map(([label, systolic, relation, diastolic]) => (
                  <tr key={label} className="border-b border-mds-border last:border-0">
                    <th scope="row" className="px-mds-3 py-mds-2 font-medium">{label}</th>
                    <td className="px-mds-3 py-mds-2 tabular-nums">{systolic}</td>
                    <td className="px-mds-3 py-mds-2">{relation}</td>
                    <td className="px-mds-3 py-mds-2 tabular-nums">{diastolic}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            For example, a systolic number of 124 and a diastolic number of 84 fall into different reference categories.
            The diastolic value is in the higher category, Stage 1. A healthcare professional assesses repeated readings,
            symptoms, medical circumstances and relevant guidance before confirming a diagnosis. See the <a href={pressureReference} className="font-semibold text-mds-primary underline-offset-4 hover:underline">AHA blood pressure reference</a> for more context, including evaluation of low readings.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Safety" title="When to Seek Help for Very High Blood Pressure" />
          <div className="mt-mds-4 rounded-mds-md border border-mds-warning-border bg-mds-warning-subtle p-mds-4 text-mds-warning-text">
            <p className="text-mds-label font-semibold">For adults outside pregnancy, a systolic reading over 180 mmHg or a diastolic reading over 120 mmHg requires prompt attention.</p>
            <p className="mt-mds-2 text-mds-body-sm leading-7">
              If you feel well and have no new concerning symptoms, wait at least one minute and measure again. Contact your healthcare professional immediately if the repeat measurement remains very high.
            </p>
            <p className="mt-mds-3 text-mds-body-sm leading-7 font-semibold">
              With a reading in this range and concerning symptoms such as chest pain, trouble breathing, sudden weakness or numbness, changes in vision, or difficulty speaking, call your local emergency number immediately. Get emergency help for serious symptoms whenever they occur.
            </p>
          </div>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            Use the individual measurement and your symptoms when seeking help. The seven-day average can conceal an individual very high reading. Read the <a href={emergencyReference} className="font-semibold text-mds-primary underline-offset-4 hover:underline">AHA guidance on severe blood pressure readings</a>.
          </p>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            High blood pressure during or after pregnancy requires separate assessment. A reading of 160 mmHg or more systolic, or 110 mmHg or more diastolic, during pregnancy requires prompt medical attention. Contact your maternity team immediately for a reading in this range, and seek emergency help for serious symptoms such as severe headache, sudden vision changes, chest pain or difficulty breathing. Follow the <a href={pregnancyReference} className="font-semibold text-mds-primary underline-offset-4 hover:underline">CDC pregnancy-specific blood pressure guidance</a> and <a href={pregnancyRangeReference} className="font-semibold text-mds-primary underline-offset-4 hover:underline">AHA pregnancy reference ranges</a>.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Accuracy" title="Common Logging Mistakes" />
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-mds-muted-foreground">
            <li>When adding an older reading, replace the prefilled time with the time you measured it.</li>
            <li>Copy the numbers shown by the cuff. The log calculates averages from individual readings.</li>
            <li>Leave optional fields blank if you did not record them.</li>
            <li>Record repeat readings separately, even when their timestamps are close together.</li>
            <li>When the displayed average seems unexpected, check the included dates and individual readings before drawing conclusions.</li>
            <li>Keep the original measurements and follow your clinician&apos;s instructions about measurement frequency, targets and treatment decisions.</li>
          </ul>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Glossary" title="Blood Pressure Terms" />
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

        <EducationalDisclaimerCard type="medical" badge="Reading log" headingLevel={2}>
          <p>Share your readings with a qualified healthcare professional for interpretation. Follow the measurement schedule and treatment plan you agreed on with them.</p>
        </EducationalDisclaimerCard>
      </ToolPageTemplate>
    </>
  )
}
