import type { Metadata } from "next"
import Link from "next/link"
import { EducationalDisclaimerCard, PanelHeader, ToolIntro, ToolPage, ToolPanel } from "@/components/tool-page"
import { SITE_NAME, SITE_URL } from "@/lib/site"
import { calculateTargetHeartRates, intensityZones, maxAge, minAge } from "./heart-rate"
import { TargetHeartRateTool } from "./target-heart-rate-tool"

const pagePath = "/target-heart-rate-calculator"
const pageUrl = `${SITE_URL}${pagePath}`
const toolName = "Target Heart Rate Calculator"
const title = "Target Heart Rate Calculator | Exercise Zones by Age"
const description =
  "Estimate your maximum heart rate and target ranges in bpm for moderate and vigorous exercise based on your age."

const references = [
  ["American Heart Association target heart rates chart", "https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/target-heart-rates"],
  ["CDC guide to measuring physical activity intensity", "https://www.cdc.gov/physical-activity-basics/measuring/"],
]

const faqs = [
  {
    question: "Why do both ranges meet at the same heart rate?",
    answer: "The American Heart Association uses 70% of estimated maximum as the upper end of moderate intensity and the lower end of vigorous intensity. Both ranges show the same rounded value at that boundary.",
  },
  {
    question: "Why does my watch show different heart rate zones?",
    answer: "A device may use a different formula or factor in your resting heart rate or a measured maximum. Check which settings and method your device uses before comparing its zones with these estimates.",
  },
  {
    question: "Does my resting pulse change this result?",
    answer: "This calculator uses your age. Other methods, such as heart rate reserve, use both resting and maximum heart rates.",
  },
]

const glossary = [
  ["bpm", "Beats per minute, the unit used for heart rate."],
  ["Resting heart rate", "Your pulse while at rest."],
  ["Estimated maximum heart rate", "The age-based reference value used to calculate the two exercise ranges."],
  ["Target heart rate zone", "An estimated exercise pulse range for a given level of effort."],
]

const ageExamples = [30, 40, 55, 70].map((age) => ({
  age,
  result: calculateTargetHeartRates(String(age)),
}))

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

export default function TargetHeartRateCalculatorPage() {
  return (
    <ToolPage columns="wide-output">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ToolPanel className="lg:col-span-2">
        <ToolIntro eyebrow="Health tool" title={toolName}>
          Use your age to estimate your maximum heart rate and compare target ranges for moderate
          and vigorous aerobic exercise. Results are shown in beats per minute.
        </ToolIntro>
      </ToolPanel>
      <TargetHeartRateTool />

      <section aria-label="Target heart rate guide" className="space-y-6 lg:col-span-2">
        <ToolPanel>
          <PanelHeader eyebrow="Use" title="How to Calculate Your Target Heart Rate" />
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
            <li>Enter your age in completed years. The input accepts adult ages from {minAge} to {maxAge}.</li>
            <li>Read your estimated maximum heart rate and the two exercise ranges.</li>
            <li>Use the range as a general reference alongside how hard the activity feels.</li>
          </ol>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Guide" title="What Is a Target Heart Rate?" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            A target heart rate is a range of pulse values associated with a level of effort during
            aerobic exercise. It gives you one way to compare the intensity of activities like
            walking, cycling, or swimming.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Method" title="How the Heart Rate Zones Are Calculated" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            The calculator follows the American Heart Association’s age-based method. It subtracts
            age from 220 to estimate maximum heart rate, then uses the percentages below. Each end
            of the resulting range is rounded to the nearest beat per minute.
          </p>
          <dl className="mt-4 grid gap-3 text-sm md:grid-cols-2">
            {intensityZones.map(({ id, label, low, high }) => (
              <div key={id} className="rounded-xl bg-[var(--page-cream)] p-4">
                <dt className="font-semibold">{label}</dt>
                <dd className="mt-1 text-[var(--ink-700)]">{low}–{high}% of estimated maximum heart rate</dd>
              </div>
            ))}
          </dl>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Examples" title="Target Heart Rate Examples by Age" />
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm leading-6">
              <caption className="sr-only">Estimated maximum, moderate, and vigorous heart rates by age</caption>
              <thead className="border-b border-[var(--ink-900)]/15">
                <tr>
                  <th scope="col" className="px-2 py-2">Age</th>
                  <th scope="col" className="px-2 py-2">Estimated max (bpm)</th>
                  <th scope="col" className="px-2 py-2">Moderate (bpm)</th>
                  <th scope="col" className="px-2 py-2">Vigorous (bpm)</th>
                </tr>
              </thead>
              <tbody>
                {ageExamples.map(({ age, result }) => result ? (
                  <tr key={age} className="border-b border-[var(--ink-900)]/8 last:border-0">
                    <th scope="row" className="px-2 py-2 font-medium">{age}</th>
                    <td className="px-2 py-2 tabular-nums">{result.maximum}</td>
                    {result.zones.map(({ id, lowBpm, highBpm }) => (
                      <td key={id} className="px-2 py-2 tabular-nums">{lowBpm}–{highBpm}</td>
                    ))}
                  </tr>
                ) : null)}
              </tbody>
            </table>
          </div>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Results" title="How to Read Your Exercise Ranges" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            Compare your pulse during activity with the moderate and vigorous ranges. The colored bar
            shows each range as a percentage of the estimated maximum, and the cards give the equivalent
            values in beats per minute. The estimated maximum is the reference used to calculate both ranges.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Practical Notes" title="Check Your Effort With the Talk Test" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            At moderate effort, you can usually carry on a conversation while singing would be difficult.
            At vigorous effort, you may need a breath after only a few words. The CDC describes this as
            a simple way to gauge exercise intensity.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Limitations" title="When Age-Based Estimates May Differ From Your Pulse" />
          <p className="mt-4 text-sm leading-7 text-[var(--ink-700)]">
            People of the same age can have different maximum heart rates. Medicines that affect pulse,
            such as beta blockers, can change how your heart responds to exercise. If you have a heart
            condition, take one of these medicines, or have exercise limits from your care team, ask
            which range to use.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Accuracy" title="Common Heart Rate Comparison Mistakes" />
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--ink-700)]">
            <li>Compare your pulse during exercise with the exercise range. Your resting pulse describes a different state.</li>
            <li>Use the displayed numbers as approximate bounds. A difference of one beat can come from rounding.</li>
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
            <Link href="/blood-pressure-log" className="hover:underline">Blood Pressure Log</Link>
            <Link href="/bmi-calculator" className="hover:underline">BMI Calculator</Link>
            <Link href="/sleep-time-calculator" className="hover:underline">Sleep Calculator</Link>
          </nav>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Glossary" title="Heart Rate Terms" />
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
          <p>Use the results as general exercise-intensity estimates. Follow the activity advice and any heart rate targets your healthcare professional gives you.</p>
        </EducationalDisclaimerCard>
      </section>
    </ToolPage>
  )
}
