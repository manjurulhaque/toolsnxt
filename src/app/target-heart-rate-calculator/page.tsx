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

const warmUpReference = "https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/warm-up-cool-down"
const exerciseSafetyReference = "https://medlineplus.gov/exerciseandphysicalfitness.html"
const injuryPreventionReference = "https://medlineplus.gov/ency/patientinstructions/000859.htm"

const references = [
  ["American Heart Association target heart rates chart", "https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/target-heart-rates"],
  ["CDC guide to measuring physical activity intensity", "https://www.cdc.gov/physical-activity-basics/measuring/"],
  ["American Heart Association guidance on warming up and cooling down", warmUpReference],
  ["MedlinePlus exercise and physical fitness safety guidance", exerciseSafetyReference],
  ["MedlinePlus guidance on avoiding exercise injuries", injuryPreventionReference],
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
  {
    question: "Is the estimated maximum heart rate my exercise goal?",
    answer: "The maximum is a reference number for the formula. The calculator displays two exercise ranges below it. Your appropriate level of effort depends on your fitness, health and any guidance from your healthcare professional.",
  },
  {
    question: "Does the calculator need my resting heart rate?",
    answer: "This calculator uses age alone. A heart rate reserve calculation also uses resting heart rate and can produce different ranges. Compare results only when you know which method each tool or device uses.",
  },
  {
    question: "Can I use these ranges for children or teenagers?",
    answer: "The calculator accepts whole ages from 18 through 120 years and is intended for general adult estimates. The accepted input range is a software limit. Exercise guidance for younger people and individual health circumstances should come from an appropriate healthcare professional.",
  },
  {
    question: "Why are some calculated endpoints rounded up?",
    answer: "Each endpoint is rounded to the nearest whole bpm. At age 55, the 50% endpoint is 82.5 bpm, which the calculator displays as 83 bpm. It applies the same rounding calculation to the boundary shared by the two zones.",
  },
  {
    question: "Can I use the calculator offline?",
    answer: "The calculation uses your entered age on your device. Once the website has completed its offline setup, the tool works without a network connection. The Reset age button clears the input and results.",
  },
]

const glossary = [
  ["bpm", "Beats per minute, the unit used for heart rate."],
  ["Resting heart rate", "Your pulse while at rest."],
  ["Estimated maximum heart rate", "The age-based reference value used to calculate the two exercise ranges."],
  ["Target heart rate zone", "An estimated exercise pulse range for a given level of effort."],
  ["Talk test", "A practical way to assess relative effort by noticing how comfortably you can speak while moving."],
  ["Heart rate reserve", "The difference between maximum and resting heart rate, used as an input in other exercise-zone methods."],
]

