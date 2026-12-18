import type { ReactNode } from "react"
import Link from "next/link"
import {
  ArrowRightIcon,
  BanknoteIcon,
  HeartPulseIcon,
  ShieldCheckIcon,
  ShieldLockIcon,
  WrenchIcon,
} from "@/components/icons"
import { Badge, Card } from "@/components/ui/surface"

export interface EducationalDisclaimerCardProps {
  type?: "educational" | "medical" | "financial" | "security" | "technical"
  eyebrow?: string
  title?: string
  headingLevel?: 2 | 3
  badge?: string
  children: ReactNode
  className?: string
}

export function EducationalDisclaimerCard({
  type = "educational",
  eyebrow,
  title,
  headingLevel = 3,
  badge,
  children,
  className = "",
}: EducationalDisclaimerCardProps) {
  const config = {
    educational: {
      defaultEyebrow: "Transparency & Verification",
      defaultTitle: "Educational Disclaimer",
      defaultBadge: "100% In-Browser Execution",
      icon: ShieldCheckIcon,
    },
    medical: {
      defaultEyebrow: "Health & Medical Notice",
      defaultTitle: "Medical & Educational Disclaimer",
      defaultBadge: "Non-Clinical Estimate",
      icon: HeartPulseIcon,
    },
    financial: {
      defaultEyebrow: "Financial Calculation Notice",
      defaultTitle: "Financial & Educational Disclaimer",
      defaultBadge: "Mathematical Estimate",
      icon: BanknoteIcon,
    },
    security: {
      defaultEyebrow: "Security & Cryptography Notice",
      defaultTitle: "Security & Educational Disclaimer",
      defaultBadge: "Client-Side Cryptography",
      icon: ShieldLockIcon,
    },
    technical: {
      defaultEyebrow: "Technical Verification Notice",
      defaultTitle: "Technical & Educational Disclaimer",
      defaultBadge: "Specification Standard",
      icon: WrenchIcon,
    },
  }[type]

  const displayEyebrow = eyebrow ?? config.defaultEyebrow
  const displayTitle = title ?? config.defaultTitle
  const displayBadge = badge ?? config.defaultBadge
  const IconComponent = config.icon
  const Heading = headingLevel === 2 ? "h2" : "h3"

  return (
    <Card className={`wrap-anywhere ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-mds-3 border-b border-mds-border pb-mds-4">
        <div className="flex min-w-0 items-start gap-mds-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-mds-md bg-mds-accent text-mds-accent-foreground">
            <IconComponent className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-mds-label text-mds-primary">
              {displayEyebrow}
            </p>
            <Heading className="text-mds-h3">
              {displayTitle}
            </Heading>
          </div>
        </div>

        <Badge>
          {displayBadge}
        </Badge>
      </div>

      <div className="mt-mds-5 text-mds-body text-mds-muted-foreground">
        {children}
      </div>

      <div className="mt-mds-6 flex flex-wrap items-center justify-between gap-mds-3 border-t border-mds-border pt-mds-4 text-mds-caption text-mds-muted-foreground">
        <p>
          Calculations and transformations execute locally on your machine with full offline support. Always verify critical results.
        </p>
        <Link
          href="/disclaimer"
          className="inline-flex min-h-[var(--mds-target-size)] min-w-0 items-center gap-mds-1 rounded-mds-sm font-semibold text-mds-primary underline underline-offset-4 hover:text-mds-primary-hover"
        >
          <span>View full legal disclaimer</span>
          <ArrowRightIcon className="size-3 shrink-0" />
        </Link>
      </div>
    </Card>
  )
}
