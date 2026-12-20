import type { Metadata } from "next"
import Link from "next/link"
import type { LegalStat } from "@/components/legal-page-layout"
import { LEGAL_EFFECTIVE_DATE, LEGAL_LAST_MODIFIED_DATE, SITE_CONTACT_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site"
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
    description: "We aim to respond within 24–48 business hours, depending on the request.",
  },
  {
    label: "Privacy Focus",
    value: "Direct contact",
    description: "You choose what information to share in a support email.",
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
        <p className="text-sm leading-7 text-mds-muted-foreground">
          Need help with a tool, found an unexpected result or have an idea for something we could build? We welcome your messages directly by email.
          You do not need a separate support account or ticketing form. A short description and the link to the affected tool are usually enough to begin.
        </p>

        <div className="rounded-mds-lg border border-mds-border bg-mds-muted p-mds-4 sm:p-mds-6">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-mds-primary">
            Official Contact Email
          </p>
          <p className="mt-mds-2 wrap-anywhere font-mds-mono text-mds-h3">
            <a
              href={`mailto:${SITE_CONTACT_EMAIL}`}
              className="underline hover:text-mds-primary-hover transition-colors"
            >
              {SITE_CONTACT_EMAIL}
            </a>
          </p>
          <p className="mt-3 text-xs leading-6 text-mds-muted-foreground">
            We aim to respond within <strong>24 to 48 business hours</strong>, though complex requests may take longer. Our maintainers review support messages. For privacy questions, you can also read our{" "}
            <Link href="/privacy" className="font-semibold text-mds-primary underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          Please avoid sending passwords, health records, financial documents, private source code or other sensitive information. If a bug involves a private file, try to reproduce it with a small sample that you are comfortable sharing.
          If you have already sent a message, you can reply in the same email thread with additional details.
        </p>
      </>
    ),
  },
  {
    id: "inquiry-categories",
    title: "Categorized Inquiry Guidelines",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          Choose the category that best describes your message. Each card opens your email app with a suggested subject, making it easier to tell us what you need help with.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <a
            href={`mailto:${SITE_CONTACT_EMAIL}?subject=[Bug%20Report]%20Tool%20Issue`}
            className="block min-w-0 rounded-mds-md border border-mds-input bg-mds-surface p-mds-4 transition-colors hover:bg-mds-secondary"
          >
            <span className="text-xs font-bold uppercase tracking-wider text-mds-primary">
              Technical
            </span>
            <h3 className="mt-2 text-base font-semibold text-mds-foreground">
              Bug Reports & Errors
            </h3>
            <p className="mt-1 text-xs leading-5 text-mds-muted-foreground">
              Tell us about a wrong result, a file that fails to open, or an interface that behaves unexpectedly.
            </p>
          </a>

          <a
            href={`mailto:${SITE_CONTACT_EMAIL}?subject=[Feature%20Request]%20New%20Tool%20Suggestion`}
            className="block min-w-0 rounded-mds-md border border-mds-input bg-mds-surface p-mds-4 transition-colors hover:bg-mds-secondary"
          >
            <span className="text-xs font-bold uppercase tracking-wider text-mds-primary">
              Enhancement
            </span>
            <h3 className="mt-2 text-base font-semibold text-mds-foreground">
              Feature & Tool Requests
            </h3>
            <p className="mt-1 text-xs leading-5 text-mds-muted-foreground">
              Tell us which task you would like to complete more easily or which format you need.
            </p>
          </a>

          <a
            href={`mailto:${SITE_CONTACT_EMAIL}?subject=[Legal%20Notice]%20DMCA%20or%20Copyright`}
            className="block min-w-0 rounded-mds-md border border-mds-input bg-mds-surface p-mds-4 transition-colors hover:bg-mds-secondary"
          >
            <span className="text-xs font-bold uppercase tracking-wider text-mds-primary">
              Legal
            </span>
            <h3 className="mt-2 text-base font-semibold text-mds-foreground">
              DMCA & Legal Notices
            </h3>
            <p className="mt-1 text-xs leading-5 text-mds-muted-foreground">
              Submit intellectual property inquiries, trademark notices, or formal legal correspondence.
            </p>
          </a>

          <a
            href={`mailto:${SITE_CONTACT_EMAIL}?subject=[Accessibility]%20A11y%20Feedback`}
            className="block min-w-0 rounded-mds-md border border-mds-input bg-mds-surface p-mds-4 transition-colors hover:bg-mds-secondary"
          >
            <span className="text-xs font-bold uppercase tracking-wider text-mds-primary">
              Usability
            </span>
            <h3 className="mt-2 text-base font-semibold text-mds-foreground">
              Accessibility Feedback
            </h3>
            <p className="mt-1 text-xs leading-5 text-mds-muted-foreground">
              Tell us about difficult keyboard controls, screen reader behavior, text size or contrast.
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
        <p className="text-sm leading-7 text-mds-muted-foreground">
          A good bug report helps us reproduce what happened. Start with a brief sentence describing the issue, then include whatever details you know from the list below.
        </p>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-mds-muted-foreground">
          <li><strong>Tool URL:</strong> The specific page URL (e.g. <code className="font-mono text-xs">/creatinine-clearance-calculator</code>).</li>
          <li><strong>Environment:</strong> Your operating system (macOS, Windows, Linux, iOS, Android) and browser version (Chrome 124, Safari 17, Firefox 125).</li>
          <li><strong>Sample Input:</strong> The non-sensitive input string, formula values, or test file that caused the unexpected result.</li>
          <li><strong>Expected vs. Observed Result:</strong> What you expected the tool to calculate or render versus what actually occurred.</li>
          <li><strong>Console Output:</strong> Any relevant error messages from the browser&apos;s developer console, with private details removed.</li>
        </ul>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          For example, &quot;I used PDF Page Organizer on Firefox on Windows. After moving the last page to the beginning, the downloaded PDF had the wrong order. I can reproduce it with a three-page test file.&quot;
          If the problem happens only offline, after changing a setting, or at a particular step, mention that as well.
        </p>
      </>
    ),
  },
  {
    id: "feature-requests",
    title: "Requesting New Tools or Formats",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          We welcome ideas for new tools and improvements to the existing ones. Tell us about the task you need to complete and what would make it easier. These questions can help you describe your idea.
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-xs leading-6 text-mds-muted-foreground">
          <li>Can the tool execute 100% locally in the browser without requiring external paid server APIs?</li>
          <li>What common file formats, standard specifications, or mathematical formulas should it support?</li>
          <li>Who is the primary audience (developers, designers, students, researchers, everyday web users)?</li>
        </ul>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          A short example workflow is often helpful. If you know a standard, formula or file specification you need us to support, include a link to the relevant reference. We consider feasibility, usefulness, privacy and maintenance effort when prioritizing requests.
        </p>
      </>
    ),
  },
  {
    id: "dmca-copyright",
    title: "DMCA, Copyright & Legal Notices",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          {SITE_NAME} respects intellectual property rights. If you believe material published on the site infringes your copyright, send a notice with the information below. For trademark or other legal concerns, explain the rights involved and the specific issue.
        </p>
        <ol className="list-decimal space-y-1.5 pl-5 text-xs leading-6 text-mds-muted-foreground">
          <li>Physical or electronic signature of the authorized copyright holder or legal representative.</li>
          <li>Clear identification of the copyrighted work claimed to have been infringed.</li>
          <li>The exact URL on {SITE_NAME} where the allegedly infringing material is located.</li>
          <li>Your contact information (name, postal address, telephone number, and email address).</li>
          <li>A statement that you have a good-faith belief that the disputed use is not authorized by the copyright owner, its agent, or the law.</li>
          <li>A statement that the notice is accurate, and under penalty of perjury that you are authorized to act on behalf of the owner of the right allegedly infringed.</li>
        </ol>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          We will review the information provided and may contact you for clarification. For information about U.S. copyright notices, see the <a href="https://www.copyright.gov/512/" className="font-semibold text-mds-primary underline">U.S. Copyright Office&apos;s Section 512 guidance</a>.
        </p>
      </>
    ),
  },
  {
    id: "security-disclosure",
    title: "Responsible Security Vulnerability Disclosure",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          We value the contributions of security researchers. If you discover a security vulnerability or header
          misconfiguration on {SITE_NAME}, please report it responsibly:
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-xs leading-6 text-mds-muted-foreground">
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
        <p className="text-sm leading-7 text-mds-muted-foreground">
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
            <summary className="cursor-pointer text-sm font-semibold text-mds-foreground">
              Can I use tool outputs for commercial client projects?
            </summary>
            <p className="mt-2 text-xs leading-6 text-mds-muted-foreground">
              Yes. You can use outputs in commercial projects without a fee from us, provided you have the rights to the materials you process and comply with the Terms of Use. Using a tool does not grant additional rights in another person&apos;s content.
            </p>
          </details>

          <details className="rounded-mds-md border border-mds-border bg-mds-surface p-mds-4">
            <summary className="cursor-pointer text-sm font-semibold text-mds-foreground">
              Do you offer paid enterprise or dedicated API endpoints?
            </summary>
            <p className="mt-2 text-xs leading-6 text-mds-muted-foreground">
              We currently provide browser tools rather than a server-side API service. For offline use, open the tools while connected so the app can cache the resources it needs. Installation is available where your browser supports it.
            </p>
          </details>
          <details className="rounded-mds-md border border-mds-border bg-mds-surface p-mds-4">
            <summary className="cursor-pointer text-sm font-semibold text-mds-foreground">Can you recover a file or calculation I did not save?</summary>
            <p className="mt-2 text-sm leading-7 text-mds-muted-foreground">Tool inputs and generated files are processed locally. We cannot retrieve an unsaved file from your browser session. Check your device&apos;s downloads or the relevant tool if it offers local saved records.</p>
          </details>
          <details className="rounded-mds-md border border-mds-border bg-mds-surface p-mds-4">
            <summary className="cursor-pointer text-sm font-semibold text-mds-foreground">How can I make a privacy or accessibility request?</summary>
            <p className="mt-2 text-sm leading-7 text-mds-muted-foreground">Email us with a brief description of your request. For accessibility, include the page, device and any assistive technology involved. For privacy, see the <Link href="/privacy" className="font-semibold text-mds-primary underline">Privacy Policy</Link> for available choices and contact information.</p>
          </details>

          <details className="rounded-mds-md border border-mds-border bg-mds-surface p-mds-4">
            <summary className="cursor-pointer text-sm font-semibold text-mds-foreground">
              How do I suggest a new calculator or converter?
            </summary>
            <p className="mt-2 text-xs leading-6 text-mds-muted-foreground">
              Send an email to <a href={`mailto:${SITE_CONTACT_EMAIL}`} className="underline text-mds-primary">{SITE_CONTACT_EMAIL}</a>{" "}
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
        dateModified: LEGAL_LAST_MODIFIED_DATE,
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
        description="Have a question, found a problem with a tool, or want to share an idea? Here is how to contact our maintainers for help, feedback, privacy requests or legal inquiries."
        currentPath="/contact"
        effectiveDate={LEGAL_EFFECTIVE_DATE}
        lastModifiedDate={LEGAL_LAST_MODIFIED_DATE}
        stats={STATS}
        sections={sections}
      />
    </>
  )
}
