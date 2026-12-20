import type { Metadata } from "next"
import Link from "next/link"
import type { LegalStat } from "@/components/legal-page-layout"
import { browserStorageEntries } from "@/lib/legal-storage"
import { LEGAL_EFFECTIVE_DATE, LEGAL_LAST_MODIFIED_DATE, SITE_CONTACT_EMAIL, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site"
import { LegalPageTemplate } from "@/templates/legal-page-template"
import {
  BrowserChromeIcon,
  BrowserFirefoxIcon,
  BrowserSafariIcon,
  ChartBarIcon,
  CheckCircleIcon,
  CloudOffIcon,
  CookieIcon,
  DatabaseIcon,
  ExternalLinkIcon,
  KeyIcon,
  MailIcon,
  ShieldCheckIcon,
  ShieldLockIcon,
  SlidersIcon,
  TrashIcon,
} from "@/components/icons"

export const metadata: Metadata = {
  title: `Cookie & Web Storage Policy | ${SITE_NAME}`,
    description: `Learn how ${SITE_NAME} uses browser preferences, saved tool records, offline caches, analytics cookies, and conditional advertising disclosures.`,
  alternates: {
    canonical: `${SITE_URL}/cookies`,
  },
  openGraph: {
    title: `Cookie & Storage Policy | ${SITE_NAME}`,
    description: `Full transparency report on cookies and local web storage on ${SITE_NAME}.`,
    url: `${SITE_URL}/cookies`,
  },
}

const STATS: LegalStat[] = [
  {
    label: "Ad Transparency",
    value: "Conditional advertising",
    description: "Potential advertising cookies and user choices are described below.",
    icon: <ShieldCheckIcon className="h-4 w-4" />,
  },
  {
    label: "Local Storage Keys",
    value: `${browserStorageEntries.length} app keys`,
    description: "Remember preferences, recent and favorite tools, and saved blood pressure readings.",
    icon: <KeyIcon className="h-4 w-4" />,
  },
  {
    label: "Server Transmission",
    value: "Local storage",
    description: "The app does not synchronize the contents of these keys to a remote account.",
    icon: <CloudOffIcon className="h-4 w-4" />,
  },
  {
    label: "Analytics",
    value: "Two services",
    description: "Vercel analytics uses no cookies. Optional Google Analytics may use measurement cookies.",
    icon: <ChartBarIcon className="h-4 w-4" />,
  },
]

const sections = [
  {
    id: "overview",
    title: "Overview & Core Philosophy",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          This page explains what your browser remembers when you use {SITE_NAME}, why that information is saved,
          and how you can remove it. You can use the tools without creating an account.
        </p>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          The application saves preferences and certain records in local storage. The service worker also caches the app for offline use.
          Analytics providers may use cookies or other measurement techniques, and the current application has no advertising tag.
        </p>
        <div className="flex items-start gap-3 rounded-2xl border border-mds-success-border bg-mds-success-subtle p-4 text-xs leading-6 text-mds-success-text sm:items-center">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-mds-success-subtle text-mds-success-text">
            <ShieldCheckIcon className="h-4 w-4" />
          </span>
          <p>
            <strong>Local tool processing.</strong> Your files and calculation inputs are handled on your device. See our <Link href="/privacy" className="font-semibold underline">Privacy Policy</Link> for analytics, hosting and email disclosures.
          </p>
        </div>
      </>
    ),
  },
  {
    id: "cookies-vs-storage",
    title: "Understanding Cookies vs. Modern HTML5 Web Storage",
    navigationTitle: "Cookies vs. HTML5 Local Storage",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          Cookies and local storage both help websites remember information. They work differently, and browsers give you separate controls for managing them.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-mds-border bg-mds-background p-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-mds-accent text-mds-primary">
                <CookieIcon className="h-4 w-4" />
              </span>
              <h3 className="text-sm font-bold text-mds-foreground">Traditional HTTP Cookies</h3>
            </div>
            <p className="mt-3 text-xs leading-6 text-mds-muted-foreground">
              Small values that websites can ask a browser to store. The browser may attach matching cookies to network requests,
              depending on their settings and the browser&apos;s cookie rules. Analytics and advertising services may use them for measurement or identification.
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-mds-primary">
              <ShieldCheckIcon className="h-4 w-4 shrink-0" />
              <span>Analytics cookie use depends on which provider is enabled.</span>
            </div>
          </div>

          <div className="rounded-2xl border border-mds-success-border bg-mds-surface p-5 shadow-xs">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-mds-success-subtle text-mds-success-text">
                <DatabaseIcon className="h-4 w-4" />
              </span>
              <h3 className="text-sm font-bold text-mds-foreground">HTML5 Local Storage (localStorage)</h3>
            </div>
            <p className="mt-3 text-xs leading-6 text-mds-muted-foreground">
              Local storage lets this site save named values in your browser profile. These values are available on future visits to the same origin.
              The browser does not automatically attach them to HTTP requests.
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-mds-success-text">
              <CheckCircleIcon className="h-4 w-4 shrink-0 text-mds-success-text" />
              <span>Used to remember preferences and the readings you choose to save.</span>
            </div>
          </div>
        </div>
      </>
    ),
  },
  {
    id: "inventory",
    title: "Complete Inventory of Client Storage Keys",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          The following table lists the seven application-owned local storage keys we use. Analytics cookies and the offline cache are described separately below.
        </p>

        <div role="region" aria-label="Client storage keys table" tabIndex={0} className="overflow-x-auto rounded-2xl border border-mds-border">
          <table aria-labelledby="inventory-heading" className="w-full wrap-normal text-left text-mds-body-sm">
            <thead className="border-b border-mds-border bg-mds-secondary text-mds-foreground">
              <tr>
                <th scope="col" className="min-w-52 py-3 px-4 font-semibold">Key Identifier</th>
                <th scope="col" className="min-w-32 py-3 px-4 font-semibold">Mechanism</th>
                <th scope="col" className="min-w-56 py-3 px-4 font-semibold">Content Stored</th>
                <th scope="col" className="min-w-56 py-3 px-4 font-semibold">Expiration</th>
                <th scope="col" className="min-w-36 py-3 px-4 font-semibold">Sent to Server?</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mds-border bg-mds-surface text-mds-muted-foreground">
              {browserStorageEntries.map(({ key, purpose, retention }) => (
                <tr key={key}>
                  <th scope="row" className="wrap-anywhere py-3 px-4 font-mono font-bold text-mds-foreground">{key}</th>
                  <td className="py-3 px-4">localStorage</td>
                  <td className="py-3 px-4">{purpose}</td>
                  <td className="py-3 px-4">{retention}</td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1 font-semibold text-mds-success-text">
                      <CheckCircleIcon className="h-3.5 w-3.5 shrink-0" />
                      No (Local Only)
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          Blood Pressure Log saves health-related information you enter, including optional notes. Anyone with access to the same browser profile may be able to view saved readings.
          Use its Clear log control or remove individual readings when you are finished. Clearing all website data removes the record as well as other preferences.
        </p>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          The service worker uses browser Cache Storage to save application pages, styles, scripts, icons and processing resources. This is what lets cached tools open when you lose your internet connection.
          Clearing site data may remove those resources. The local cache is separate from the documents and outputs you download.
        </p>
      </>
    ),
  },
  {
    id: "advertising-policy",
    title: "Third-Party Advertising Cookies & Google AdSense",
    navigationTitle: "Third-Party Advertising & Google AdSense",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          We may introduce advertisements to help fund hosting and development. The current application does not include an advertising tag.
          If a provider such as Google AdSense is enabled, its cookies and advertising preferences may work as described below, subject to applicable consent and opt-out choices.
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-mds-border bg-mds-surface p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-mds-accent text-mds-primary">
                <CookieIcon className="h-3.5 w-3.5" />
              </span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-mds-foreground">
                Google Advertising Cookies
              </h3>
            </div>
            <p className="mt-2 text-xs leading-5 text-mds-muted-foreground">
              Third-party vendors, including Google, may use cookies (such as <code className="font-mono text-xs">__gads</code>, <code className="font-mono text-xs">__gpi</code>, or IDE cookies) to serve and measure ads based on visits to {SITE_DOMAIN} or other websites.
            </p>
          </div>

          <div className="rounded-xl border border-mds-border bg-mds-surface p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-mds-success-subtle text-mds-success-text">
                <ShieldCheckIcon className="h-3.5 w-3.5" />
              </span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-mds-foreground">
                Frequency Capping & Fraud Prevention
              </h3>
            </div>
            <p className="mt-2 text-xs leading-5 text-mds-muted-foreground">
              Cookies help ensure you do not see the same advertisement repeatedly and assist in combating invalid traffic and click-fraud.
            </p>
          </div>

          <div className="rounded-xl border border-mds-border bg-mds-surface p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-mds-warning-subtle text-mds-warning-text">
                <SlidersIcon className="h-3.5 w-3.5" />
              </span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-mds-foreground">
                Personalized vs. Non-Personalized Ads
              </h3>
            </div>
            <p className="mt-2 text-xs leading-5 text-mds-muted-foreground">
              Depending on jurisdiction and consent, ads may be personalized based on general interests or non-personalized (contextual to the active tool).
            </p>
          </div>

          <div className="rounded-xl border border-mds-border bg-mds-surface p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-mds-information-subtle text-mds-information-text">
                <ExternalLinkIcon className="h-3.5 w-3.5" />
              </span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-mds-foreground">
                Opt-Out Options & Controls
              </h3>
            </div>
            <p className="mt-2 text-xs leading-5 text-mds-muted-foreground">
              Manage personalized advertising directly via{" "}
              <a
                href="https://www.google.com/settings/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-mds-primary underline hover:text-mds-primary-hover"
              >
                Google Ads Settings
              </a>
              ,{" "}
              <a
                href="https://www.aboutads.info"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-mds-primary underline hover:text-mds-primary-hover"
              >
                aboutads.info
              </a>
              , or{" "}
              <a
                href="https://www.youronlinechoices.eu"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-mds-primary underline hover:text-mds-primary-hover"
              >
                Your Online Choices
              </a>
              .
            </p>
          </div>
        </div>
      </>
    ),
  },
  {
    id: "analytics",
    title: "Analytics, Measurement Cookies & Privacy",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          Vercel Web Analytics helps us see which pages receive visits without using tracking cookies. When Google Analytics 4 is configured, it provides additional usage measurement and may create measurement cookies.
        </p>
        <div className="space-y-2 rounded-2xl border border-mds-border bg-mds-surface p-5 shadow-xs">
          <div className="flex items-start gap-2.5 text-xs leading-6 text-mds-muted-foreground">
            <CheckCircleIcon className="mt-1 h-4 w-4 shrink-0 text-mds-success-text" />
            <span>Vercel Web Analytics does not rely on browser cookies for its measurements.</span>
          </div>
          <div className="flex items-start gap-2.5 text-xs leading-6 text-mds-muted-foreground">
            <CheckCircleIcon className="mt-1 h-4 w-4 shrink-0 text-mds-success-text" />
            <span>Vercel reports aggregate measurements and avoids persistent identifiers that follow visitors across unrelated websites.</span>
          </div>
          <div className="flex items-start gap-2.5 text-xs leading-6 text-mds-muted-foreground">
            <CheckCircleIcon className="mt-1 h-4 w-4 shrink-0 text-mds-success-text" />
            <span>Vercel uses a temporary request-derived identifier that expires within 24 hours. See <a href="https://vercel.com/docs/analytics/privacy-policy" className="font-semibold text-mds-primary underline">its privacy information</a>.</span>
          </div>
          <div className="flex items-start gap-2.5 text-xs leading-6 text-mds-muted-foreground">
            <CheckCircleIcon className="mt-1 h-4 w-4 shrink-0 text-mds-success-text" />
            <span>When GA4 is enabled, cookies such as <code>_ga</code> and <code>_ga_&lt;container-id&gt;</code> may identify a visitor or session. Retention depends on Google&apos;s configuration and browser settings. See <a href="https://support.google.com/analytics/answer/11397207" className="font-semibold text-mds-primary underline">Google&apos;s cookie information</a>.</span>
          </div>
        </div>
      </>
    ),
  },
  {
    id: "management-guide",
    title: "How to Inspect, Clear & Disable Browser Storage",
    navigationTitle: "How to Inspect, Clear & Disable Storage",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          You can manage browser data using the controls below. The exact settings names may vary depending on your browser and version. Save any important files or records before clearing site data.
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-mds-border bg-mds-surface p-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-mds-accent text-mds-primary">
                <TrashIcon className="h-4 w-4" />
              </span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-mds-primary">
                Method 1: Instant In-App Reset
              </h3>
            </div>
            <p className="mt-2 text-xs leading-5 text-mds-muted-foreground">
              Navigate to the <Link href="/" className="font-semibold underline text-mds-primary">Homepage</Link>{" "}
              and locate the &quot;Recently Visited&quot; section. Clicking the &quot;Clear history&quot; button immediately
              wipes your recent tools log.
            </p>
          </div>

          <div className="rounded-xl border border-mds-border bg-mds-surface p-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-mds-information-subtle text-mds-information-text">
                <BrowserChromeIcon className="h-4 w-4" />
              </span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-mds-foreground">
                Method 2: Google Chrome & Microsoft Edge
              </h3>
            </div>
            <p className="mt-2 text-xs leading-5 text-mds-muted-foreground">
              Press <kbd className="rounded border border-mds-border bg-mds-muted px-1 py-0.5 font-mono text-[11px]">F12</kbd> &rarr; Application tab &rarr; Storage &rarr; Local Storage &rarr; Click <code className="font-mono">Clear Site Data</code>.
            </p>
          </div>

          <div className="rounded-xl border border-mds-border bg-mds-surface p-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-mds-warning-subtle text-mds-warning-text">
                <BrowserFirefoxIcon className="h-4 w-4" />
              </span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-mds-foreground">
                Method 3: Mozilla Firefox
              </h3>
            </div>
            <p className="mt-2 text-xs leading-5 text-mds-muted-foreground">
              Settings &rarr; Privacy & Security &rarr; Cookies and Site Data &rarr; Manage Data &rarr; Search &quot;{SITE_DOMAIN}&quot; &rarr; Remove Selected.
            </p>
          </div>

          <div className="rounded-xl border border-mds-border bg-mds-surface p-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-mds-information-subtle text-mds-information-text">
                <BrowserSafariIcon className="h-4 w-4" />
              </span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-mds-foreground">
                Method 4: Apple Safari (macOS & iOS)
              </h3>
            </div>
            <p className="mt-2 text-xs leading-5 text-mds-muted-foreground">
              Safari Settings &rarr; Privacy &rarr; Manage Website Data &rarr; Remove data for &quot;{SITE_DOMAIN}&quot;.
            </p>
          </div>
        </div>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          Clear history only resets your recent tool list. Preferences can be changed in the header, favorites can be unpinned, and Blood Pressure Log has separate removal and Clear log controls.
          Removing website data in your browser can also reset the theme and offline cache. It does not remove copies downloaded to your device.
        </p>
      </>
    ),
  },
  {
    id: "privacy-signals",
    title: "Do Not Track (DNT) & Global Privacy Control (GPC)",
    navigationTitle: "Do Not Track (DNT) & GPC Signals",
    content: (
      <>
        <div className="flex items-start gap-4 rounded-2xl border border-mds-border bg-mds-surface p-5 shadow-xs">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mds-success-subtle text-mds-success-text">
            <ShieldLockIcon className="h-5 w-5" />
          </span>
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-mds-foreground">Browser analytics preferences</h3>
            <p className="text-sm leading-7 text-mds-muted-foreground">
              When your browser reports Do Not Track (DNT) or Global Privacy Control (GPC), the site skips Vercel Web
              Analytics and Google Analytics. You can set these preferences in browsers that support them.
            </p>
          </div>
        </div>
      </>
    ),
  },
  {
    id: "updates-contact",
    title: "Policy Revisions & Inquiries",
    content: (
      <>
        <p className="text-sm leading-7 text-mds-muted-foreground">
          As we add or update tools, the browser information they save may change. We review this inventory when storage features change, and the last-modified date at the top tells you when this policy was updated.
        </p>
        <div className="flex items-center gap-3 rounded-2xl border border-mds-border bg-mds-secondary p-4 text-xs leading-6 text-mds-foreground">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-mds-accent text-mds-primary">
            <MailIcon className="h-4 w-4" />
          </span>
          <p>
            For questions regarding browser storage or cookie policies, contact us at{" "}
            <a
              href={`mailto:${SITE_CONTACT_EMAIL}`}
              className="font-semibold text-mds-primary underline hover:text-mds-primary-hover"
            >
              {SITE_CONTACT_EMAIL}
            </a>
            .
          </p>
        </div>
      </>
    ),
  },
]

export default function CookiePolicyPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Cookie Policy", item: `${SITE_URL}/cookies` },
        ],
      },
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/cookies#webpage`,
        url: `${SITE_URL}/cookies`,
        name: `Cookie & Web Storage Policy | ${SITE_NAME}`,
        description: `Detailed transparency report on browser cookies and local storage keys used by ${SITE_NAME}.`,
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
        title="Cookie & Web Storage Policy"
        description="Learn what your browser stores, how analytics cookies differ from your local preferences and records, and how to clear them when you choose."
        currentPath="/cookies"
        effectiveDate={LEGAL_EFFECTIVE_DATE}
        lastModifiedDate={LEGAL_LAST_MODIFIED_DATE}
        stats={STATS}
        sections={sections}
      />
    </>
  )
}
