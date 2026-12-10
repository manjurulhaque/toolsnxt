export const minAge = 18
export const maxAge = 120

export const intensityZones = [
  { id: "moderate", label: "Moderate intensity", low: 50, high: 70 },
  { id: "vigorous", label: "Vigorous intensity", low: 70, high: 85 },
] as const

export function calculateTargetHeartRates(value: string) {
  if (!/^\d+$/.test(value.trim())) return null
  const age = Number(value)
  if (!Number.isInteger(age) || age < minAge || age > maxAge) return null

  const maximum = 220 - age
  return {
    maximum,
    zones: intensityZones.map((zone) => ({
      ...zone,
      lowBpm: Math.round(maximum * zone.low / 100),
      highBpm: Math.round(maximum * zone.high / 100),
    })),
  }
}
