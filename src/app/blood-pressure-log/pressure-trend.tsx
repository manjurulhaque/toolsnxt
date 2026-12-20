import type { summarizeWeek } from "./readings"

type Day = ReturnType<typeof summarizeWeek>["days"][number]
type Metric = "systolic" | "diastolic"

const dateLabel = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" })
const series = [
  { metric: "systolic", label: "Systolic", color: "#9F3C25" },
  { metric: "diastolic", label: "Diastolic", color: "#155A74" },
] as const

export function PressureTrend({ days }: { days: Day[] }) {
  const values = days.flatMap(({ average }) => average ? [average.systolic, average.diastolic] : [])
  if (!values.length) return null
  const low = Math.max(0, Math.floor((Math.min(...values) - 5) / 10) * 10)
  const high = Math.ceil((Math.max(...values) + 5) / 10) * 10
  const ticks = Array.from({ length: 5 }, (_, index) => high - (high - low) * index / 4)
  const x = (index: number) => 56 + index * 46
  const y = (value: number) => 16 + (high - value) / (high - low) * 120

  function line(metric: Metric) {
    return days.map(({ average }, index) => {
      if (!average) return ""
      const command = index > 0 && days[index - 1].average ? "L" : "M"
      return `${command} ${x(index)} ${y(average[metric])}`
    }).join(" ")
  }

  return (
    <figure className="rounded-mds-md border border-mds-border p-mds-3 sm:p-mds-4">
      <figcaption className="text-mds-label">Daily blood pressure averages</figcaption>
      <ul className="mt-mds-2 flex flex-wrap gap-mds-2 text-mds-caption text-mds-muted-foreground">
        {series.map(({ label, color }) => (
          <li key={label} className="flex items-center gap-2">
            <span className="size-2 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
            {label}
          </li>
        ))}
      </ul>
      <svg viewBox="0 0 350 170" className="mt-2 w-full" role="img" aria-label="Daily systolic and diastolic averages in millimeters of mercury" aria-describedby="bp-trend-values">
        {ticks.map((value) => (
          <g key={value} className="text-mds-muted-foreground">
            <line x1={48} x2={339} y1={y(value)} y2={y(value)} stroke="currentColor" opacity={0.17} />
            <text x={41} y={y(value) + 3.5} textAnchor="end" fill="currentColor" fontSize={10}>
              {value > 999 ? value.toExponential(1) : Number(value.toFixed(1))}
            </text>
          </g>
        ))}
        {series.map(({ metric, color }) => (
          <g key={metric} stroke={color} fill={color}>
            <path d={line(metric)} fill="none" strokeWidth={2} strokeDasharray={metric === "diastolic" ? "4 3" : undefined} />
            {days.map(({ average, date }, index) => average ? (
              <circle key={date.getTime()} cx={x(index)} cy={y(average[metric])} r={3.5}>
                <title>{dateLabel.format(date)} · {metric} {average[metric].toFixed(1)} mmHg</title>
              </circle>
            ) : null)}
          </g>
        ))}
        {days.map(({ date }, index) => index % 2 === 0 ? (
          <text key={date.getTime()} x={x(index)} y={157} textAnchor="middle" fill="currentColor" fontSize={10}>
            {dateLabel.format(date)}
          </text>
        ) : null)}
      </svg>
      <p id="bp-trend-values" className="sr-only">
        {days.map(({ date, average }) => average
          ? `${dateLabel.format(date)}: systolic ${average.systolic.toFixed(1)}, diastolic ${average.diastolic.toFixed(1)}.`
          : `${dateLabel.format(date)}: no readings.`).join(" ")}
      </p>
      <p className="text-mds-caption text-mds-muted-foreground">Values are in mmHg. Days without readings appear as gaps.</p>
    </figure>
  )
}
