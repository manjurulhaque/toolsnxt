"use client"

const storageKey = "webtools_blood_pressure_readings_v1"
const changeEvent = "webtools_blood_pressure_change"

export function getReadingSnapshot() {
  try {
    return window.localStorage.getItem(storageKey)
  } catch {
    return false as const
  }
}

export function getServerReadingSnapshot() {
  return undefined
}

export function subscribeToReadings(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) onChange()
  }
  window.addEventListener("storage", onStorage)
  window.addEventListener(changeEvent, onChange)
  return () => {
    window.removeEventListener("storage", onStorage)
    window.removeEventListener(changeEvent, onChange)
  }
}

export function writeReadingSnapshot(value: string | null) {
  if (value === null) window.localStorage.removeItem(storageKey)
  else window.localStorage.setItem(storageKey, value)
  window.dispatchEvent(new Event(changeEvent))
}

export async function withReadingLock<T>(update: () => T) {
  return navigator.locks?.request(storageKey, update) ?? update()
}
