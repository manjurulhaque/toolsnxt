import type { Metadata } from "next"
import Link from "next/link"
import type { LegalStat } from "@/components/legal-page-layout"
import { LEGAL_EFFECTIVE_DATE, SITE_CONTACT_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site"
import type { ContentSection } from "@/templates/content-page-template"
import { LegalPageTemplate } from "@/templates/legal-page-template"

export const metadata: Metadata = {
  title: `Contact & Support | ${SITE_NAME}`,
  description: `Get in touch with the ${SITE_NAME} team for support, feature suggestions, bug reports, legal notices, privacy requests, or accessibility feedback.`,
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
  openGraph: {
    title: `Contact & Support | ${SITE_NAME}`,
    description: `Support channels, bug reports, and legal inquiries for ${SITE_NAME}.`,
    url: `${SITE_URL}/contact`,
  },
}

const STATS: LegalStat[] = [
  {
    label: "Primary Channel",
    value: "Direct Email",
    description: `Reach our maintainers directly at ${SITE_CONTACT_EMAIL}.`,
  },
  {
    label: "Response Target",
    value: "24–48 Hours",
    description: "Typical turnaround time for technical, legal, and privacy inquiries.",
  },
  {
    label: "Privacy Focus",
    value: "Zero Tracking",
    description: "No intrusive marketing forms or third-party CRM trackers.",
  },
  {
    label: "Community",
    value: "Open Feedback",
    description: "Tool suggestions, algorithm corrections, and feature requests welcome.",
  },
]

const sections: ContentSection[] = [
  {
    id: "direct-contact",
    title: "Direct Communication Channels",
    content: (
      <>
        <p className="text-sm leading-7 text-[var(--ink-700)]">
          We operate without clunky third-party ticketing forms or marketing automation funnels to preserve your
          privacy. For all technical, legal, and operational inquiries, please email our team directly:
        </p>

        <div className="rounded-mds-lg border border-mds-border bg-mds-muted p-mds-4 sm:p-mds-6">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent-rust)]">
            Official Contact Email
          </p>
          <p className="mt-mds-2 wrap-anywhere font-mds-mono text-mds-h3">
            <a
              href={`mailto:${SITE_CONTACT_EMAIL}`}
              className="underline hover:text-[var(--accent-rust)] transition-colors"
            >
              {SITE_CONTACT_EMAIL}
            </a>
          </p>
          <p className="mt-3 text-xs leading-6 text-[var(--ink-700)]">
            Expected turnaround time: <strong>24 to 48 business hours</strong>. All emails are reviewed by our
            core maintainers. For privacy questions, please consult our{" "}
            <Link href="/privacy" className="font-semibold text-[var(--accent-rust)] underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </>
    ),
  },
  {
    id: "inquiry-categories",
    title: "Categorized Inquiry Guidelines",
    content: (
      <>
        <p className="text-sm leading-7 text-[var(--ink-700)]">
          To help us expedite your request, choose the appropriate category below to see recommended details:
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <a
            href={`mailto:${SITE_CONTACT_EMAIL}?subject=[Bug%20Report]%20Tool%20Issue`}
            className="block min-w-0 rounded-mds-md border border-mds-input bg-mds-surface p-mds-4 transition-colors hover:bg-mds-secondary"
          >
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-rust)]">
              Technical
            </span>
            <h3 className="mt-2 text-base font-semibold text-[var(--ink-900)]">
              Bug Reports & Errors
            </h3>
            <p className="mt-1 text-xs leading-5 text-[var(--ink-700)]">
              Report unexpected calculation results, parser crashes, or browser rendering discrepancies.
            </p>
          </a>

          <a
            href={`mailto:${SITE_CONTACT_EMAIL}?subject=[Feature%20Request]%20New%20Tool%20Suggestion`}
            className="block min-w-0 rounded-mds-md border border-mds-input bg-mds-surface p-mds-4 transition-colors hover:bg-mds-secondary"
          >
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-rust)]">
              Enhancement
            </span>
            <h3 className="mt-2 text-base font-semibold text-[var(--ink-900)]">
              Feature & Tool Requests
            </h3>
            <p className="mt-1 text-xs leading-5 text-[var(--ink-700)]">
              Suggest new in-browser calculators, converters, minifiers, or expanded export formats.
            </p>
          </a>

          <a
            href={`mailto:${SITE_CONTACT_EMAIL}?subject=[Legal%20Notice]%20DMCA%20or%20Copyright`}
            className="block min-w-0 rounded-mds-md border border-mds-input bg-mds-surface p-mds-4 transition-colors hover:bg-mds-secondary"
          >
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-rust)]">
              Legal
            </span>
            <h3 className="mt-2 text-base font-semibold text-[var(--ink-900)]">
              DMCA & Legal Notices
            </h3>
            <p className="mt-1 text-xs leading-5 text-[var(--ink-700)]">
              Submit intellectual property inquiries, trademark notices, or formal legal correspondence.
            </p>
          </a>

          <a
            href={`mailto:${SITE_CONTACT_EMAIL}?subject=[Accessibility]%20A11y%20Feedback`}
            className="block min-w-0 rounded-mds-md border border-mds-input bg-mds-surface p-mds-4 transition-colors hover:bg-mds-secondary"
          >
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-rust)]">
              Usability
            </span>
            <h3 className="mt-2 text-base font-semibold text-[var(--ink-900)]">
              Accessibility Feedback
            </h3>
            <p className="mt-1 text-xs leading-5 text-[var(--ink-700)]">
              Share suggestions for screen reader compatibility, keyboard navigation, or color contrast.
            </p>
          </a>
        </div>
      </>
    ),
  },
  {
    id: "bug-reports",
    title: "How to Report a Bug or Calculation Error",
    content: (
      <>
        <p className="text-sm leading-7 text-[var(--ink-700)]">
          When reporting a technical problem, including the following specifics allows us to diagnose and patch
          the issue swiftly:
        </p>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-[var(--ink-700)]">
          <li><strong>Tool URL:</strong> The specific page URL (e.g. <code className="font-mono text-xs">/creatinine-clearance-calculator</code>).</li>
          <li><strong>Environment:</strong> Your operating system (macOS, Windows, Linux, iOS, Android) and browser version (Chrome 124, Safari 17, Firefox 125).</li>
          <li><strong>Sample Input:</strong> The non-sensitive input string, formula values, or test file that caused the unexpected result.</li>
          <li><strong>Expected vs. Observed Result:</strong> What you expected the tool to calculate or render versus what actually occurred.</li>
          <li><strong>Console Output:</strong> Any red error messages logged to your browser&apos;s Developer Console (F12 &rarr; Console).</li>
        </ul>
      </>
    ),
  },
  {
    id: "feature-requests",
    title: "Requesting New Tools or Formats",
    content: (
      <>
        <p className="text-sm leading-7 text-[var(--ink-700)]">
          We are constantly expanding our collection of in-browser utilities. When suggesting a tool, please consider:
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-xs leading-6 text-[var(--ink-700)]">
          <li>Can the tool execute 100% locally in the browser without requiring external paid server APIs?</li>
          <li>What common file formats, standard specifications, or mathematical formulas should it support?</li>
          <li>Who is the primary audience (developers, designers, students, researchers, everyday web users)?</li>
        </ul>
      </>
    ),
  },
  {
    id: "dmca-copyright",
    title: "DMCA, Copyright & Legal Notices",
    content: (
      <>
        <p className="text-sm leading-7 text-[var(--ink-700)]">
          {SITE_NAME} respects intellectual property rights. If you believe that content on our website infringes
          upon your copyright or trademark, please submit a formal notice containing:
        </p>
        <ol className="list-decimal space-y-1.5 pl-5 text-xs leading-6 text-[var(--ink-700)]">
          <li>Physical or electronic signature of the authorized copyright holder or legal representative.</li>
          <li>Clear identification of the copyrighted work claimed to have been infringed.</li>
          <li>The exact URL on {SITE_NAME} where the allegedly infringing material is located.</li>
          <li>Your contact information (name, postal address, telephone number, and email address).</li>
          <li>A statement that you have a good-faith belief that the disputed use is not authorized by the copyright owner, its agent, or the law.</li>
          <li>A statement, under penalty of perjury, that the information in your notice is accurate.</li>
        </ol>
      </>
    ),
  },
  {
    id: "security-disclosure",
    title: "Responsible Security Vulnerability Disclosure",
    content: (
      <>
        <p className="text-sm leading-7 text-[var(--ink-700)]">
          We value the contributions of security researchers. If you discover a security vulnerability or header
          misconfiguration on {SITE_NAME}, please report it responsibly:
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-xs leading-6 text-[var(--ink-700)]">
          <li>Email details to <code className="font-mono text-xs">{SITE_CONTACT_EMAIL}</code> with the subject <code className="font-mono text-xs">[SECURITY DISCLOSURE]</code>.</li>
          <li>Provide reasonable time for our team to remediate the issue prior to public disclosure.</li>
          <li>Do not attempt to access other users&apos; devices or disrupt our edge hosting infrastructure.</li>
        </ul>
      </>
    ),
  },
  {
    id: "accessibility-feedback",
    title: "Accessibility & Usability Inquiries",
    content: (
      <>
        <p className="text-sm leading-7 text-[var(--ink-700)]">
          We are dedicated to ensuring digital accessibility for all users, including individuals with visual,
          auditory, motor, or cognitive disabilities. We aim to conform with WCAG 2.1 AA guidelines across the tool collection.
          If you encounter accessibility barriers, keyboard navigation traps, or screen reader difficulties, please
          let us know so we can implement remediations promptly.
        </p>
      </>
    ),
  },
  {
    id: "support-faq",
    title: "Support & Service FAQ",
    content: (
      <>

        <div className="space-y-3">
          <details className="rounded-mds-md border border-mds-border bg-mds-surface p-mds-4">
            <summary className="cursor-pointer text-sm font-semibold text-[var(--ink-900)]">
              Can I use tool outputs for commercial client projects?
            </summary>
            <p className="mt-2 text-xs leading-6 text-[var(--ink-700)]">
              Yes. You retain 100% intellectual property ownership of all minified code, converted images,
              generated SVG assets, and calculations. You are free to incorporate them into commercial projects,
              client deliverables, or proprietary applications without licensing fees.
            </p>
          </details>

          <details className="rounded-mds-md border border-mds-border bg-mds-surface p-mds-4">
            <summary className="cursor-pointer text-sm font-semibold text-[var(--ink-900)]">
              Do you offer paid enterprise or dedicated API endpoints?
            </summary>
            <p className="mt-2 text-xs leading-6 text-[var(--ink-700)]">
              Our tools are intentionally engineered to execute client-side in the browser to maintain zero-cost
              and total data privacy. We do not provide server-side cloud APIs. If you need offline capability,
              you can install the website as a Progressive Web App (PWA) on your device.
            </p>
          </details>

          <details className="rounded-mds-md border border-mds-border bg-mds-surface p-mds-4">
            <summary className="cursor-pointer text-sm font-semibold text-[var(--ink-900)]">
              How do I suggest a new calculator or converter?
            </summary>
            <p className="mt-2 text-xs leading-6 text-[var(--ink-700)]">
              Send an email to <a href={`mailto:${SITE_CONTACT_EMAIL}`} className="underline text-[var(--accent-rust)]">{SITE_CONTACT_EMAIL}</a>{" "}
              with your idea, the mathematical formula or transformation specification, and any reference documentation.
            </p>
          </details>
        </div>
      </>
    ),
  },
]

export default function ContactPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Contact & Support", item: `${SITE_URL}/contact` },
        ],
      },
      {
        "@type": "ContactPage",
        "@id": `${SITE_URL}/contact#webpage`,
        url: `${SITE_URL}/contact`,
        name: `Contact & Support | ${SITE_NAME}`,
        description: `Official contact information and support channels for ${SITE_NAME}.`,
        datePublished: "2026-07-02",
        dateModified: "2026-10-01",
        inLanguage: "en-US",
        mainEntity: {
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

      <LegalPageTemplate
        title="Contact & Support"
        description="Have a question, identified a calculation discrepancy, want to suggest a new browser utility, or need to send a legal notice? Reach our engineering and editorial team directly."
        currentPath="/contact"
        effectiveDate={LEGAL_EFFECTIVE_DATE}
        lastReviewedDate="October 2026"
        stats={STATS}
        sections={sections}
      />
    </>
  )
}
