"use client"

import { useState } from "react"
import { Grid, Stack } from "@/components/layout/layout-primitives"
import { ToolNumberField } from "@/components/tools/number-field"
import { ToolActions, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { calculateTargetHeartRates, maxAge, minAge } from "./heart-rate"

const zoneColors = {
  moderate: "bg-mds-success",
  vigorous: "bg-mds-primary",
}

const scaleTicks = [0, 50, 70, 85, 100]

export function TargetHeartRateTool() {
  const [age, setAge] = useState("")
  const result = calculateTargetHeartRates(age)
  const invalidAge = age !== "" && result === null
  const errorId = "target-heart-rate-age-error"

  return (
    <ToolWorkspace settings={
      <ToolSettings title="Your age">
        <ToolNumberField
          id="target-heart-rate-age"
          label="Age in completed years"
          value={age}
          onChange={setAge}
          min={minAge}
          max={maxAge}
          step={1}
          inputMode="numeric"
          suffix="years"
          aria-invalid={invalidAge || undefined}
          aria-describedby={invalidAge ? errorId : undefined}
        />
        <ToolActions>
          <Button variant="secondary" disabled={!age} onClick={() => setAge("")}>Reset age</Button>
        </ToolActions>
        <p className="text-mds-body-sm text-mds-muted-foreground">
          These ranges are general adult estimates. If you have a heart condition or take medication
          that affects your pulse, ask your healthcare professional what range is appropriate for you.
        </p>
      </ToolSettings>
    }>
      <ToolResult title="Target heart rate zones">
        <Stack>
          <Stack role="status" aria-atomic="true">
            {result ? (
              <>
                <dl className="rounded-mds-md bg-mds-secondary p-mds-4 text-mds-secondary-foreground">
                  <dt className="text-mds-label">Estimated maximum heart rate</dt>
                  <dd className="mt-mds-1 text-mds-h1 tabular-nums">
                    {result.maximum} <span className="text-mds-body">bpm</span>
                  </dd>
                </dl>
                <Grid gap={3} tabletColumns={2}>
                  {result.zones.map((zone) => (
                    <dl key={zone.id} className="space-y-mds-1 rounded-mds-md border border-mds-border p-mds-3">
                      <dt className="flex items-center gap-mds-2 text-mds-label">
                        <span className={`size-2 shrink-0 rounded-full ${zoneColors[zone.id]}`} aria-hidden="true" />
                        {zone.label}
                      </dt>
                      <dd className="text-mds-h4 tabular-nums">{zone.lowBpm}–{zone.highBpm} bpm</dd>
                      <dd className="text-mds-caption text-mds-muted-foreground">{zone.low}–{zone.high}% of estimated maximum</dd>
                    </dl>
                  ))}
                </Grid>
              </>
            ) : (
              <p id={invalidAge ? errorId : undefined} className="rounded-mds-md bg-mds-muted p-mds-4 text-mds-body-sm text-mds-muted-foreground">
                {invalidAge ? `Enter a whole age from ${minAge} to ${maxAge} years.` : "Enter your age to see both exercise ranges."}
              </p>
            )}
          </Stack>

          {result ? (
            <div aria-hidden="true">
              <div className="relative h-2.5 overflow-hidden rounded-mds-full bg-mds-muted">
                {result.zones.map((zone) => (
                  <div
                    key={zone.id}
                    className={`absolute inset-y-0 ${zoneColors[zone.id]}`}
                    style={{ left: `${zone.low}%`, width: `${zone.high - zone.low}%` }}
                  />
                ))}
              </div>
              <div className="relative mt-mds-1 pb-[3em] text-mds-caption tabular-nums text-mds-muted-foreground sm:pb-[1.5em]">
                {scaleTicks.map((tick) => (
                  <span
                    key={tick}
                    className={`absolute ${tick === 85 ? "top-[1.5em] sm:top-0" : "top-0"} ${tick === 0 ? "" : tick === 100 ? "-translate-x-full" : "-translate-x-1/2"}`}
                    style={{ left: `${tick}%` }}
                  >
                    {tick}%
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </Stack>
      </ToolResult>
    </ToolWorkspace>
  )
}
