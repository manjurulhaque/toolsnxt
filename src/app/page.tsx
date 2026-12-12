import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRightIcon, CategoryIcon, GridIcon, SearchIcon, ShieldLockIcon, SmartphoneIcon, ZapIcon } from "@/components/icons"
import { Grid, Inline, Stack } from "@/components/layout/layout-primitives"
import { ToolSearchDirectory } from "@/components/tool-search-directory"
import { Accordion } from "@/components/ui/accordion"
import { Card } from "@/components/ui/surface"
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site"
import { featuredTools, getToolByHref, recentlyAddedTools } from "@/lib/tools"
import { HomePageTemplate } from "@/templates/home-page-template"

const pageTitle = `${SITE_NAME} | Free Browser Tools for PDFs, Images & More`
const pageDescription =
  "Free, fast, and 100% private in-browser tools. Merge PDFs, convert images, format JSON, calculate formulas, and generate code offline with zero server uploads."

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  keywords: [
    "free online tools",
    "browser utilities",
    "pdf tools",
    "pdf merge",
    "image converter",
    "json formatter",
    "offline pwa tools",
    "client-side tools",
    "private developer utilities",
    "code minifier",
    "unit converter",
    "qr code generator",
    "password generator",
    "scientific calculator",
    "free web tools",
    "in-browser converters",
  ],
  alternates: {
    canonical: SITE_URL,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
  },
}

const homeFaqs = [
  {
    question: "Are my files, documents, or data uploaded to a server?",
    answer:
      "No. Every single utility on Manjurul operates 100% locally within your browser. Calculations, file conversions, PDF processing, and cryptographic operations run via client-side JavaScript, Web Workers, HTML5 Canvas, and WebAssembly. Your data never touches a remote server or cloud database.",
  },
  {
    question: "Can I use these web tools offline without an internet connection?",
    answer:
      "Yes. Open Manjurul while online and wait for the offline-ready message. You can then open and use the tools without a connection.",
  },
  {
    question: "Are the browser tools free to use?",
    answer:
      "Yes. All utilities are 100% free with no hidden charges, no premium paywalls, no usage limits, and no account registration or credit card required.",
  },
  {
    question: "What categories of tools are available?",
    answer:
      "The platform provides utilities across 7 key disciplines: PDF manipulation (merge, split, compress, convert), image processing (converter, resizer, favicon generator, ASCII art), developer converters (JSON formatter, YAML-JSON, regex tester, code minifiers), health and mathematics calculators (BMI, Creatinine Clearance, Loan, Scientific), security (password and UUID generators, hash computation, JWT decoder), SEO utilities (robots.txt and XML sitemap generators), and focus timers (Pomodoro, stopwatch, interval timer).",
  },
  {
    question: "How fast is in-browser processing compared to cloud tools?",
    answer:
      "Because all operations execute locally using your device's physical CPU and GPU hardware, there is zero network upload or download latency. Large PDFs, massive code files, and high-resolution images process near-instantaneously without waiting in cloud queues.",
  },
  {
    question: "Which browsers and devices are supported?",
    answer:
      "Manjurul is compatible with all modern web browsers including Google Chrome, Mozilla Firefox, Apple Safari, Microsoft Edge, and Chromium-based mobile browsers on Windows, macOS, Linux, iOS, and Android.",
  },
]

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        publisher: {
          "@type": "Organization",
          name: SITE_NAME,
          url: SITE_URL,
        },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/?search={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "WebApplication",
        "@id": `${SITE_URL}#webapp`,
        name: `${SITE_NAME} - Free Browser Tools`,
        url: SITE_URL,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "All",
        browserRequirements: "Requires JavaScript. Requires HTML5.",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        featureList: [
          "100% Private Client-Side Execution",
          "Zero Cloud Upload Latency",
          "Full Offline PWA Support",
          "PDF Merge, Split, Compress & Conversion",
          "Image Formatting, Resizing & Favicon Generation",
          "Developer Minifiers, JSON Formatter & Converters",
          "Cryptographic Hash, UUID & Password Generation",
          "Scientific & Health Calculators",
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: homeFaqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  }

  const popularTools = featuredTools.slice(0, 4)
  const editorPicks = featuredTools.slice(4)
  const popularLinks = popularTools.map(({ href, title }) => ({ href, title, icon: getToolByHref(href)?.icon }))
  const featuredLinks = editorPicks.map(({ href, title }) => {
    const tool = getToolByHref(href)
    return { href, title, icon: tool?.icon, description: tool?.description }
  })

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <HomePageTemplate
        title="Free browser tools for everyday tasks."
        description="Merge PDFs, resize images, format JSON, and run calculations right in your browser. The tools work offline once they’re ready."
        actions={(
          <>
            <a href="#tool-search-input" className="inline-flex min-h-[var(--mds-target-size)] items-center gap-mds-2 rounded-mds-md bg-mds-primary px-mds-4 py-mds-2 text-mds-label text-mds-primary-foreground hover:bg-mds-primary-hover">
              <SearchIcon aria-hidden="true" className="size-4 shrink-0" />
              Find a tool
            </a>
            <a href="#tool-directory" className="inline-flex min-h-[var(--mds-target-size)] items-center gap-mds-2 rounded-mds-md border border-mds-input bg-mds-surface px-mds-4 py-mds-2 text-mds-label text-mds-foreground hover:bg-mds-secondary">
              <GridIcon aria-hidden="true" className="size-4 shrink-0" />
              Browse tools
            </a>
          </>
        )}
        quickLinks={<HomeToolLinks id="popular-tools" title="Popular tools" tools={popularLinks} />}
        directory={(
          <ToolSearchDirectory
            highlights={(
              <div className="grid min-w-0 gap-mds-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
                <HomeToolLinks id="featured-tools" title="Featured tools" tools={featuredLinks} columns={2} />
                <HomeToolLinks id="recent-additions" title="Recently added" tools={recentlyAddedTools} />
              </div>
            )}
          />
        )}
      >
        <section aria-labelledby="about-platform-heading" className="space-y-mds-4">
          <h2 id="about-platform-heading" className="text-mds-h2">How the tools work</h2>
          <Grid gap={4} desktopColumns={3}>
            {[
              { icon: ShieldLockIcon, title: "Your files stay local", text: "Tools process files and inputs on your device in the browser." },
              { icon: SmartphoneIcon, title: "Keep working offline", text: "Open the site online first. Once it’s ready, your browser can reopen saved tools without a connection." },
              { icon: ZapIcon, title: "Open and use", text: "The tools are free and don’t require an account." },
            ].map(({ icon: Icon, title, text }) => (
              <Card key={title}>
                <Stack gap={2}>
                  <Icon aria-hidden="true" className="size-6 text-mds-primary" />
                  <h3 className="text-mds-h4">{title}</h3>
                  <p className="text-mds-body-sm text-mds-muted-foreground">{text}</p>
                </Stack>
              </Card>
            ))}
          </Grid>
          <Inline className="pt-mds-1 text-mds-body-sm text-mds-primary">
            <Link className="underline underline-offset-4 hover:text-mds-primary-hover" href="/about">About {SITE_NAME}</Link>
            <Link className="underline underline-offset-4 hover:text-mds-primary-hover" href="/contact">Contact &amp; Support</Link>
            <Link className="underline underline-offset-4 hover:text-mds-primary-hover" href="/privacy">Privacy Policy</Link>
          </Inline>
        </section>

        <section aria-labelledby="home-faq-heading" className="space-y-mds-4">
          <h2 id="home-faq-heading" className="text-mds-h2">Frequently Asked Questions</h2>
          <Stack gap={2}>
            {homeFaqs.map(({ question, answer }) => (
              <Accordion key={question} summary={question}>
                <p>{answer}</p>
              </Accordion>
            ))}
          </Stack>
        </section>
      </HomePageTemplate>
    </>
  )
}

