import assert from "node:assert/strict"
import test from "node:test"
import { calculatePregnancyDates } from "../src/app/pregnancy-due-date-calculator/pregnancy-dates"

test("due dates and gestational weeks use the same cycle adjustment", () => {
  const standard = calculatePregnancyDates("2026-05-01", "", "2026-07-03").estimate
  const longer = calculatePregnancyDates("2026-05-01", "31", "2026-07-03").estimate
  const shorter = calculatePregnancyDates("2026-05-01", "25", "2026-07-03").estimate

  assert.equal(standard?.dueDate, "2027-02-05")
  assert.deepEqual(standard?.gestationalAge, { weeks: 9, days: 0 })
  assert.equal(longer?.dueDate, "2027-02-08")
  assert.deepEqual(longer?.gestationalAge, { weeks: 8, days: 4 })
  assert.equal(shorter?.dueDate, "2027-02-02")
  assert.deepEqual(shorter?.gestationalAge, { weeks: 9, days: 3 })
})

test("pregnancy dating counts calendar days through leap day and year boundaries", () => {
  const estimate = calculatePregnancyDates("2024-02-29", "28", "2024-12-05").estimate
  assert.equal(estimate?.dueDate, "2024-12-05")
  assert.equal(estimate?.daysUntilDueDate, 0)
  assert.deepEqual(estimate?.gestationalAge, { weeks: 40, days: 0 })
})

test("pregnancy dating validates dates and keeps weeks within the displayed range", () => {
  assert.ok(calculatePregnancyDates("2025-02-29", "", "2026-02-28").error)
  assert.ok(calculatePregnancyDates("2026-05-02", "", "2026-05-01").error)
  assert.ok(calculatePregnancyDates("2026-05-01", "36", "2026-07-03").error)
  assert.ok(calculatePregnancyDates("2026-05-01", "28.5", "2026-07-03").error)

  const tooEarly = calculatePregnancyDates("2026-05-01", "31", "2026-05-02").estimate
  assert.equal(tooEarly?.dueDate, "2027-02-08")
  assert.equal(tooEarly?.gestationalAge, null)
  const limit = calculatePregnancyDates("2026-05-01", "", "2027-02-19").estimate
  assert.deepEqual(limit?.gestationalAge, { weeks: 42, days: 0 })
  const beyond = calculatePregnancyDates("2026-05-01", "", "2027-02-20").estimate
  assert.equal(beyond?.dueDate, "2027-02-05")
  assert.equal(beyond?.gestationalAge, null)
})
