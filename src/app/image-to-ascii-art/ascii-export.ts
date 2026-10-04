export type Tone = "standard" | "dense" | "blocks" | "minimal" | "binary"
export type ColorMode = "color" | "monochrome" | "retro-matrix" | "retro-amber" | "cyberpunk"
export type TerminalTheme = "obsidian" | "black" | "matrix" | "amber" | "paper"
export type DitherAlgorithm = "none" | "floyd-steinberg" | "atkinson" | "bayer"
export type EdgeMode = "none" | "sobel-overlay" | "edges-only"

export const DITHER_OPTIONS: Record<
  DitherAlgorithm,
  { label: string; sub: string; desc: string }
> = {
  none: {
    label: "None (Direct)",
    sub: "Threshold quantization",
    desc: "Crisp posterization, ideal for solid logos and pixel art",
  },
  "floyd-steinberg": {
    label: "Floyd-Steinberg",
    sub: "Error diffusion (4-pt)",
    desc: "Industry standard, eliminates banding on portraits and gradients",
  },
  atkinson: {
    label: "Atkinson",
    sub: "Vintage Mac OS (6-pt)",
    desc: "High contrast diffusion, retains clean whites and deep blacks",
  },
  bayer: {
    label: "Bayer 4×4",
    sub: "Ordered halftone",
    desc: "Crosshatch matrix dithering reminiscent of retro print and newspapers",
  },
}

export const EDGE_MODES: Record<
  EdgeMode,
  { label: string; sub: string; desc: string }
> = {
  none: {
    label: "Off",
    sub: "Pure tone mapping",
    desc: "Standard density-based character mapping",
  },
  "sobel-overlay": {
    label: "Contour Overlay",
    sub: "Sobel edge enhancement",
    desc: "Overlays directional line strokes (/, \\, |, -, +) onto tones for sharp outlines",
  },
  "edges-only": {
    label: "Line Art Only",
    sub: "Wireframe contour sketch",
    desc: "Extracts silhouette and edge contours into an architectural line drawing",
  },
}

export const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
]

export const TONE_MAPS: Record<Tone, { label: string; chars: string; desc: string }> = {
  standard: {
    label: "Standard",
    chars: " .:-=+*#%@",
    desc: "10-level balanced grayscale ramp",
  },
  dense: {
    label: "Detailed",
    chars: " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$",
    desc: "70-character high-fidelity ramp",
  },
  blocks: {
    label: "Block Shades",
    chars: " ░▒▓█",
    desc: "Unicode continuous density blocks",
  },
  minimal: {
    label: "Minimalist",
    chars: " ·:;*#",
    desc: "Clean modern punctuation glyphs",
  },
  binary: {
    label: "Binary Matrix",
    chars: " 01",
    desc: "Cyberpunk 0 and 1 terminal code",
  },
}

export const TERMINAL_THEMES: Record<
  TerminalTheme,
  { label: string; bg: string; text: string; border: string; badge: string }
> = {
  obsidian: {
    label: "Dark Slate",
    bg: "#0f172a",
    text: "#f8fafc",
    border: "#1e293b",
    badge: "Modern",
  },
  black: {
    label: "Pitch Black",
    bg: "#000000",
    text: "#ffffff",
    border: "#262626",
    badge: "OLED",
  },
  matrix: {
    label: "Phosphor Green",
    bg: "#051c08",
    text: "#22c55e",
    border: "#14532d",
    badge: "CRT 1982",
  },
  amber: {
    label: "Amber CRT",
    bg: "#1c1305",
    text: "#f59e0b",
    border: "#78350f",
    badge: "Retro",
  },
  paper: {
    label: "White Paper",
    bg: "#ffffff",
    text: "#0f172a",
    border: "#e2e8f0",
    badge: "Print",
  },
}

export type AsciiCell = {
  char: string
  r: number
  g: number
  b: number
  a: number
}

export type AsciiLine = AsciiCell[]

export type AsciiResult = {
  text: string
  lines: AsciiLine[]
  width: number
  height: number
  charCount: number
  lineCount: number
}

export type GroupedCell = {
  text: string
  r: number
  g: number
  b: number
  a: number
}

