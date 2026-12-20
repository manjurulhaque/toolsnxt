import type { Metadata } from "next"
import Link from "next/link"
import { LegalPageDetails } from "@/components/legal-page-details"
import { LegalPageFooter } from "@/components/legal-page-layout"
import { LEGAL_EFFECTIVE_DATE, LEGAL_LAST_MODIFIED_DATE, SITE_CONTACT_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site"
import { ContentPageTemplate } from "@/templates/content-page-template"

export const metadata: Metadata = {
  title: `About Us | Mission & In-Browser Technology | ${SITE_NAME}`,
  description: `Meet ${SITE_NAME}, a collection of practical browser utilities for everyday tasks, with local file processing, accessible controls and offline support.`,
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
    description: "The tools process your files and calculations locally in your browser.",
  },
  {
    label: "Offline Support",
    value: "Offline ready",
    description: "Use cached tools and install the app in supported browsers.",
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
          We built {SITE_NAME} for the everyday moments when you need a small task done quickly. You might want to shrink a photo before sharing it,
          tidy a CSV file for work, calculate a loan payment, or organize a PDF before a meeting. You should be able to do these things with the browser you already have.
        </p>
        <p className="text-mds-body-sm text-mds-muted-foreground">
          Our goal is to make useful tools easy to find, easy to understand and free to use. Processing your files locally helps limit what you need to send over the internet.
          We also want you to understand how each result was produced, so the tools include guides, examples and explanations of their limitations.
        </p>
        <p className="text-mds-body-sm text-mds-muted-foreground">
          You can open the directory, choose a tool and begin without signing in. Pin tools you use frequently or return to recent ones.
          The site grows through practical improvements and feedback from people using it for real work.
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
          The website provides the interface and software, then your browser does the work. Once the resources are loaded, your device handles file conversions,
          calculations and previews. Here are some of the technologies that make this possible.
        </p>
        <ul className="list-disc space-y-mds-2 ps-mds-5 text-mds-body-sm text-mds-muted-foreground">
          <li>
            <strong>Browser image APIs.</strong> Canvas and image decoding allow us to resize photos, convert between image formats and create previews locally.
          </li>
          <li>
            <strong>JavaScript and browser workers.</strong> Libraries handle tasks such as PDF rendering, code conversion and cryptographic operations. Some processing uses workers. Available memory and browser performance can affect large jobs.
          </li>
          <li>
            <strong>Static site delivery.</strong> The hosting service delivers prerendered pages and software resources. Load times vary with your device, browser and network connection.
          </li>
          <li>
            <strong>Offline access.</strong> The service worker saves tool pages, scripts, and styles in your browser.
            Once the tools are ready, you can use them without an internet connection.
          </li>
        </ul>
        <p className="text-mds-body-sm text-mds-muted-foreground">
          Preferences, recent tools and the readings you choose to save in Blood Pressure Log can remain in your browser. The site also uses analytics to understand usage.
          Our <Link href="/privacy" className="font-semibold text-mds-primary underline">Privacy Policy</Link> explains those details and the optional remote image behavior in Markdown Previewer.
        </p>
      </>
    ),
  },
  {
    id: "domains",
    title: "What You Can Do with the Tools",
    content: (
      <>
        <p className="text-mds-body-sm text-mds-muted-foreground">
          Whether you work with documents, images, software or numbers, the directory brings related tools together. Here are a few examples.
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
        <p className="text-mds-body-sm text-mds-muted-foreground">
          You will also find timing tools, date calculators, text utilities, design helpers and accessibility checks. Each has its own page with controls, example uses and practical guidance.
          Explore a category from the directory or use search if you know the name of a tool.
        </p>
      </>
    ),
  },
  {
    id: "editorial-standards",
    title: "Editorial Standards & Formula Accuracy",
    content: (
      <>
        <p className="text-mds-body-sm text-mds-muted-foreground">
          A useful calculator should explain its assumptions. Our tool guides describe what the controls mean, how calculations work and where the results may be limited.
          We include details like these when they are relevant to the tool.
        </p>
        <ul className="list-disc space-y-mds-2 ps-mds-5 text-mds-body-sm text-mds-muted-foreground">
          <li>The mathematical formulas and algorithms behind each calculation (e.g., standard amortization, Cockcroft-Gault CrCl).</li>
          <li>Step-by-step instructions for power users and beginners.</li>
          <li>Edge case handling and computational precision limits (such as JavaScript IEEE 754 floating-point considerations).</li>
          <li>Practical verification checklists and worked mathematical examples.</li>
        </ul>
        <p className="text-mds-body-sm text-mds-muted-foreground">
          When formulas or standards matter, we refer to published sources and use worked examples to help you verify a result.
          Health, financial and security decisions deserve special care. See our <Link href="/disclaimer" className="font-semibold text-mds-primary underline">Disclaimer</Link> for guidance on professional limits and independent verification.
        </p>
      </>
    ),
  },
  {
    id: "accessibility-commitment",
    title: "Digital Accessibility & WCAG Standards",
    content: (
      <>
        <p className="text-mds-body-sm text-mds-muted-foreground">
          We want the tools to be usable by people with different devices, visual preferences and ways of navigating.
          Our MANJURUL Design System targets WCAG 2.2 Level AA, and we carry out automated and manual interaction checks as part of development.
        </p>
        <ul className="list-disc space-y-mds-2 ps-mds-5 text-mds-body-sm text-mds-muted-foreground">
          <li>Semantic light and dark palettes, a system theme option and adjustable text size.</li>
          <li>Keyboard navigation, visible focus, labeled controls and alternatives to dragging where supported.</li>
          <li>Proper semantic HTML hierarchy with explicit landmark regions and single H1 headings per route.</li>
        </ul>
        <p className="text-mds-body-sm text-mds-muted-foreground">
          Accessibility is ongoing. Live assistive-technology and physical-device verification remains part of our follow-up work.
          If a page or control is difficult to use, please tell us which tool, browser and assistive technology you use so we can investigate.
        </p>
      </>
    ),
  },
  {
    id: "publisher-contact",
    title: "Publisher Transparency & Contact Channels",
    content: (
      <>
        <p className="text-mds-body-sm text-mds-muted-foreground">
          {SITE_NAME} is maintained independently. We appreciate hearing which tools help you, what needs fixing and what could make the site easier to use.
          Feedback helps us decide where improvements are most needed.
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
        dateModified: LEGAL_LAST_MODIFIED_DATE,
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
        description="A collection of practical, free browser tools for students, developers, creators and everyday work. Learn how we build them and why we prioritize local processing."
        breadcrumbSection="Legal and transparency"
        headerDetails={<LegalPageDetails effectiveDate={LEGAL_EFFECTIVE_DATE} lastModifiedDate={LEGAL_LAST_MODIFIED_DATE} stats={highlights} />}
        sections={sections}
        articleFooter={<LegalPageFooter currentPath="/about" headingLevel={2} />}
      />
    </>
  )
}
