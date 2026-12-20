import type { Metadata } from "next"
import Link from "next/link"
import type { LegalStat } from "@/components/legal-page-layout"
import { browserStorageEntries } from "@/lib/legal-storage"
import { LEGAL_EFFECTIVE_DATE, LEGAL_LAST_MODIFIED_DATE, SITE_CONTACT_EMAIL, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site"
import { LegalPageTemplate } from "@/templates/legal-page-template"

export const metadata: Metadata = {
  title: `Privacy Policy | Zero-Server Processing | ${SITE_NAME}`,
  description: `Learn how ${SITE_NAME} processes files in your browser and handles analytics, browser privacy signals, and local storage.`,
  alternates: {
    canonical: `${SITE_URL}/privacy`,
  },
  openGraph: {
    title: `Privacy Policy | ${SITE_NAME}`,
    description: `Zero-server in-browser data processing privacy policy for ${SITE_NAME}.`,
    url: `${SITE_URL}/privacy`,
  },
}

const STATS: LegalStat[] = [
  {
    label: "Processing",
    value: "100% Client-Side",
    description: "Calculations, image conversions, and PDF tools run in local browser RAM.",
  },
  {
    label: "Server Storage",
    value: "No tool uploads",
    description: "Your files and calculations are processed locally. Site access and support email are separate.",
  },
  {
    label: "Ad Transparency",
    value: "Conditional advertising",
    description: "Potential advertising practices and user choices are described below.",
  },
  {
    label: "Local Storage",
    value: "User Controlled",
    description: "Preferences and saved blood pressure readings stay in your browser and can be cleared by you.",
  },
]

const sections = [
  {
    id: "core-principle",
    title: "Core Architecture: 100% Client-Side In-Browser Execution",
    navigationTitle: "Core Architecture: Client-Side Execution",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          At {SITE_NAME}, you can work with your files and everyday calculations directly in your browser.
          We designed the tools to process your inputs on your device, so you can compress a PDF, resize a photo,
          format code or make a calculation without sending that material to a processing server.
        </p>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          Your browser still needs to load the website and its resources. Hosting and analytics services may receive
          information about the visit, such as the page address and technical connection details. Tool inputs and outputs
          are handled separately from those requests.
          If you choose to load remote images in Markdown Previewer, your browser contacts those image hosts,
          which can see the requested URL and your IP address.
        </p>

        <div className="rounded-2xl border border-mds-border bg-mds-secondary p-4 sm:p-5">
          <h3 className="text-sm font-semibold text-mds-foreground">
            How to check local processing and offline access
          </h3>
          <p className="mt-1 text-xs leading-6 text-mds-muted-foreground">
            Try a sample file after the app has loaded. In your browser&apos;s Network panel, look for the requests made
            while using the tool. Once the app and its resources have been cached, you can also reconnect or switch to
            airplane mode and use the available offline tools. See the <Link href="/offline" className="font-semibold text-mds-primary underline">offline page</Link> for recovery options.
          </p>
        </div>
      </>
    ),
  },
  {
    id: "data-handled",
    title: "Data Processed Locally on Your Machine",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          Most tool inputs and results are held in the current browser session. They normally disappear when you
          reload or close the page. Files you download and records you explicitly save can remain on your device.
          These are examples of information you may choose to enter.
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-mds-border bg-mds-background p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-mds-primary">
              Files & Documents
            </h3>
            <p className="mt-1 text-xs leading-5 text-mds-muted-foreground">
              PDF documents, JPG/PNG/WebP/SVG images, Markdown files, XML sitemaps, and CSV spreadsheets.
            </p>
          </div>
          <div className="rounded-xl border border-mds-border bg-mds-background p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-mds-primary">
              Code & Structured Data
            </h3>
            <p className="mt-1 text-xs leading-5 text-mds-muted-foreground">
              JSON objects, YAML configs, TypeScript interfaces, HTML/CSS/JavaScript source code, and SQL queries.
            </p>
          </div>
          <div className="rounded-xl border border-mds-border bg-mds-background p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-mds-primary">
              Security & Cryptography Inputs
            </h3>
            <p className="mt-1 text-xs leading-5 text-mds-muted-foreground">
              Decoded JWT tokens, generated random passwords, UUID strings, and cryptographic hash inputs (SHA/MD5).
            </p>
          </div>
          <div className="rounded-xl border border-mds-border bg-mds-background p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-mds-primary">
              Health & Financial Figures
            </h3>
            <p className="mt-1 text-xs leading-5 text-mds-muted-foreground">
              Body weight, height, serum creatinine, sleep times, loan principal, and interest rate entries.
            </p>
          </div>
        </div>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          Blood Pressure Log is designed to keep the readings and optional notes you save in local storage so you can return to them later.
          This can be sensitive health information. Use a browser profile you trust, avoid including identifying details in notes when they are unnecessary,
          and remove readings or clear the log when you no longer need them. Downloaded or printed copies are managed separately by you.
        </p>
      </>
    ),
  },
  {
    id: "local-storage",
    title: "Local Browser Storage & User Preferences",
    navigationTitle: "Local Browser Storage & Preferences",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          To remember your choices without requiring an account, the site uses the browser&apos;s
          Web Storage API (<code className="rounded bg-mds-muted px-1 py-0.5 font-mono text-xs">localStorage</code>). The following application keys are stored within your browser profile. The app does not synchronize their contents to a remote account.
        </p>

        <div role="region" aria-label="Local storage table" tabIndex={0} className="overflow-x-auto rounded-mds-md border border-mds-border">
          <table aria-labelledby="local-storage-heading" className="w-full wrap-normal text-left text-mds-body-sm">
            <thead className="border-b border-mds-border bg-mds-secondary text-mds-foreground">
              <tr>
                <th scope="col" className="min-w-52 py-2.5 px-3 font-semibold">Key Name</th>
                <th scope="col" className="min-w-32 py-2.5 px-3 font-semibold">Type</th>
                <th scope="col" className="min-w-56 py-2.5 px-3 font-semibold">Purpose</th>
                <th scope="col" className="min-w-56 py-2.5 px-3 font-semibold">Retention</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mds-border text-mds-muted-foreground">
              {browserStorageEntries.map(({ key, type, purpose, retention }) => (
                <tr key={key}>
                  <th scope="row" className="wrap-anywhere py-2.5 px-3 font-mono font-medium text-mds-foreground">{key}</th>
                  <td className="py-2.5 px-3">{type}</td>
                  <td className="py-2.5 px-3">{purpose}</td>
                  <td className="py-2.5 px-3">{retention}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-xs leading-6 text-mds-muted-foreground">
          Clear history on the homepage removes your recent tool list. Unpin favorites individually, or clear all site data in your browser to remove preferences and saved readings.
          This may also remove cached resources needed for offline use. See our <Link href="/cookies" className="font-semibold text-mds-primary underline">Cookie &amp; Web Storage Policy</Link> for more detail.
        </p>
      </>
    ),
  },
  {
    id: "analytics-telemetry",
    title: "Analytics & Technical Information",
    navigationTitle: "Analytics & Technical Information",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          We use analytics to understand which tools people find useful and how visitors reach the site. These services measure visits and interactions.
          The tool code does not send your file contents, pasted text or calculation values to analytics providers.
        </p>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-mds-muted-foreground">
          <li>
            <strong>Vercel Web Analytics.</strong> Vercel&apos;s analytics service aggregates website usage and uses a temporary request-derived visitor identifier, without using tracking cookies. See <a href="https://vercel.com/docs/analytics/privacy-policy" className="font-semibold text-mds-primary underline">Vercel&apos;s analytics privacy information</a>.
          </li>
          <li>
            <strong>Technical information.</strong> An analytics or hosting request can include page URLs, a referring page, browser or device characteristics, and connection information such as an IP address. Providers may use this to derive approximate location or traffic statistics.
          </li>
          <li>
            <strong>Aggregate reporting.</strong> We use site usage statistics to improve the tools. Vercel Web Analytics is designed to report aggregated usage without persistent cross-site identifiers.
          </li>
          <li>
            <strong>Google Analytics 4 (GA4).</strong> When configured, Google Analytics measures site usage and may place first-party measurement cookies such as <code>_ga</code> and related session cookies. Google describes the data it collects in its <a href="https://support.google.com/analytics/answer/11593727" className="font-semibold text-mds-primary underline">data collection guidance</a>.
          </li>
          <li>
            <strong>Third-party handling.</strong> The services operate under their own privacy terms and settings. Learn more about <a href="https://policies.google.com/technologies/partner-sites" className="font-semibold text-mds-primary underline">how Google uses information from partner websites</a>.
          </li>
          <li>
            <strong>Browser privacy signals:</strong> The site skips Vercel Web Analytics and Google Analytics when
            your browser reports Do Not Track or Global Privacy Control.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "advertising-policy",
    title: "Third-Party Advertising & Google AdSense Disclosures",
    navigationTitle: "Third-Party Advertising & Google AdSense",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          To keep our browser tools free and accessible,
          we may display third-party advertising, including Google AdSense, in the future. The current application has no integrated advertising tag.
          If advertising is enabled, the following practices may apply depending on the provider and your choices.
        </p>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-mds-muted-foreground">
          <li>
            <strong>Third-Party Cookies:</strong> Third-party vendors, including Google, use cookies and web beacons
            to serve ads based on a user&apos;s prior visits to this website or other websites on the Internet.
          </li>
          <li>
            <strong>Personalized Ad Serving:</strong> Google&apos;s use of advertising cookies enables it and its partners
            to serve ads to our users based on their visits to {SITE_DOMAIN} and/or other sites across the World Wide Web.
          </li>
          <li>
            <strong>User Opt-Out Controls:</strong> Users may opt out of personalized advertising at any time by visiting{" "}
            <a
              href="https://www.google.com/settings/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-mds-primary underline hover:text-mds-primary-hover"
            >
              Google Ads Settings
            </a>
            . Alternatively, users can opt out of third-party vendors&apos; use of cookies for personalized advertising by
            visiting{" "}
            <a
              href="https://www.aboutads.info"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-mds-primary underline hover:text-mds-primary-hover"
            >
              www.aboutads.info
            </a>{" "}
            or{" "}
            <a
              href="https://www.youronlinechoices.eu"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-mds-primary underline hover:text-mds-primary-hover"
            >
              Your Online Choices (Europe)
            </a>
            .
          </li>
          <li>
            <strong>Consent and regional choices.</strong> Where applicable, advertising requires appropriate notices and consent or opt-out options. Google requires a certified consent management platform for applicable ad serving in the EEA, UK and Switzerland. See <a href="https://support.google.com/adsense/answer/7670013" className="font-semibold text-mds-primary underline">Google&apos;s consent guidance</a>. This policy describes potential advertising practices, and the site will need to provide the relevant controls if advertising is enabled.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "infrastructure-security",
    title: "Static Infrastructure & Security Headers",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          The website delivers its pages and software resources to your browser. As with other websites, a hosting provider may process network requests and operational logs needed to deliver the service. The application configures HTTP security headers to help protect your browser session.
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-xs leading-6 text-mds-muted-foreground">
          <li>
            <code className="font-mono font-semibold">Strict-Transport-Security:</code> Enforces HTTPS with HSTS
            settings, helping browsers maintain secure HTTPS connections.
          </li>
          <li>
            <code className="font-mono font-semibold">X-Frame-Options: SAMEORIGIN:</code> Prevents unauthorized
            framing and clickjacking attacks.
          </li>
          <li>
            <code className="font-mono font-semibold">X-Content-Type-Options: nosniff:</code> Prevents MIME-type
            confusion attacks.
          </li>
          <li>
            <code className="font-mono font-semibold">Permissions-Policy:</code> Explicitly disables camera,
            microphone, geolocation, and browsing-topics sensor access.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "data-retention-sharing",
    title: "Data Retention, Sharing & Sale Policies",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          Our operational data policy is straightforward:
        </p>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-mds-muted-foreground">
          <li>
            <strong>Account and tool data.</strong> The tools do not require registration, newsletter sign-ups or payment details. Your tool inputs are processed locally. The analytics and hosting described above are distinct from the information you enter into a tool.
          </li>
          <li>
            <strong>Sharing.</strong> We do not sell or rent personal information to data brokers or sell the files or calculations you process. Hosting and analytics providers receive the technical information described in this policy so the site can operate and report usage. Conditional advertising practices are described above.
          </li>
          <li>
            <strong>Tool content.</strong> We do not send your text, code, images or files to AI training services as part of tool processing.
          </li>
        </ul>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          When you email us, your message, email address and any attachments you choose to send are received through email services so we can respond.
          Please use a small non-sensitive example when reporting a problem. Correspondence may be retained for support, security, or legal purposes as needed.
          You can contact us to request deletion of correspondence. Provider-side operational and analytics retention depends on the relevant service and settings.
        </p>
      </>
    ),
  },
  {
    id: "gdpr-ccpa-rights",
    title: "Your Rights under GDPR & CCPA/CPRA",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          Your privacy rights depend on where you live and the laws that apply to the information involved. Where applicable, these may include rights to know about, access, correct, delete, restrict or object to processing, obtain a copy of personal information, or opt out of certain uses and sharing of personal information.
        </p>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          Email <a href={`mailto:${SITE_CONTACT_EMAIL}`} className="font-semibold text-mds-primary underline">{SITE_CONTACT_EMAIL}</a> to describe your request and the information it concerns. We may need to verify your request and respond subject to applicable law and its exceptions. Information stored only in your browser can be removed through the controls described above.
        </p>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          For more information, see the <a href="https://commission.europa.eu/law/law-topic/data-protection/information-individuals_en" className="font-semibold text-mds-primary underline">European Commission&apos;s GDPR rights guidance</a> and the <a href="https://oag.ca.gov/privacy/ccpa" className="font-semibold text-mds-primary underline">California Attorney General&apos;s CCPA guidance</a>. You may also have the right to contact the appropriate privacy authority.
        </p>
      </>
    ),
  },
  {
    id: "children-privacy",
    title: "Children's Privacy (COPPA)",
    navigationTitle: "Children's Privacy (COPPA)",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          {SITE_NAME} is a general-audience utility website. We do not knowingly solicit personal information from children under 13 or children covered by higher applicable age requirements. We ask parents and guardians to supervise children&apos;s use and avoid sending identifying information in support messages. If you believe a child&apos;s personal information has been submitted to us, contact us so we can review the situation and take appropriate action.
        </p>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          The site&apos;s analytics and local storage practices are explained above. For information about children&apos;s privacy protections, see the <a href="https://www.ftc.gov/business-guidance/privacy-security/childrens-privacy" className="font-semibold text-mds-primary underline">FTC&apos;s children&apos;s privacy guidance</a>.
        </p>
      </>
    ),
  },
  {
    id: "security-measures",
    title: "Technical Safeguards & Sandboxing",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          Local file processing reduces the need to transmit your documents over the internet. Browser isolation, packaged tool libraries and security headers help protect the experience. Software and browsers can have vulnerabilities, so use an up-to-date browser and keep copies of important files. Optional analytics scripts and remote images involve the external services described in this policy.
        </p>
      </>
    ),
  },
  {
    id: "updates-contact",
    title: "Policy Updates & Privacy Inquiries",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          We update this policy when features or privacy practices change. The exact last-modified date at the top tells you when this version was updated. Please revisit the page if a new feature changes how you use the tools.
        </p>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          If you have questions, feedback, or verification inquiries regarding our privacy standards, please reach
          out to our data protection contact at{" "}
          <a
            href={`mailto:${SITE_CONTACT_EMAIL}`}
            className="font-semibold text-mds-primary underline hover:text-mds-primary-hover"
          >
            {SITE_CONTACT_EMAIL}
          </a>{" "}
          or visit our{" "}
          <Link
            href="/contact"
            className="font-semibold text-mds-primary underline hover:text-mds-primary-hover"
          >
            Contact & Support page
          </Link>
          .
        </p>
      </>
    ),
  },
]

export default function PrivacyPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Privacy Policy", item: `${SITE_URL}/privacy` },
        ],
      },
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/privacy#webpage`,
        url: `${SITE_URL}/privacy`,
        name: `Privacy Policy | ${SITE_NAME}`,
        description: `Privacy policy and client-side data protection practices of ${SITE_NAME}.`,
        datePublished: "2026-07-02",
        dateModified: LEGAL_LAST_MODIFIED_DATE,
        inLanguage: "en-US",
        publisher: {
          "@type": "Organization",
          name: SITE_NAME,
          url: SITE_URL,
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
        title="Privacy Policy"
        description="Understand how your files and calculations are processed locally, what browser storage and analytics are used, and how to manage your privacy choices."
        currentPath="/privacy"
        effectiveDate={LEGAL_EFFECTIVE_DATE}
        lastModifiedDate={LEGAL_LAST_MODIFIED_DATE}
        stats={STATS}
        sections={sections}
      />
    </>
  )
}