function HomeToolLinks({ id, title, tools, columns = 1 }: {
  id: string
  title: string
  tools: readonly { href: string; title: string; icon?: string; description?: string }[]
  columns?: 1 | 2
}) {
  return (
    <Card className="h-full">
      <nav aria-labelledby={id}>
        <Stack gap={3}>
          <h2 id={id} className="text-mds-h3">{title}</h2>
          <ul role="list" className={"grid min-w-0 gap-mds-2 " + (columns === 2 ? "md:grid-cols-2" : "")}>
            {tools.map((tool) => (
              <li key={tool.href} className="min-w-0">
                <Link
                  href={tool.href}
                  prefetch={false}
                  className="group flex h-full min-w-0 items-start gap-mds-3 rounded-mds-md border border-mds-border bg-mds-background p-mds-3 hover:border-mds-input hover:bg-mds-secondary"
                >
                  {tool.icon ? (
                    <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-mds-sm bg-mds-accent text-mds-accent-foreground">
                      <CategoryIcon category={tool.icon} />
                    </span>
                  ) : null}
                  <span className="min-w-0 flex-1 space-y-mds-1">
                    <span className="block wrap-anywhere text-mds-label group-hover:underline">{tool.title}</span>
                    {tool.description ? <span className="block text-mds-body-sm text-mds-muted-foreground">{tool.description}</span> : null}
                  </span>
                  <ArrowRightIcon aria-hidden="true" className="mt-mds-1 size-4 shrink-0 text-mds-primary" />
                </Link>
              </li>
            ))}
          </ul>
        </Stack>
      </nav>
    </Card>
  )
}
