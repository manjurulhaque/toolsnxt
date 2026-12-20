import type { ComponentProps, ReactNode } from "react"

const containerSizes = {
  shell: "max-w-mds-shell",
  content: "max-w-mds-content",
  workspace: "max-w-mds-workspace",
  calculator: "max-w-mds-calculator",
  article: "max-w-mds-article",
  dialog: "max-w-mds-dialog",
}

const gaps = {
  0: "gap-mds-0",
  1: "gap-mds-1",
  2: "gap-mds-2",
  3: "gap-mds-3",
  4: "gap-mds-4",
  5: "gap-mds-5",
  6: "gap-mds-6",
  8: "gap-mds-8",
  10: "gap-mds-10",
  12: "gap-mds-12",
  16: "gap-mds-16",
  20: "gap-mds-20",
  24: "gap-mds-24",
  32: "gap-mds-32",
}

const gridColumns = {
  1: { base: "grid-cols-1", tablet: "md:grid-cols-1", desktop: "lg:grid-cols-1" },
  2: { base: "grid-cols-2", tablet: "md:grid-cols-2", desktop: "lg:grid-cols-2" },
  3: { base: "grid-cols-3", tablet: "md:grid-cols-3", desktop: "lg:grid-cols-3" },
  4: { base: "grid-cols-4", tablet: "md:grid-cols-4", desktop: "lg:grid-cols-4" },
}

type ContainerProps = ComponentProps<"div"> & {
  size?: keyof typeof containerSizes
  gutters?: boolean
}

export function Container({ size = "content", gutters = true, className = "", ...props }: ContainerProps) {
  const gutterClass = gutters ? "mds-gutters" : ""
  return <div {...props} className={`mx-auto w-full min-w-0 ${containerSizes[size]} ${gutterClass} ${className}`} />
}

type GapProps = ComponentProps<"div"> & { gap?: keyof typeof gaps }

export function Stack({ gap = 4, className = "", ...props }: GapProps) {
  return <div {...props} className={`flex min-w-0 flex-col ${gaps[gap]} ${className}`} />
}

type InlineProps = GapProps & { wrap?: boolean }

export function Inline({ gap = 3, wrap = true, className = "", ...props }: InlineProps) {
  const wrapClass = wrap ? "flex-wrap" : "flex-nowrap"
  return <div {...props} className={`flex min-w-0 ${wrapClass} ${gaps[gap]} ${className}`} />
}

type ColumnCount = keyof typeof gridColumns

type GridProps = GapProps & {
  columns?: ColumnCount
  tabletColumns?: ColumnCount
  desktopColumns?: ColumnCount
}

export function Grid({ gap = 4, columns = 1, tabletColumns, desktopColumns, className = "", ...props }: GridProps) {
  const tabletClass = tabletColumns ? gridColumns[tabletColumns].tablet : ""
  const desktopClass = desktopColumns ? gridColumns[desktopColumns].desktop : ""

  return (
    <div
      {...props}
      className={`grid min-w-0 ${gaps[gap]} ${gridColumns[columns].base} ${tabletClass} ${desktopClass} ${className}`}
    />
  )
}

export function Section({ className = "", ...props }: ComponentProps<"section">) {
  return <section {...props} className={`min-w-0 py-mds-8 md:py-mds-12 ${className}`} />
}

type PageShellProps = {
  header?: ReactNode
  footer?: ReactNode
  skipToContent?: boolean
  children: ReactNode
}

export function PageShell({ header, footer, skipToContent = false, children }: PageShellProps) {
  return (
    <div className="mds-page-shell flex flex-col">
      {skipToContent ? (
        <div className="site-theme">
          <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[var(--mds-z-notification)] focus:rounded-mds-md focus:bg-mds-primary focus:px-mds-4 focus:py-mds-2 focus:text-mds-primary-foreground">
            Skip to main content
          </a>
        </div>
      ) : null}
      {header}
      <div
        id={skipToContent ? "main-content" : undefined}
        tabIndex={skipToContent ? -1 : undefined}
        className="min-w-0 flex-1"
      >
        {children}
      </div>
      {footer}
    </div>
  )
}
