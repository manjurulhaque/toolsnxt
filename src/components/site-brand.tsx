import { SITE_NAME, SITE_TAGLINE } from "@/lib/site"

type SiteBrandProps = {
  compact?: boolean
}

export function SiteBrand({ compact = false }: SiteBrandProps) {
  if (compact) {
    return <span className="break-words text-mds-label font-semibold">{SITE_NAME}</span>
  }

  return (
    <>
      <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-mds-md bg-mds-primary text-mds-label text-mds-primary-foreground">
        {SITE_NAME.charAt(0)}
      </span>
      <span className="min-w-0">
        <span className="block wrap-anywhere text-mds-label font-semibold">
          {SITE_NAME}
        </span>
        <span className="block wrap-anywhere text-mds-caption text-mds-muted-foreground">{SITE_TAGLINE}</span>
      </span>
    </>
  )
}
