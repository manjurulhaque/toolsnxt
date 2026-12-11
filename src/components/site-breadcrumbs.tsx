import Link from "next/link"

type SiteBreadcrumbsProps = {
  section: string
  title: string
  className?: string
}

export function SiteBreadcrumbs({ section, title, className }: SiteBreadcrumbsProps) {
  return (
    <nav data-mds-theme="light" aria-label="Breadcrumbs" className={`bg-transparent ${className ?? ""}`}>
      <ol className="flex flex-wrap items-baseline gap-x-mds-2 gap-y-mds-1 text-mds-caption text-mds-muted-foreground">
        <li><Link href="/" className="rounded-mds-sm underline-offset-4 hover:underline">Home</Link></li>
        <li className="flex items-baseline gap-mds-2">
          <span aria-hidden="true">/</span>
          <span>{section}</span>
        </li>
        <li className="flex min-w-0 items-baseline gap-mds-2">
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="wrap-anywhere font-semibold text-mds-foreground">{title}</span>
        </li>
      </ol>
    </nav>
  )
}
