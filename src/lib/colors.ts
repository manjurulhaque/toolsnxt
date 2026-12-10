export type Color = { r: number; g: number; b: number }

export function parseHexColor(value: string): { color: Color | null; error: string | null } {
  const normalizedValue = value.trim().replace(/^#/, "")

  if (!normalizedValue) return { color: null, error: null }
  if (!/^([a-f0-9]{3}|[a-f0-9]{6})$/i.test(normalizedValue)) {
    return { color: null, error: "Enter a valid 3-digit or 6-digit HEX color." }
  }

  const hex = normalizedValue.length === 3
    ? [...normalizedValue].map((character) => character + character).join("")
    : normalizedValue

  return {
    color: {
      r: Number.parseInt(hex.slice(0, 2), 16),
      g: Number.parseInt(hex.slice(2, 4), 16),
      b: Number.parseInt(hex.slice(4, 6), 16),
    },
    error: null,
  }
}

export function rgbToHex(color: Color) {
  return `#${[color.r, color.g, color.b]
    .map((channel) => Math.round(channel).toString(16).padStart(2, "0"))
    .join("")}`.toUpperCase()
}

export function getRelativeLuminance(color: Color) {
  const [red, green, blue] = [color.r, color.g, color.b].map((channel) => {
    const normalized = channel / 255
    return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4
  })

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

export function getContrastRatio(foreground: Color, background: Color) {
  const text = getRelativeLuminance(foreground)
  const surface = getRelativeLuminance(background)
  return (Math.max(text, surface) + 0.05) / (Math.min(text, surface) + 0.05)
}
