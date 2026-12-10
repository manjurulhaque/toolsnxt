import assert from "node:assert/strict"
import test from "node:test"
import { calculateTargetHeartRates } from "../src/app/target-heart-rate-calculator/heart-rate"

test("target heart rate uses the same rounded 70 percent boundary for both ranges", () => {
  const result = calculateTargetHeartRates("55")
  assert.equal(result?.maximum, 165)
  assert.deepEqual(
    result?.zones.map(({ lowBpm, highBpm }) => [lowBpm, highBpm]),
    [[83, 116], [116, 140]],
  )
  assert.equal(calculateTargetHeartRates("70")?.zones[1].highBpm, 128)
})

test("target heart rate requires an age within the accepted adult range", () => {
  for (const age of ["", "17", "121", "40.5", "1e2", "40 years"]) {
    assert.equal(calculateTargetHeartRates(age), null)
  }
  assert.equal(calculateTargetHeartRates("18")?.maximum, 202)
  assert.equal(calculateTargetHeartRates("120")?.maximum, 100)
})