export function groupLineCells(line: AsciiCell[]): GroupedCell[] {
  if (line.length === 0) return []
  const grouped: GroupedCell[] = []
  let current: GroupedCell = {
    text: line[0].char,
    r: line[0].r,
    g: line[0].g,
    b: line[0].b,
    a: line[0].a,
  }

  for (let i = 1; i < line.length; i++) {
    const c = line[i]
    if (c.r === current.r && c.g === current.g && c.b === current.b && c.a === current.a) {
      current.text += c.char
    } else {
      grouped.push(current)
      current = {
        text: c.char,
        r: c.r,
        g: c.g,
        b: c.b,
        a: c.a,
      }
    }
  }
  grouped.push(current)
  return grouped
}

export type ConvertImageOptions = {
  width: number
  toneChars: string
  invert: boolean
  contrast: number
  brightness?: number
  gamma?: number
  sharpen?: number
  dither?: DitherAlgorithm
  edgeMode?: EdgeMode
  edgeThreshold?: number
  aspectRatioCorrection?: number
}

export async function convertImageToAscii(
  url: string,
  options: ConvertImageOptions,
): Promise<AsciiResult> {
  const image = await loadImage(url)
  const naturalAspect = image.naturalHeight / image.naturalWidth
  const fontAspect = options.aspectRatioCorrection ?? 0.48
  const outputWidth = options.width
  const outputHeight = Math.max(1, Math.round(outputWidth * naturalAspect * fontAspect))

  const canvas = document.createElement("canvas")
  canvas.width = outputWidth
  canvas.height = outputHeight

  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context) {
    throw new Error("Canvas is unavailable")
  }

  context.drawImage(image, 0, 0, outputWidth, outputHeight)
  const pixels = context.getImageData(0, 0, outputWidth, outputHeight).data

  const totalPixels = outputWidth * outputHeight
  const baseLum = new Float32Array(totalPixels)
  const brightness = options.brightness ?? 0
  const contrast = options.contrast
  const gamma = options.gamma ?? 1
  const invert = options.invert

  // Pass 1: Extract RGB and compute adjusted perceptual luminance
  for (let y = 0; y < outputHeight; y++) {
    for (let x = 0; x < outputWidth; x++) {
      const idx = (y * outputWidth + x) * 4
      const r = pixels[idx]
      const g = pixels[idx + 1]
      const b = pixels[idx + 2]
      const a = pixels[idx + 3] / 255

      // Standard sRGB perceptual luminance (Rec. 709)
      let lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) * a + 255 * (1 - a)

      // Brightness adjustment
      if (brightness !== 0) {
        lum = lum + brightness
      }

      // Contrast adjustment
      if (contrast !== 1) {
        lum = (lum - 128) * contrast + 128
      }

      // Gamma correction
      if (gamma !== 1 && gamma > 0) {
        const normalized = clamp(lum, 0, 255) / 255
        lum = 255 * Math.pow(normalized, 1 / gamma)
      }

      // Invert
      if (invert) {
        lum = 255 - lum
      }

      baseLum[y * outputWidth + x] = clamp(lum, 0, 255)
    }
  }

  // Pass 2: Optional unsharp mask (Laplacian sharpening)
  let processLum = baseLum
  const sharpen = options.sharpen ?? 0
  if (sharpen > 0) {
    processLum = new Float32Array(totalPixels)
    const factor = (sharpen / 100) * 0.75

    for (let y = 0; y < outputHeight; y++) {
      for (let x = 0; x < outputWidth; x++) {
        const center = baseLum[y * outputWidth + x]
        const top = y > 0 ? baseLum[(y - 1) * outputWidth + x] : center
        const bottom = y < outputHeight - 1 ? baseLum[(y + 1) * outputWidth + x] : center
        const left = x > 0 ? baseLum[y * outputWidth + (x - 1)] : center
        const right = x < outputWidth - 1 ? baseLum[y * outputWidth + (x + 1)] : center

        const laplacian = 4 * center - top - bottom - left - right
        processLum[y * outputWidth + x] = clamp(center + factor * laplacian, 0, 255)
      }
    }
  }

  // Pass 3: Sobel Edge Detection Filter & Contour Directional Mapping
  const edgeMode = options.edgeMode ?? "none"
  const edgeThreshold = options.edgeThreshold ?? 35
  const edgeGlyphs: Array<string | null> = new Array(totalPixels).fill(null)

  if (edgeMode !== "none") {
    for (let y = 0; y < outputHeight; y++) {
      const y0 = Math.max(0, y - 1)
      const y1 = y
      const y2 = Math.min(outputHeight - 1, y + 1)

      for (let x = 0; x < outputWidth; x++) {
        const x0 = Math.max(0, x - 1)
        const x1 = x
        const x2 = Math.min(outputWidth - 1, x + 1)

        const p00 = baseLum[y0 * outputWidth + x0]
        const p01 = baseLum[y0 * outputWidth + x1]
        const p02 = baseLum[y0 * outputWidth + x2]
        const p10 = baseLum[y1 * outputWidth + x0]
        const p12 = baseLum[y1 * outputWidth + x2]
        const p20 = baseLum[y2 * outputWidth + x0]
        const p21 = baseLum[y2 * outputWidth + x1]
        const p22 = baseLum[y2 * outputWidth + x2]

        // Sobel 3x3 gradients
        const gx = (p02 + 2 * p12 + p22) - (p00 + 2 * p10 + p20)
        const gy = (p20 + 2 * p21 + p22) - (p00 + 2 * p01 + p02)
        const mag = Math.sqrt(gx * gx + gy * gy) / 4

        if (mag >= edgeThreshold) {
          // Tangent angle perpendicular to gradient (edge contour direction)
          const angle = ((Math.atan2(gy, gx) * (180 / Math.PI) + 90) % 180 + 180) % 180

          let glyph = "-"
          if (
            mag >= edgeThreshold * 2.2 &&
            Math.abs(gx) >= edgeThreshold * 0.8 &&
            Math.abs(gy) >= edgeThreshold * 0.8
          ) {
            glyph = "+"
          } else if (angle >= 22.5 && angle < 67.5) {
            glyph = "/"
          } else if (angle >= 67.5 && angle < 112.5) {
            glyph = "|"
          } else if (angle >= 112.5 && angle < 157.5) {
            glyph = "\\"
          } else {
            glyph = "-"
          }

          edgeGlyphs[y * outputWidth + x] = glyph
        }
      }
    }
  }

  // Pass 4: Dithering & Tone Quantization
  const ditherBuffer = new Float32Array(processLum)
  const dither = options.dither ?? "none"
  const toneMap = options.toneChars || TONE_MAPS.standard.chars
  const toneMaxIndex = toneMap.length - 1

  const lines: AsciiLine[] = []
  const plainTextLines: string[] = []

  for (let y = 0; y < outputHeight; y++) {
    const row: AsciiCell[] = []
    let plainRow = ""

    for (let x = 0; x < outputWidth; x++) {
      const idx = y * outputWidth + x
      const pixelIdx = idx * 4
      const r = pixels[pixelIdx]
      const g = pixels[pixelIdx + 1]
      const b = pixels[pixelIdx + 2]
      const a = pixels[pixelIdx + 3] / 255

      const edgeGlyph = edgeGlyphs[idx]

      let char = " "

      if (edgeMode === "edges-only") {
        char = edgeGlyph || " "
      } else if (edgeMode === "sobel-overlay" && edgeGlyph) {
        char = edgeGlyph
      } else {
        // Tone quantization with selected dithering algorithm
        if (dither === "bayer") {
          const bayerVal = BAYER_4X4[y % 4][x % 4]
          const spread = 255 / toneMaxIndex
          const shifted = clamp(ditherBuffer[idx] + (bayerVal / 16 - 0.5) * spread, 0, 255)
          const toneIndex = Math.min(
            toneMaxIndex,
            Math.max(0, Math.round((shifted / 255) * toneMaxIndex)),
          )
          char = toneMap[toneIndex] || " "
        } else if (dither === "floyd-steinberg") {
          const val = ditherBuffer[idx]
          const toneIndex = Math.min(
            toneMaxIndex,
            Math.max(0, Math.round((clamp(val, 0, 255) / 255) * toneMaxIndex)),
          )
          char = toneMap[toneIndex] || " "
          const targetLum = (toneIndex / toneMaxIndex) * 255
          const err = val - targetLum

          addDitherError(ditherBuffer, outputWidth, outputHeight, x + 1, y, err, 7 / 16)
          addDitherError(ditherBuffer, outputWidth, outputHeight, x - 1, y + 1, err, 3 / 16)
          addDitherError(ditherBuffer, outputWidth, outputHeight, x, y + 1, err, 5 / 16)
          addDitherError(ditherBuffer, outputWidth, outputHeight, x + 1, y + 1, err, 1 / 16)
        } else if (dither === "atkinson") {
          const val = ditherBuffer[idx]
          const toneIndex = Math.min(
            toneMaxIndex,
            Math.max(0, Math.round((clamp(val, 0, 255) / 255) * toneMaxIndex)),
          )
          char = toneMap[toneIndex] || " "
          const targetLum = (toneIndex / toneMaxIndex) * 255
          const err = val - targetLum

          addDitherError(ditherBuffer, outputWidth, outputHeight, x + 1, y, err, 1 / 8)
          addDitherError(ditherBuffer, outputWidth, outputHeight, x + 2, y, err, 1 / 8)
          addDitherError(ditherBuffer, outputWidth, outputHeight, x - 1, y + 1, err, 1 / 8)
          addDitherError(ditherBuffer, outputWidth, outputHeight, x, y + 1, err, 1 / 8)
          addDitherError(ditherBuffer, outputWidth, outputHeight, x + 1, y + 1, err, 1 / 8)
          addDitherError(ditherBuffer, outputWidth, outputHeight, x, y + 2, err, 1 / 8)
        } else {
          // Direct threshold quantization
          const val = clamp(ditherBuffer[idx], 0, 255)
          const toneIndex = Math.min(
            toneMaxIndex,
            Math.max(0, Math.round((val / 255) * toneMaxIndex)),
          )
          char = toneMap[toneIndex] || " "
        }
      }

      row.push({ char, r, g, b, a })
      plainRow += char
    }

    lines.push(row)
    plainTextLines.push(plainRow.trimEnd())
  }

  const text = plainTextLines.join("\n")

  return {
    text,
    lines,
    width: outputWidth,
    height: outputHeight,
    charCount: text.length,
    lineCount: lines.length,
  }
}