const ageExamples = [20, 30, 35, 40, 45, 50, 55, 60, 65, 70].map((age) => ({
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
              <li>The results update as you enter a valid whole number. Read the estimated maximum heart rate at the top of the result panel.</li>
              <li>Find the moderate or vigorous range in beats per minute (bpm).</li>
              <li>Compare the range with your pulse during activity and how hard the effort feels.</li>
              <li>Use Reset age to clear the calculation, or enter another age to compare its estimated ranges.</li>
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
          <p className="mt-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            Your resting pulse describes how quickly your heart is beating while you are at rest. During
            aerobic activity, the pulse can rise as your muscles need more oxygen. The calculator uses
            age to estimate two exercise-intensity ranges, giving you a reference for comparing your
            observed pulse with the effort you experience.
          </p>
          <dl className="mt-mds-4 grid gap-mds-3 md:grid-cols-3">
            {[
              ["Estimated maximum", "The reference value from the age-based calculation."],
              ["Moderate range", "The lower and upper estimated bpm values for moderate aerobic effort."],
              ["Vigorous range", "The estimated bpm interval for a more demanding level of aerobic effort."],
            ].map(([label, detail]) => (
              <div key={label} className="rounded-mds-md border border-mds-border bg-mds-background p-mds-4">
                <dt className="text-mds-label text-mds-foreground">{label}</dt>
                <dd className="mt-mds-2 text-mds-body-sm text-mds-muted-foreground">{detail}</dd>
              </div>
            ))}
          </dl>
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
          <div className="mt-mds-4 rounded-mds-md border border-mds-border bg-mds-background p-mds-4">
            <h3 className="text-mds-label">Worked example for age 55</h3>
            <ol className="mt-mds-2 list-decimal space-y-mds-2 ps-mds-5 text-mds-body-sm text-mds-muted-foreground">
              <li>Maximum estimate is 220 − 55 = 165 bpm.</li>
              <li>Moderate lower endpoint is 165 × 0.50 = 82.5, displayed as 83 bpm.</li>
              <li>Shared endpoint is 165 × 0.70 = 115.5, displayed as 116 bpm.</li>
              <li>Vigorous upper endpoint is 165 × 0.85 = 140.25, displayed as 140 bpm.</li>
            </ol>
            <p className="mt-mds-3 text-mds-body-sm text-mds-foreground">The resulting zones are <strong>83–116 bpm</strong> for moderate effort and <strong>116–140 bpm</strong> for vigorous effort.</p>
          </div>
          <p className="mt-mds-3 text-mds-body-sm text-mds-muted-foreground">
            The range endpoints come from the same estimated maximum. A rounded endpoint can differ by a fraction of a beat
            from the percentage calculation, while giving you a whole-number value that is easier to compare with a pulse reading.
          </p>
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
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            Compare rows to see how the formula changes with age. Each row is calculated independently using the same method,
            so the values remain useful for understanding the calculation. The American Heart Association describes these
            estimates as general guidance drawn from average values.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Results" title="How to Read Your Exercise Ranges" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            Use the bpm values for comparison with a pulse reading. The bar shows where each zone
            sits on a scale from 0 to 100% of the estimated maximum. For example, at age 40 a
            pulse of 120 bpm falls in the estimated moderate range.
          </p>
          <dl className="mt-mds-4 grid gap-mds-3 md:grid-cols-2">
            {[
              ["Below the displayed ranges", "At age 40, 80 bpm is below the moderate estimate. Your activity may be lighter, or you may be warming up or recovering. Consider how you feel and any personal activity advice."],
              ["Within the moderate range", "At age 40, 110 bpm lies within 90–126 bpm. Compare it with whether you can comfortably speak while active."],
              ["Within the vigorous range", "At age 40, 140 bpm lies within 126–153 bpm. This corresponds to a higher estimated intensity. Consider whether the effort is appropriate for you."],
              ["Above the displayed ranges", "At age 40, 160 bpm exceeds the upper vigorous estimate. Reassess the effort and your symptoms, and reduce the intensity if needed. Follow any personal limits given by your care team."],
            ].map(([label, detail]) => (
              <div key={label} className="rounded-mds-md border border-mds-border bg-mds-background p-mds-4">
                <dt className="text-mds-label text-mds-foreground">{label}</dt>
                <dd className="mt-mds-2 text-mds-body-sm leading-6 text-mds-muted-foreground">{detail}</dd>
              </div>
            ))}
          </dl>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Practical Notes" title="Check Your Effort With the Talk Test" />
          <dl className="mt-4 grid gap-3 text-sm leading-6 md:grid-cols-2">
            <div className="rounded-xl bg-mds-background p-4">
              <dt className="font-semibold">Moderate effort</dt>
              <dd className="mt-1 text-mds-muted-foreground">You can usually hold a conversation. Singing is difficult.</dd>
              <dd className="mt-mds-2 text-mds-muted-foreground">A brisk walk or steady bike ride may fall here, depending on your fitness.</dd>
            </div>
            <div className="rounded-xl bg-mds-background p-4">
              <dt className="font-semibold">Vigorous effort</dt>
              <dd className="mt-1 text-mds-muted-foreground">You may need to pause for breath after a few words.</dd>
              <dd className="mt-mds-2 text-mds-muted-foreground">Jogging or swimming laps can require this level of effort for some people.</dd>
            </div>
          </dl>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            The same activity can feel different to people with different fitness levels. The CDC&apos;s relative-intensity
            approach uses perceived effort alongside activity type, which helps provide context when your pulse and the
            age-based estimate seem to differ.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Planning" title="Using Heart Rate Ranges During a Workout" />
          <ol className="mt-mds-4 list-decimal space-y-mds-3 ps-mds-5 text-mds-body-sm leading-7 text-mds-muted-foreground">
            <li><strong className="text-mds-foreground">Before activity.</strong> Check your estimated ranges and any individual limits. If you have been inactive, begin gradually at a comfortable effort and discuss any health concerns with your healthcare professional.</li>
            <li><strong className="text-mds-foreground">Warm up.</strong> Begin the planned activity at an easier pace for around five to ten minutes, allowing your pulse and breathing to rise gradually.</li>
            <li><strong className="text-mds-foreground">During activity.</strong> Observe your pulse at a steady point and consider the talk test. Use the reading as context for the effort you feel.</li>
            <li><strong className="text-mds-foreground">Cool down.</strong> When finishing an ordinary session, ease into a slower pace for around five to ten minutes and allow your heart rate to settle.</li>
          </ol>
          <p className="mt-mds-3 text-mds-body-sm text-mds-muted-foreground">
            Learn more about gradual transitions in the <a href={warmUpReference} className="font-semibold text-mds-primary underline-offset-4 hover:underline">American Heart Association warm-up and cool-down guide</a>.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Limitations" title="When to Use a Personal Heart Rate Target" />
          <p className="mt-4 text-sm leading-7 text-mds-muted-foreground">
            An age-based maximum is a population estimate. If you have a heart condition, take medication
            that affects your pulse, or have exercise limits from your care team, ask which range applies
            to you. Use any personal target they’ve already given you.
          </p>
          <ul className="mt-mds-4 list-disc space-y-mds-2 ps-mds-5 text-mds-body-sm leading-7 text-mds-muted-foreground">
            <li>Fitness and individual physiology can affect the relationship between heart rate and exercise intensity.</li>
            <li>Medication can change the way your heart rate responds to activity, so a personal range may be more appropriate.</li>
            <li>Personal targets from a clinician or an exercise assessment may use information beyond your age.</li>
          </ul>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Exercise safety" title="When to Stop Activity and Seek Help" />
          <div className="mt-mds-4 rounded-mds-md border border-mds-warning-border bg-mds-warning-subtle p-mds-4 text-mds-warning-text">
            <p className="text-mds-label font-semibold">Pay attention to symptoms during exercise.</p>
            <p className="mt-mds-2 text-mds-body-sm leading-7">
              Stop and seek medical help promptly if you experience unusual severe breathlessness, dizziness, or pain. For chest pain during or after exercise, seek emergency medical care or call your local emergency number.
            </p>
          </div>
          <p className="mt-mds-3 text-mds-body-sm leading-7 text-mds-muted-foreground">
            MedlinePlus provides further guidance on <a href={exerciseSafetyReference} className="font-semibold text-mds-primary underline-offset-4 hover:underline">exercise safety</a> and <a href={injuryPreventionReference} className="font-semibold text-mds-primary underline-offset-4 hover:underline">when to seek care for exercise-related symptoms</a>.
          </p>
        </ToolPanel>

        <ToolPanel>
          <PanelHeader eyebrow="Accuracy" title="How to Compare Pulse Readings Consistently" />
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-mds-muted-foreground">
            <li>Use a reading from the part of the workout you want to compare. Resting and recovery readings reflect different levels of effort.</li>
            <li>When comparing workouts, take the reading at a similar point in each session.</li>
            <li>Check whether your device is showing a current heart rate or an average across the workout.</li>
          </ul>
          <div className="mt-mds-4 rounded-mds-md border border-mds-border bg-mds-background p-mds-4">
            <h3 className="text-mds-label">Example of a manual pulse measurement</h3>
            <p className="mt-mds-2 text-mds-body-sm leading-7 text-mds-muted-foreground">
              Suppose you count 57 beats over 30 seconds while taking a pulse reading. Doubling the count gives 114 bpm.
              At age 40, this lies within the calculator&apos;s estimated moderate interval of 90–126 bpm. Record the point in
              the activity at which you took the measurement so that you can compare similar readings later.
            </p>
          </div>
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
