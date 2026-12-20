import type { ReactNode } from "react"
import Link from "next/link"
import { SITE_CONTACT_EMAIL, SITE_NAME } from "@/lib/site"

export interface LegalStat {
  label: string
  value: string
  description: string
  icon?: ReactNode
}

const LEGAL_NAV_ITEMS = [
  { href: "/about", label: "About Us" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Use" },
  { href: "/cookies", label: "Cookie & Storage Policy" },
  { href: "/disclaimer", label: "Disclaimer" },
  { href: "/contact", label: "Contact & Support" },
] as const

export function LegalPageFooter({ currentPath, headingLevel = 4 }: {
  currentPath: (typeof LEGAL_NAV_ITEMS)[number]["href"]
  headingLevel?: 2 | 4
}) {
  const Heading = headingLevel === 2 ? "h2" : "h4"

  return (
    <div className="mt-mds-12 border-t border-mds-border pt-mds-8">
      <div className="rounded-mds-lg border border-mds-border bg-mds-secondary p-mds-5 sm:p-mds-6">
        <Heading className="text-mds-body font-semibold text-mds-foreground">
          Questions or Clarifications?
        </Heading>
        <p className="mt-mds-2 text-mds-body-sm text-mds-muted-foreground">
          If you have any questions regarding this policy or our privacy-first in-browser architecture,
          please reach out to us at{" "}
          <Link
            href="/contact"
            className="rounded-mds-sm font-semibold text-mds-primary underline underline-offset-4 hover:text-mds-primary-hover"
          >
            our Contact page
          </Link>{" "}
          or email{" "}
          <a
            href={`mailto:${SITE_CONTACT_EMAIL}`}
            className="rounded-mds-sm font-semibold text-mds-primary underline underline-offset-4 hover:text-mds-primary-hover"
          >
            {SITE_CONTACT_EMAIL}
          </a>
          .
        </p>
      </div>

      <div className="mt-mds-8 flex flex-col items-start justify-between gap-mds-4 border-t border-mds-border pt-mds-6 text-mds-muted-foreground sm:flex-row sm:items-center">
        <p className="text-mds-caption">
          &copy; {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
        </p>
        <nav aria-label="Legal documents" className="flex flex-wrap gap-x-mds-4 gap-y-mds-1 text-mds-body-sm">
          {LEGAL_NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.href === currentPath ? "page" : undefined}
              className="inline-flex min-h-[var(--mds-target-size)] items-center rounded-mds-sm underline-offset-4 hover:text-mds-primary hover:underline aria-[current=page]:font-semibold aria-[current=page]:text-mds-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  )
}