function addDitherError(
  buffer: Float32Array,
  w: number,
  h: number,
  x: number,
  y: number,
  err: number,
  weight: number,
) {
  if (x >= 0 && x < w && y >= 0 && y < h) {
    buffer[y * w + x] += err * weight
  }
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max)
}

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = "anonymous"
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("Image could not load"))
    image.src = url
  })
}

export function toAnsiString(lines: AsciiLine[]): string {
  return lines
    .map((line) => {
      const groups = groupLineCells(line)
      return groups
        .map((g) => {
          if (g.a < 0.05 || g.text.trim().length === 0) {
            return g.text
          }
          return `\x1b[38;2;${g.r};${g.g};${g.b}m${g.text}\x1b[0m`
        })
        .join("")
    })
    .join("\n")
}

export function toHtmlSnippet(lines: AsciiLine[], colorMode: ColorMode): string {
  return lines
    .map((line) => {
      const groups = groupLineCells(line)
      return groups
        .map((g) => {
          if (g.a < 0.05) return escapeHtml(g.text)
          let color = `rgb(${g.r},${g.g},${g.b})`
          if (colorMode === "retro-matrix") color = "#22c55e"
          else if (colorMode === "retro-amber") color = "#f59e0b"
          else if (colorMode === "monochrome") color = "currentColor"
          return `<span style="color:${color}">${escapeHtml(g.text)}</span>`
        })
        .join("")
    })
    .join("\n")
}

