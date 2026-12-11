import Link from "next/link"
import { Container } from "@/components/layout/layout-primitives"
import { SiteBrand } from "@/components/site-brand"
import { ShieldCheckIcon } from "@/components/icons"
import { SITE_NAME } from "@/lib/site"

const footerLinks = [
  ["/about", "About"],
  ["/privacy", "Privacy"],
  ["/terms", "Terms"],
  ["/disclaimer", "Disclaimer"],
  ["/cookies", "Cookies"],
  ["/contact", "Contact"],
]

export function SiteFooter() {
  return (
    <footer className="site-theme border-t border-mds-border bg-mds-surface text-mds-foreground">
      <Container size="shell" className="grid gap-mds-5 py-mds-6 md:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <Link href="/" className="inline-flex rounded-mds-sm">
            <SiteBrand compact />
          </Link>
          <p className="mt-mds-2 max-w-md text-mds-body-sm text-mds-muted-foreground">
            A compact set of practical calculators, converters, and generators.
          </p>
          <ul className="mt-mds-3 flex flex-wrap gap-mds-2 text-mds-caption">
            <li className="inline-flex items-center gap-mds-1 rounded-mds-full bg-mds-success-subtle px-mds-2 py-mds-1 text-mds-success-text">
              <ShieldCheckIcon className="size-4 shrink-0" aria-hidden="true" />
              In-browser tools with zero server storage
            </li>
            <li className="rounded-mds-full bg-mds-secondary px-mds-2 py-mds-1 text-mds-secondary-foreground">
              Offline support
            </li>
          </ul>
        </div>

        <nav aria-label="Legal and transparency">
          <ul className="flex flex-wrap gap-x-mds-4 gap-y-mds-1 text-mds-body-sm text-mds-muted-foreground">
            {footerLinks.map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="inline-flex min-h-9 items-center rounded-mds-sm underline-offset-4 hover:text-mds-foreground hover:underline">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <p className="text-mds-caption text-mds-muted-foreground md:col-span-2">
          Copyright &copy; {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
        </p>
      </Container>
    </footer>
  )
}
