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
    <div className="mt-12 border-t border-[var(--ink-900)]/10 pt-8">
      <div className="rounded-2xl border border-[var(--accent-gold)]/40 bg-[var(--accent-gold)]/10 p-5 sm:p-6">
        <Heading className="text-base font-semibold text-[var(--ink-900)]">
          Questions or Clarifications?
        </Heading>
        <p className="mt-2 text-sm leading-6 text-[var(--ink-700)]">
          If you have any questions regarding this policy or our privacy-first in-browser architecture,
          please reach out to us at{" "}
          <Link
            href="/contact"
            className="font-semibold text-[var(--accent-rust)] underline hover:text-[var(--ink-900)]"
          >
            our Contact page
          </Link>{" "}
          or email{" "}
          <a
            href={`mailto:${SITE_CONTACT_EMAIL}`}
            className="font-semibold text-[var(--accent-rust)] underline hover:text-[var(--ink-900)]"
          >
            {SITE_CONTACT_EMAIL}
          </a>
          .
        </p>
      </div>

      <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-[var(--ink-900)]/10 pt-6 text-xs text-[var(--ink-700)] sm:flex-row sm:items-center">
        <p>
          &copy; {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
        </p>
        <nav aria-label="Legal documents" className="flex flex-wrap gap-4 font-medium">
          {LEGAL_NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.href === currentPath ? "page" : undefined}
              className={
                item.href === currentPath
                  ? "font-semibold text-[var(--accent-rust)]"
                  : "hover:text-[var(--ink-900)]"
              }
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  )
}
