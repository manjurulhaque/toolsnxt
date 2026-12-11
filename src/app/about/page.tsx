import type { Metadata } from "next"
import Link from "next/link"
import { Grid, Inline, Stack } from "@/components/layout/layout-primitives"
import { LegalPageFooter } from "@/components/legal-page-layout"
import { Badge, Card } from "@/components/ui/surface"
import { LEGAL_EFFECTIVE_DATE, SITE_CONTACT_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site"
import { ContentPageTemplate } from "@/templates/content-page-template"

export const metadata: Metadata = {
  title: `About Us | Mission & In-Browser Technology | ${SITE_NAME}`,
  description: `Discover the mission and technology behind ${SITE_NAME}. We build private, fast, 100% in-browser utilities that run locally on your device with zero server storage.`,
  alternates: {
    canonical: `${SITE_URL}/about`,
  },
  openGraph: {
    title: `About Us | ${SITE_NAME}`,
    description: `Learn about the mission, architecture, and principles of ${SITE_NAME}.`,
    url: `${SITE_URL}/about`,
  },
}

const highlights = [
  {
    label: "Tool Collection",
    value: "PDFs, Images & More",
    description: "Covering document processing, media, developer tools, and math.",
  },
  {
    label: "Architecture",
    value: "100% Local",
    description: "Every tool executes in your browser's private memory sandbox.",
  },
  {
    label: "Offline Support",
    value: "100% PWA",
    description: "Use the tools offline once your browser has saved them.",
  },
  {
    label: "Pricing",
    value: "100% Free",
    description: "No accounts, no paywalls, no subscriptions, and no trial limits.",
  },
]

const sections = [
  {
    id: "mission",
    title: "Our Mission & Purpose",
    content: (
      <>
        <p className="text-mds-body-sm text-mds-muted-foreground">
          {SITE_NAME} was founded on a simple realization: everyday web tasks—like minifying code, converting an image,
          compressing a PDF, or calculating a loan schedule—should not require uploading sensitive personal or business
          documents to mysterious cloud servers, nor should they require bloated desktop software or recurring subscription paywalls.
        </p>
        <p className="text-mds-body-sm text-mds-muted-foreground">
          Our mission is to engineer the web&apos;s most reliable, elegant, and private utility platform. By shifting all
          computational work from remote cloud servers into your local browser, we ensure that your private data stays on
          your machine, jobs complete with zero network upload latency, and our platform remains completely free to use.
        </p>
      </>
    ),
  },
  {
    id: "zero-server-tech",
    title: "The Zero-Server Technology Architecture",
    content: (
      <>
        <p className="text-mds-body-sm text-mds-muted-foreground">
          Modern web browsers are capable of extraordinary computational performance. Rather than using web servers to
          process user requests, our platform operates as a suite of client-side desktop-class applications delivered
          through modern browser primitives:
        </p>
        <ul className="list-disc space-y-mds-2 ps-mds-5 text-mds-body-sm text-mds-muted-foreground">
          <li>
            <strong>HTML5 Canvas & WebGL:</strong> Image resizing, format conversions (JPG, PNG, WebP), and vector rendering
            execute directly on your device&apos;s graphics hardware without pixel data leaving local RAM.
          </li>
          <li>
            <strong>Web Workers & WebAssembly:</strong> Computationally intensive workloads—including PDF decompression,
            AST JavaScript minification, and cryptographic hashing—run on background browser worker threads, ensuring the UI
            remains buttery-smooth and responsive.
          </li>
          <li>
            <strong>Edge CDN Delivery:</strong> The site is prerendered into immutable static assets served from edge
            data centers globally, resulting in sub-50ms page load times across North America, Europe, Asia, and worldwide.
          </li>
          <li>
            <strong>Offline access.</strong> The service worker saves tool pages, scripts, and styles in your browser.
            Once the tools are ready, you can use them without an internet connection.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "domains",
    title: "What You Can Do with the Tools",
    content: (
      <>
        <p className="text-mds-body-sm text-mds-muted-foreground">
          Our catalog covers seven core disciplines of digital productivity:
        </p>
        <div className="grid gap-mds-3 text-mds-body-sm text-mds-muted-foreground sm:grid-cols-2">
          <div className="rounded-mds-md border border-mds-border bg-mds-background p-mds-3">
            <strong className="text-mds-foreground">Document & PDF Tools:</strong> Compress, merge, split, and extract images from PDF documents.
          </div>
          <div className="rounded-mds-md border border-mds-border bg-mds-background p-mds-3">
            <strong className="text-mds-foreground">Media & Graphics:</strong> Convert between WebP/PNG/JPG, generate favicons, and create SVG assets.
          </div>
          <div className="rounded-mds-md border border-mds-border bg-mds-background p-mds-3">
            <strong className="text-mds-foreground">Developer Utilities:</strong> Minify HTML, CSS, and JS; convert YAML/JSON; generate TypeScript interfaces.
          </div>
          <div className="rounded-mds-md border border-mds-border bg-mds-background p-mds-3">
            <strong className="text-mds-foreground">Mathematics & Health:</strong> Calculate loan schedules, scientific functions, CrCl, and BMI formulas.
          </div>
          <div className="rounded-mds-md border border-mds-border bg-mds-background p-mds-3">
            <strong className="text-mds-foreground">Cryptography & Security:</strong> Generate secure passwords, inspect JWT payloads, and compute SHA hashes.
          </div>
          <div className="rounded-mds-md border border-mds-border bg-mds-background p-mds-3">
            <strong className="text-mds-foreground">SEO & Webmaster:</strong> Generate robots.txt files, XML sitemaps, and preview social OpenGraph cards.
          </div>
        </div>
      </>
    ),
  },
  {
    id: "editorial-standards",
    title: "Editorial Standards & Formula Accuracy",
    content: (
      <>
        <p className="text-mds-body-sm text-mds-muted-foreground">
          Every utility on {SITE_NAME} is accompanied by an original, in-depth technical guide. We do not generate
          boilerplate or scrape external content. Our technical guides detail:
        </p>
        <ul className="list-disc space-y-mds-2 ps-mds-5 text-mds-body-sm text-mds-muted-foreground">
          <li>The mathematical formulas and algorithms behind each calculation (e.g., standard amortization, Cockcroft-Gault CrCl).</li>
          <li>Step-by-step instructions for power users and beginners.</li>
          <li>Edge case handling and computational precision limits (such as JavaScript IEEE 754 floating-point considerations).</li>
          <li>Practical verification checklists and worked mathematical examples.</li>
        </ul>
      </>
    ),
  },
  {
    id: "accessibility-commitment",
    title: "Digital Accessibility & WCAG Standards",
    content: (
      <>
        <p className="text-mds-body-sm text-mds-muted-foreground">
          We believe that accessibility is a foundational requirement, not an afterthought. Our design system adheres to
          Web Content Accessibility Guidelines (WCAG 2.1 Level AA) standards:
        </p>
        <ul className="list-disc space-y-mds-2 ps-mds-5 text-mds-body-sm text-mds-muted-foreground">
          <li>High-contrast typography using curated warm-editorial tokens (<code className="font-mds-mono">#212529</code> on <code className="font-mds-mono">#f5efe6</code>).</li>
          <li>Full keyboard navigability across search dialogs, form inputs, and interactive cards (tabIndex, ARIA roles).</li>
          <li>Proper semantic HTML hierarchy with explicit landmark regions and single H1 headings per route.</li>
        </ul>
      </>
    ),
  },
  {
    id: "publisher-contact",
    title: "Publisher Transparency & Contact Channels",
    content: (
      <>
        <p className="text-mds-body-sm text-mds-muted-foreground">
          {SITE_NAME} is developed and maintained by independent web engineers committed to an open, private web.
          We welcome constructive feedback, bug reports, and suggestions from our global community of users.
        </p>
        <p className="text-mds-body-sm text-mds-muted-foreground">
          Have a question, proposal, or feedback? You can reach us directly anytime at{" "}
          <a
            href={`mailto:${SITE_CONTACT_EMAIL}`}
            className="font-semibold text-mds-primary underline underline-offset-4 hover:text-mds-primary-hover"
          >
            {SITE_CONTACT_EMAIL}
          </a>{" "}
          or visit our{" "}
          <Link
            href="/contact"
            className="font-semibold text-mds-primary underline underline-offset-4 hover:text-mds-primary-hover"
          >
            Contact & Support page
          </Link>
          .
        </p>
      </>
    ),
  },
]

export default function AboutPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "About Us", item: `${SITE_URL}/about` },
        ],
      },
      {
        "@type": "AboutPage",
        "@id": `${SITE_URL}/about#webpage`,
        url: `${SITE_URL}/about`,
        name: `About Us | ${SITE_NAME}`,
        description: `Mission, editorial principles, and technology architecture behind ${SITE_NAME}.`,
        datePublished: "2026-07-02",
        dateModified: "2026-10-01",
        inLanguage: "en-US",
        publisher: {
          "@type": "Organization",
          name: SITE_NAME,
          url: SITE_URL,
          email: SITE_CONTACT_EMAIL,
        },
      },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <ContentPageTemplate
        title="About Us"
        description="Empowering developers, students, creators, and everyday web users with fast, distraction-free browser utilities that respect your privacy by never sending your files to a server."
        breadcrumbSection="Legal and transparency"
        headerDetails={(
          <Stack>
            <Inline gap={2}>
              <Badge tone="information">Official Transparency Notice</Badge>
              <Badge>Effective: {LEGAL_EFFECTIVE_DATE}</Badge>
              <Badge>Last Reviewed: October 2026</Badge>
            </Inline>
            <Grid gap={3} tabletColumns={2} desktopColumns={4} role="list" aria-label="About the tools">
              {highlights.map(({ label, value, description }) => (
                <Card key={label} role="listitem" className="bg-mds-background">
                  <dl className="space-y-mds-2">
                    <dt className="text-mds-caption text-mds-muted-foreground">{label}</dt>
                    <dd className="space-y-mds-1">
                      <p className="text-mds-label">{value}</p>
                      <p className="text-mds-body-sm text-mds-muted-foreground">{description}</p>
                    </dd>
                  </dl>
                </Card>
              ))}
            </Grid>
          </Stack>
        )}
        sections={sections}
        articleFooter={(
          <div className="[--accent-rust:var(--mds-color-primary)] [--ink-700:var(--mds-color-muted-foreground)]">
            <LegalPageFooter currentPath="/about" headingLevel={2} />
          </div>
        )}
      />
    </>
  )
}