export function toHtmlDocument(
  lines: AsciiLine[],
  title = "ASCII Art",
  bgColor = "#0f172a",
  colorMode: ColorMode = "color",
): string {
  const bodyRows = toHtmlSnippet(lines, colorMode)

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <style>
    body {
      background-color: ${bgColor};
      margin: 0;
      padding: 32px;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      box-sizing: border-box;
      font-family: 'Courier New', Courier, Consolas, monospace;
    }
    pre {
      font-size: 11px;
      line-height: 11px;
      letter-spacing: 0;
      white-space: pre;
      margin: 0;
      user-select: text;
    }
  </style>
</head>
<body>
  <pre>${bodyRows}</pre>
</body>
</html>`
}

export async function asciiToPngBlob(
  result: AsciiResult,
  colorMode: ColorMode,
  bgColor: string = "#0f172a",
  fontSize: number = 14,
): Promise<Blob> {
  const charWidth = fontSize * 0.6
  const charHeight = fontSize * 1.05
  const padding = 24

  const canvas = document.createElement("canvas")
  canvas.width = Math.ceil(result.width * charWidth + padding * 2)
  canvas.height = Math.ceil(result.height * charHeight + padding * 2)

  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas is unavailable")

  if (bgColor === "transparent") {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
  } else {
    ctx.fillStyle = bgColor
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }

  ctx.font = `${fontSize}px Courier New, Consolas, monospace`
  ctx.textBaseline = "top"

  result.lines.forEach((line, rowIdx) => {
    const y = padding + rowIdx * charHeight
    line.forEach((cell, colIdx) => {
      if (cell.char === " " || cell.a === 0) return
      const x = padding + colIdx * charWidth

      if (colorMode === "color") {
        ctx.fillStyle = `rgba(${cell.r}, ${cell.g}, ${cell.b}, ${cell.a})`
      } else if (colorMode === "retro-matrix") {
        ctx.fillStyle = "#22c55e"
      } else if (colorMode === "retro-amber") {
        ctx.fillStyle = "#f59e0b"
      } else if (colorMode === "cyberpunk") {
        const ratio = (colIdx + rowIdx) / (result.width + result.height)
        ctx.fillStyle = ratio < 0.5 ? "#06b6d4" : "#ec4899"
      } else {
        ctx.fillStyle = bgColor === "#ffffff" ? "#0f172a" : "#f8fafc"
      }

      ctx.fillText(cell.char, x, y)
    })
  })

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error("Failed to render PNG"))
    }, "image/png")
  })
}

export function asciiToSvg(
  result: AsciiResult,
  colorMode: ColorMode,
  bgColor: string = "#0f172a",
  fontSize: number = 12,
): string {
  const charWidth = fontSize * 0.6
  const charHeight = fontSize * 1.05
  const width = Math.ceil(result.width * charWidth + 32)
  const height = Math.ceil(result.height * charHeight + 32)

  let content = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">\n`
  if (bgColor !== "transparent") {
    content += `  <rect width="100%" height="100%" fill="${bgColor}"/>\n`
  }
  content += `  <g font-family="Courier New, Consolas, monospace" font-size="${fontSize}px" xml:space="preserve">\n`

  result.lines.forEach((line, rowIdx) => {
    const y = 20 + rowIdx * charHeight
    let rowContent = `    <text y="${y.toFixed(1)}">`
    line.forEach((cell, colIdx) => {
      if (cell.char === " " || cell.a === 0) {
        rowContent += " "
        return
      }
      const x = (16 + colIdx * charWidth).toFixed(1)
      let fill = "#f8fafc"
      if (colorMode === "color") {
        fill = `rgb(${cell.r},${cell.g},${cell.b})`
      } else if (colorMode === "retro-matrix") {
        fill = "#22c55e"
      } else if (colorMode === "retro-amber") {
        fill = "#f59e0b"
      } else if (colorMode === "cyberpunk") {
        const ratio = (colIdx + rowIdx) / (result.width + result.height)
        fill = ratio < 0.5 ? "#06b6d4" : "#ec4899"
      } else if (bgColor === "#ffffff") {
        fill = "#0f172a"
      }
      rowContent += `<tspan x="${x}" fill="${fill}">${escapeXml(cell.char)}</tspan>`
    })
    rowContent += `</text>\n`
    content += rowContent
  })

  content += `  </g>\n</svg>`
  return content
}

export function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case "<": return "&lt;"
      case ">": return "&gt;"
      case "&": return "&amp;"
      case "'": return "&apos;"
      case '"': return "&quot;"
      default: return c
    }
  })
}

export function escapeHtml(unsafe: string): string {
  return escapeXml(unsafe)
}
