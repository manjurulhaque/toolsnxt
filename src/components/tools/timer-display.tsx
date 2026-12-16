export function TimerDisplay({ label, value, status, sweep }: {
  label: string
  value: string
  status: string
  sweep: number
}) {
  return (
    <div className="relative isolate mx-auto grid aspect-square w-full max-w-[22rem] place-items-center [container-type:inline-size]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full forced-colors:border forced-colors:border-[CanvasText]"
        style={{ background: `conic-gradient(var(--mds-color-primary) ${sweep}deg, var(--mds-color-muted) 0deg)` }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-[5%] rounded-full bg-mds-surface" />
      <div className="relative w-4/5 min-w-0 space-y-mds-2 text-center">
        <p role="status" className="text-mds-label text-mds-muted-foreground">{status}</p>
        <p
          className="wrap-anywhere text-[min(2.25rem,13cqw)] font-semibold tabular-nums"
          role="timer"
          aria-label={`${label} ${value}`}
        >
          {value}
        </p>
      </div>
    </div>
  )
}
