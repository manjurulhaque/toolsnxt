import type { Metadata } from "next"
import { HeartPulseIcon } from "@/components/icons"
import { RelatedTools } from "@/components/related-tools"
import { EducationalDisclaimerCard, PanelHeader, ToolPanel } from "@/components/tool-page"
import { SITE_NAME, SITE_URL } from "@/lib/site"
import { ToolPageTemplate } from "@/templates/tool-page-template"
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
    answer: "Both ranges share the 70% boundary. For example, at age 40 the moderate range ends at 126 bpm and the vigorous range begins at 126 bpm. Use how hard the activity feels to put the number in context.",
  },
  {
    question: "Why does my watch show different heart rate zones?",
    answer: "A device may use a different formula or factor in your resting heart rate or a measured maximum. Check which settings and method your device uses before comparing its zones with these estimates.",
  },
  {
    question: "How can I measure my pulse by hand?",
    answer: "Place your index and middle fingers lightly on the thumb side of the inside of your wrist. Count the beats for 30 seconds and multiply by two to get beats per minute.",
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
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ToolPageTemplate
        title={toolName}
        category="Health tool"
        description="Use your age to estimate your maximum heart rate and compare target ranges for moderate and vigorous aerobic exercise. Results are shown in beats per minute."
        icon={<HeartPulseIcon />}
        workspace={<TargetHeartRateTool />}
        workspaceId="target-heart-rate-workspace"
        relatedTools={
          <ToolPanel>
            <PanelHeader eyebrow="More Tools" title="Related Health Tools" />
            <RelatedTools toolId="target-heart-rate-calculator" labels={{ "sleep-time-calculator": "Sleep Calculator" }} />
          </ToolPanel>
        }
        instructions={
          <ToolPanel>
            <PanelHeader eyebrow="Use" title="How to Calculate Your Target Heart Rate" />
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-7 text-mds-muted-foreground">
              <li>Enter your age in completed years ({minAge}–{maxAge}).</li>
              <li>Find the moderate or vigorous range in beats per minute (bpm).</li>
              <li>Compare the range with your pulse during activity and how hard the effort feels.</li>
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
          <PanelHeader eyebrow="Guide" title="What Is a Target Heart Rate?" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            A target heart rate zone is an estimated pulse range for a level of aerobic effort.
            It can help you compare how hard you’re working during activities like walking, cycling,
            or swimming.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Method" title="Target Heart Rate Formula" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            The American Heart Association’s age-based method estimates maximum heart rate as
            <strong> 220 − age</strong>. Multiply that estimate by the percentages below, then
            round each endpoint to the nearest beat per minute.
          </p>
          <dl className="mt-4 grid gap-3 text-sm md:grid-cols-2">
            {intensityZones.map(({ id, label, low, high }) => (
              <div key={id} className="rounded-xl bg-mds-background p-4">
                <dt className="font-semibold">{label}</dt>
                <dd className="mt-1 text-mds-muted-foreground">{low}–{high}% of estimated maximum heart rate</dd>
              </div>
            ))}
          </dl>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Examples" title="Target Heart Rate Examples by Age" />
          <div role="region" aria-label="Target heart rate examples table" tabIndex={0} className="mt-mds-4 overflow-x-auto rounded-mds-md border border-mds-border">
            <table className="w-full min-w-96 text-left text-mds-body-sm">
              <caption className="sr-only">Estimated maximum, moderate, and vigorous heart rates by age</caption>
              <thead className="border-b border-mds-border bg-mds-secondary text-mds-secondary-foreground">
                <tr>
                  <th scope="col" className="px-mds-3 py-mds-2">Age</th>
                  <th scope="col" className="px-mds-3 py-mds-2">Estimated max (bpm)</th>
                  <th scope="col" className="px-mds-3 py-mds-2">Moderate (bpm)</th>
                  <th scope="col" className="px-mds-3 py-mds-2">Vigorous (bpm)</th>
                </tr>
              </thead>
              <tbody>
                {ageExamples.map(({ age, result }) => result ? (
                  <tr key={age} className="border-b border-mds-border last:border-0">
                    <th scope="row" className="px-mds-3 py-mds-2 font-medium">{age}</th>
                    <td className="px-mds-3 py-mds-2 tabular-nums">{result.maximum}</td>
                    {result.zones.map(({ id, lowBpm, highBpm }) => (
                      <td key={id} className="px-mds-3 py-mds-2 tabular-nums">{lowBpm}–{highBpm}</td>
                    ))}
                  </tr>
                ) : null)}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm leading-7 text-mds-muted-foreground">
            At age 40, subtracting 40 from 220 gives 180 bpm. Multiplying by 0.50 and 0.70 gives
            a moderate range of 90–126 bpm. Multiplying by 0.70 and 0.85 gives a vigorous range
            of 126–153 bpm.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Results" title="How to Read Your Exercise Ranges" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            Use the bpm values for comparison with a pulse reading. The bar shows where each zone
            sits on a scale from 0 to 100% of the estimated maximum. For example, at age 40 a
            pulse of 120 bpm falls in the estimated moderate range.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Practical Notes" title="Check Your Effort With the Talk Test" />
          <dl className="mt-4 grid gap-3 text-sm leading-6 md:grid-cols-2">
            <div className="rounded-xl bg-mds-background p-4">
              <dt className="font-semibold">Moderate effort</dt>
              <dd className="mt-1 text-mds-muted-foreground">You can usually hold a conversation. Singing is difficult.</dd>
            </div>
            <div className="rounded-xl bg-mds-background p-4">
              <dt className="font-semibold">Vigorous effort</dt>
              <dd className="mt-1 text-mds-muted-foreground">You may need to pause for breath after a few words.</dd>
            </div>
          </dl>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Limitations" title="When to Use a Personal Heart Rate Target" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            An age-based maximum is a population estimate. If you have a heart condition, take medication
            that affects your pulse, or have exercise limits from your care team, ask which range applies
            to you. Use any personal target they’ve already given you.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Accuracy" title="How to Compare Pulse Readings Consistently" />
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-mds-muted-foreground">
            <li>Use a reading from the part of the workout you want to compare. Resting and recovery readings reflect different levels of effort.</li>
            <li>When comparing workouts, take the reading at a similar point in each session.</li>
            <li>Check whether your device is showing a current heart rate or an average across the workout.</li>
          </ul>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Glossary" title="Heart Rate Terms" />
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
          <p>Use the results as general exercise-intensity estimates. Follow the activity advice and any heart rate targets your healthcare professional gives you.</p>
        </EducationalDisclaimerCard>
      </ToolPageTemplate>
    </>
  )
}
