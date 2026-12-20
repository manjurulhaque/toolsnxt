import type { Metadata } from "next"
import Link from "next/link"
import type { LegalStat } from "@/components/legal-page-layout"
import { LEGAL_EFFECTIVE_DATE, LEGAL_LAST_MODIFIED_DATE, SITE_CONTACT_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site"
import { LegalPageTemplate } from "@/templates/legal-page-template"

export const metadata: Metadata = {
  title: `Terms of Use | Service Conditions | ${SITE_NAME}`,
  description: `Terms of use governing access to ${SITE_NAME}. Learn about permitted usage, user ownership of generated files, mathematical precision limits, and service warranties.`,
  alternates: {
    canonical: `${SITE_URL}/terms`,
  },
  openGraph: {
    title: `Terms of Use | ${SITE_NAME}`,
    description: `Terms of use and service conditions for ${SITE_NAME} web utilities.`,
    url: `${SITE_URL}/terms`,
  },
}

const STATS: LegalStat[] = [
  {
    label: "File Ownership",
    value: "Your rights retained",
    description: "You keep the rights you hold in your inputs and outputs, subject to others' rights.",
  },
  {
    label: "Permitted Use",
    value: "Free for lawful use",
    description: "Personal, educational and commercial use is permitted under these terms.",
  },
  {
    label: "Execution",
    value: "Local Hardware",
    description: "Utilities run in your browser sandbox without remote server queues.",
  },
  {
    label: "Warranty",
    value: "As-Is Basis",
    description: "Tools are provided for convenience with open verification encouraged.",
  },
]

const sections = [
  {
    id: "acceptance",
    title: "Acceptance of Terms & Eligibility",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          These terms explain the conditions for using {SITE_NAME}, including its calculators, converters, generators and guides (the &quot;Service&quot;).
          By using the Service, you agree to these Terms of Use. If you do not agree, please stop using the website.
        </p>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          You must be old enough to agree to these terms in your jurisdiction, or have valid consent from a parent or guardian.
          Please review our <Link href="/privacy" className="font-semibold text-mds-primary underline">Privacy Policy</Link> and <Link href="/disclaimer" className="font-semibold text-mds-primary underline">Disclaimer</Link> to understand how the tools handle information and the limits of their results.
        </p>
      </>
    ),
  },
  {
    id: "service-nature",
    title: "Nature of Services & Local Client Execution",
    navigationTitle: "Nature of Services & Local Execution",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          Our tools work inside your web browser. Your device supplies the processing power, memory and storage used to convert images, organize documents,
          format code and calculate results. You can start using the public tools without an account or a subscription.
        </p>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          Performance varies with your device and browser. Large images, complex documents and long files may use significant memory, take longer to process, or fail on a device with limited resources.
          Keep original copies, and save useful results before closing or reloading a tool. Cached tools may be available offline when the browser has saved their required resources.
        </p>
      </>
    ),
  },
  {
    id: "acceptable-use",
    title: "Acceptable Use & Prohibited Conduct",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          We grant you a non-exclusive, revocable, non-transferable license to use the Service for lawful personal, educational and commercial work.
          For example, you may prepare documents for a client, check calculations for coursework or format your own source code. You agree to avoid the following conduct.
        </p>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-mds-muted-foreground">
          <li>
            Engage in automated scraping or denial-of-service (DoS) activities intended to disrupt the edge CDN hosting
            infrastructure or interfere with other users&apos; access.
          </li>
          <li>
            Attempt to bypass, alter, or tamper with security headers, CORS directives, or software integrity mechanisms.
          </li>
          <li>
            Utilize the tools to convert, generate, or distribute malicious code, trojans, phishing assets, or unlawfully
            obtained copyrighted content.
          </li>
          <li>
            Frame or embed the entire site or individual tools in third-party iframes for commercial resale without
            express written permission.
          </li>
        </ul>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          Please use the tools in a way that respects the law and other people&apos;s rights. If you discover a security problem or an issue that affects availability, follow the responsible disclosure instructions on our <Link href="/contact" className="font-semibold text-mds-primary underline">Contact &amp; Support page</Link>.
        </p>
      </>
    ),
  },
  {
    id: "ownership",
    title: "User Content & Output Ownership",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          <strong>You retain the rights you already hold in your material and the outputs you create.</strong> This includes your own text, code, photographs,
          documents and other data you choose to process. Using a converter or calculator does not transfer those rights to {SITE_NAME}.
        </p>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          {SITE_NAME} claims no ownership or license in your generated outputs. You may use them in personal or commercial projects, provided you have the rights needed to use the underlying material.
          You remain responsible for permissions, licenses and third-party intellectual property rights. Converting someone else&apos;s document or image does not grant you additional rights to it.
        </p>
      </>
    ),
  },
  {
    id: "platform-ip",
    title: "Platform Intellectual Property & Branding",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          The site&apos;s original guides, branding, logos, design assets, software and arrangement of content are protected by applicable intellectual property laws.
          Rights in third-party materials and libraries remain with their respective owners and are governed by their own licenses.
        </p>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          You may not clone, scrape, reproduce or republish our editorial text, layout guides or design assets in bulk without prior written permission, except where applicable law or a license permits it.
          If you want to use our branding or republish material, please contact us with the details of your intended use.
        </p>
      </>
    ),
  },
  {
    id: "precision-limits",
    title: "Computational Limits & Precision Realities",
    navigationTitle: "Computational Limits & Precision",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          We aim for accurate, useful results and explain the methods used in the tool guides. Results still depend on the inputs, the formula and the capabilities of your browser. Consider these limitations when a result matters.
        </p>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-mds-muted-foreground">
          <li>
            <strong>Floating-Point Arithmetic:</strong> Standard JavaScript number implementations use IEEE 754
            double-precision floating-point format, which may yield minor rounding discrepancies at high decimal
            precisions.
          </li>
          <li>
            <strong>Abstract Syntax Tree (AST) Transformations:</strong> Minification and code conversion tools
            rely on syntax parsers (e.g. Terser, CSSO). Complex, highly dynamic, or non-standard syntax (such as
            eval or dynamic property reflection) should always be verified in a staging environment prior to production.
          </li>
          <li>
            <strong>Browser Canvas Color Spaces:</strong> Image conversions rely on the host browser&apos;s HTML5 Canvas
            2D rendering context, which may exhibit subtle color management variations across operating systems.
          </li>
        </ul>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          A value shown to two decimal places may differ from a calculation kept at full precision. A converted or minified file may also behave differently in the system where you plan to use it.
          Check representative cases and keep the source material available so that you can repeat or verify the work.
        </p>
      </>
    ),
  },
  {
    id: "warranty-disclaimer",
    title: "Disclaimer of Warranties (\"AS-IS\" Basis)",
    navigationTitle: "Disclaimer of Warranties",
    content: (
      <>
        <div className="rounded-2xl border border-mds-border bg-mds-secondary p-5 text-sm leading-7 text-mds-foreground">
          <strong>The Service and its tools and content are provided &quot;as is&quot; and &quot;as available&quot;.</strong> To the fullest extent permitted by applicable law,
          {SITE_NAME} disclaims all express and implied warranties, including warranties of merchantability, fitness for a particular purpose and non-infringement.
        </div>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          We work to keep the tools useful and reliable, but cannot promise uninterrupted access, error-free results, compatibility with every browser or immediate correction of defects.
          Nothing in these terms limits rights or protections that cannot be excluded under applicable law.
        </p>
      </>
    ),
  },
  {
    id: "liability-limits",
    title: "Limitation of Liability",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          To the fullest extent permitted by applicable law, {SITE_NAME}, its developers, affiliates and contributors shall not, including in cases of negligence,
          be liable for any direct, indirect, incidental, special, consequential, or punitive damages arising from:
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-xs leading-6 text-mds-muted-foreground">
          <li>The use or inability to use the browser utilities.</li>
          <li>Calculations, estimates, or conversions relied upon for financial, architectural, or medical decisions.</li>
          <li>Loss or corruption of data, corrupted file downloads, or operational interruptions.</li>
          <li>Errors or inaccuracies in minified or converted source code deployed to production systems.</li>
        </ul>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          Subject to rights and remedies that cannot be excluded by applicable law, your sole remedy for dissatisfaction with the Service is to stop using it. Keep backups and verify results before relying on them in important work.
        </p>
      </>
    ),
  },
  {
    id: "indemnification",
    title: "Indemnification",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          To the extent permitted by applicable law, you agree to defend, indemnify and hold harmless {SITE_NAME} and its maintainers from claims,
          liabilities, damages, losses, or expenses (including reasonable attorney&apos;s fees) arising out of or in any
          way connected with your access to or use of the Service, your violation of these Terms, or your infringement
          of any intellectual property or rights of another party.
        </p>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          This covers claims and costs related to your use of the Service, breaches of these terms or infringement of others&apos; rights, subject to the applicable legal limits.
        </p>
      </>
    ),
  },
  {
    id: "open-source",
    title: "Open-Source Software & Dependencies",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          Open-source libraries help us deliver the tools locally in the browser. We use dependencies
          including PDF.js (Apache-2.0), pdf-lib (MIT), SVGO (MIT), CSSO (MIT), Terser (BSD-2-Clause), and js-yaml (MIT).
          Their respective copyrights and licenses belong to their authors. These terms govern your use of the Service and do not replace the licenses that apply to individual dependencies.
        </p>
      </>
    ),
  },
  {
    id: "modifications",
    title: "Service Modifications & Availability",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          We may modify, improve, suspend or discontinue tools or features at any time, without prior notice. We may also revise these terms from time to time.
          The last-modified date above shows when this version was updated. Continued use after revised terms are posted constitutes acceptance, subject to applicable legal requirements.
        </p>
      </>
    ),
  },
  {
    id: "governing-law",
    title: "Governing Law & Dispute Resolution",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          These terms are governed and interpreted in accordance with applicable laws, without regard to conflict-of-law provisions. If a provision is found to be unlawful, void or unenforceable, it will be severed to the applicable extent, and the remaining provisions will continue to apply.
        </p>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          For questions or legal inquiries regarding these terms, please contact us at{" "}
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

export default function TermsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Terms of Use", item: `${SITE_URL}/terms` },
        ],
      },
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/terms#webpage`,
        url: `${SITE_URL}/terms`,
        name: `Terms of Use | ${SITE_NAME}`,
        description: `Terms and conditions governing the use of ${SITE_NAME} browser tools.`,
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
        title="Terms of Use"
        description="Understand how you may use the tools, what rights you retain in your files and outputs, and the responsibilities and limitations that apply."
        currentPath="/terms"
        effectiveDate={LEGAL_EFFECTIVE_DATE}
        lastModifiedDate={LEGAL_LAST_MODIFIED_DATE}
        stats={STATS}
        sections={sections}
      />
    </>
  )
}
