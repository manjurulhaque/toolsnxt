"use client"

import { useState } from "react"
import { NumberField } from "@/components/form-controls"
import { ActionButton, InfoBox, PanelHeader, ToolPanel } from "@/components/tool-page"
import { calculateTargetHeartRates, maxAge, minAge } from "./heart-rate"

const zoneColors = {
  moderate: "bg-[#14765f]",
  vigorous: "bg-[var(--accent-rust)]",
}

const scaleTicks = [0, 50, 70, 85, 100]

export function TargetHeartRateTool() {
  const [age, setAge] = useState("")
  const result = calculateTargetHeartRates(age)

  return (
    <>
      <ToolPanel>
        <PanelHeader eyebrow="Input" title="Your age" />
        <div className="mt-5">
          <NumberField
            id="target-heart-rate-age"
            label="Age in completed years"
            value={age}
            onChange={setAge}
            min={String(minAge)}
            max={String(maxAge)}
            suffix="years"
          />
        </div>
        <div className="mt-4">
          <ActionButton variant="secondary" disabled={!age} onClick={() => setAge("")}>
            Reset age
          </ActionButton>
        </div>
        <p className="mt-5 text-sm leading-6 text-[var(--ink-700)]">
          These ranges are general adult estimates. If you have a heart condition or take medication
          that affects your pulse, ask your healthcare professional what range is appropriate for you.
        </p>
      </ToolPanel>

      <ToolPanel className="min-w-0">
        <PanelHeader eyebrow="Results" title="Target heart rate zones" />
        <div className="mt-5" role="status" aria-atomic="true">
          {result ? (
            <>
              <dl className="rounded-2xl border border-[var(--ink-900)]/10 bg-[var(--page-cream)] px-5 py-4">
                <dt className="text-sm font-semibold text-[var(--ink-700)]">Estimated maximum heart rate</dt>
                <dd className="mt-1 text-3xl font-semibold tabular-nums">
                  {result.maximum} <span className="text-base font-medium">bpm</span>
                </dd>
              </dl>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {result.zones.map((zone) => (
                  <dl key={zone.id} className="rounded-xl border border-[var(--ink-900)]/10 px-4 py-3">
                    <dt className="flex items-center gap-2 text-sm font-semibold">
                      <span className={`size-2 shrink-0 rounded-full ${zoneColors[zone.id]}`} aria-hidden="true" />
                      {zone.label}
                    </dt>
                    <dd className="mt-1 text-xl font-semibold tabular-nums">{zone.lowBpm}–{zone.highBpm} bpm</dd>
                    <dd className="mt-1 text-xs text-[var(--ink-700)]">{zone.low}–{zone.high}% of estimated maximum</dd>
                  </dl>
                ))}
              </div>
            </>
          ) : (
            <InfoBox>{age ? `Enter a whole age from ${minAge} to ${maxAge} years.` : "Enter your age to see both exercise ranges."}</InfoBox>
          )}
        </div>
        {result ? (
          <div className="mt-5" aria-hidden="true">
            <div className="relative h-2.5 overflow-hidden rounded-full bg-[var(--page-cream)]">
              {result.zones.map((zone) => (
                <div
                  key={zone.id}
                  className={`absolute inset-y-0 ${zoneColors[zone.id]}`}
                  style={{ left: `${zone.low}%`, width: `${zone.high - zone.low}%` }}
                />
              ))}
            </div>
            <div className="relative mt-1 h-5 text-xs tabular-nums text-[var(--ink-700)]">
              {scaleTicks.map((tick) => (
                <span
                  key={tick}
                  className={`absolute ${tick === 0 ? "" : tick === 100 ? "-translate-x-full" : "-translate-x-1/2"}`}
                  style={{ left: `${tick}%` }}
                >
                  {tick}%
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </ToolPanel>
    </>
  )
}
