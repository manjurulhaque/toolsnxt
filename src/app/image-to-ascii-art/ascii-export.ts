export type Tone =
  | "standard"
  | "dense"
  | "braille"
  | "blocks"
  | "geometric"
  | "katakana"
  | "math"
  | "minimal"
  | "binary"

export type ColorMode = "color" | "monochrome" | "retro-matrix" | "retro-amber" | "cyberpunk"
export type TerminalTheme = "obsidian" | "black" | "matrix" | "amber" | "paper"
export type DitherAlgorithm = "none" | "floyd-steinberg" | "atkinson" | "bayer"
export type EdgeMode = "none" | "sobel-overlay" | "edges-only"
export type MonospaceFont = "modern" | "consolas" | "retro" | "courier"

export const MONOSPACE_FONTS: Record<
  MonospaceFont,
  { label: string; family: string; desc: string }
> = {
  modern: {
    label: "Modern Code",
    family: "'Fira Code', 'Cascadia Code', 'JetBrains Mono', Consolas, monospace",
    desc: "Clean contemporary monospace typography",
  },
  consolas: {
    label: "Consolas",
    family: "Consolas, 'Lucida Console', Monaco, monospace",
    desc: "Standard Windows developer terminal typeface",
  },
  retro: {
    label: "Retro CRT",
    family: "'VT323', 'Courier New', monospace",
    desc: "Classic 1980s DEC VT100 phosphor terminal style",
  },
  courier: {
    label: "Courier New",
    family: "'Courier New', Courier, monospace",
    desc: "Classic typewriter and unix teleprinter standard",
  },
}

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

export const TONE_MAPS: Record<Tone, { label: string; chars: string; desc: string; badge?: string }> = {
  standard: {
    label: "Standard",
    chars: " .:-=+*#%@",
    desc: "10-level balanced grayscale ramp",
    badge: "Classic",
  },
  dense: {
    label: "Detailed 70",
    chars: " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$",
    desc: "70-character ultra high-fidelity ramp",
    badge: "High-Fi",
  },
  braille: {
    label: "Braille Matrix",
    chars: "⠀⠁⠂⠃⠄⠅⠆⠇⠈⠉⠊⠋⠌⠍⠎⠏⠐⠑⠒⠓⠔⠕⠖⠗⠘⠙⠚⠛⠜⠝⠞⠟⠠⠡⠢⠣⠤⠥⠦⠧⠨⠩⠪⠫⠬⠭⠮⠯⠰⠱⠲⠳⠴⠵⠶⠷⠸⠹⠺⠻⠼⠽⠾⠿⡀⡁⡂⡃⡄⡅⡆⡇⡈⡉⡊⡋⡌⡍⡎⡏⡐⡑⡒⡓⡔⡕⡖⡗⡘⡙⡚⡛⡜⡝⡞⡟⡠⡡⡢⡣⡤⡥⡦⡧⡨⡩⡪⡫⡬⡭⡮⡯⡰⡱⡲⡳⡴⡵⡶⡷⡸⡹⡺⡻⡼⡽⡾⡿⢀⢁⢂⢃⢄⢅⢆⢇⢈⢉⢊⢋⢌⢍⢎⢏⢐⢑⢒⢓⢔⢕⢖⢗⢘⢙⢚⢛⢜⢝⢞⢟⢠⢡⢢⢣⢤⢥⢦⢧⢨⢩⢪⢫⢬⢭⢮⢯⢰⢱⢲⢳⢴⢵⢶⢷⢸⢹⢺⢻⢼⢽⢾⢿⣀⣁⣂⣃⣄⣅⣆⣇⣈⣉⣊⣋⣌⣍⣎⣏⣐⣑⣒⣓⣔⣕⣖⣗⣘⣙⣚⣛⣜⣝⣞⣟⣠⣡⣢⣣⣤⣥⣦⣧⣨⣩⣪⣫⣬⣭⣮⣯⣰⣱⣲⣳⣴⣵⣶⣷⣸⣹⣺⣻⣼⣽⣾⣿",
    desc: "2×4 subpixel dot grid delivering 8× spatial detail",
    badge: "8× Res",
  },
  blocks: {
    label: "Block Shades",
    chars: " ░▒▓█",
    desc: "Continuous density halftone shading blocks",
    badge: "Unicode",
  },
  geometric: {
    label: "CP437 Halftone",
    chars: " ·░▒▓█▀▄▌▐",
    desc: "Classic MS-DOS terminal & ANSI BBS geometry",
    badge: "MS-DOS",
  },
  katakana: {
    label: "Cyber Katakana",
    chars: " ｦｱｳｴｵｶｷｹｺｻｼｽｾｿﾀﾂﾃﾅﾆﾇﾈﾊﾋﾎﾏﾐﾑﾒﾓﾔﾕﾗﾘﾜ",
    desc: "Retro anime & cyberpunk Matrix digital rain",
    badge: "Cyber",
  },
  math: {
    label: "Math & Science",
    chars: " ·±÷×√∫≈≠≡≤≥∂∇∑∏∞",
    desc: "Engineering, physics, and scientific notation",
    badge: "LaTeX",
  },
  minimal: {
    label: "Minimalist",
    chars: " ·:;*#",
    desc: "Clean modern punctuation glyphs",
    badge: "Clean",
  },
  binary: {
    label: "Binary Matrix",
    chars: " 01",
    desc: "Cyberpunk 0 and 1 terminal machine code",
    badge: "0101",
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
  tone?: Tone
  toneChars: string
  invert: boolean
  contrast: number
  brightness?: number
  gamma?: number
  sharpen?: number
  dither?: DitherAlgorithm
  edgeMode?: EdgeMode
  edgeThreshold?: number
  brailleThreshold?: number
  aspectRatioCorrection?: number
}

export async function convertImageToAscii(
  url: string,
  options: ConvertImageOptions,
): Promise<AsciiResult> {
  const image = await loadImage(url)
  const naturalAspect = image.naturalHeight / image.naturalWidth

  // SPECIAL MODE: Unicode Braille 2x4 Subpixel Dot Matrix (8x Spatial Resolution)
  if (options.tone === "braille") {
    const outputWidth = options.width
    const sampleWidth = outputWidth * 2
    const fontAspect = options.aspectRatioCorrection ?? 0.48
    let sampleHeight = Math.max(4, Math.round(outputWidth * naturalAspect * fontAspect * 4))
    sampleHeight = Math.ceil(sampleHeight / 4) * 4
    const outputHeight = sampleHeight / 4

    const canvas = document.createElement("canvas")
    canvas.width = sampleWidth
    canvas.height = sampleHeight

    const context = canvas.getContext("2d", { willReadFrequently: true })
    if (!context) throw new Error("Canvas is unavailable")

    context.drawImage(image, 0, 0, sampleWidth, sampleHeight)
    const pixels = context.getImageData(0, 0, sampleWidth, sampleHeight).data

    const totalSubpixels = sampleWidth * sampleHeight
    const baseLum = new Float32Array(totalSubpixels)
    const brightness = options.brightness ?? 0
    const contrast = options.contrast
    const gamma = options.gamma ?? 1
    const invert = options.invert

    for (let sy = 0; sy < sampleHeight; sy++) {
      for (let sx = 0; sx < sampleWidth; sx++) {
        const idx = (sy * sampleWidth + sx) * 4
        const r = pixels[idx]
        const g = pixels[idx + 1]
        const b = pixels[idx + 2]
        const a = pixels[idx + 3] / 255

        let lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) * a + 255 * (1 - a)
        if (brightness !== 0) lum = lum + brightness
        if (contrast !== 1) lum = (lum - 128) * contrast + 128
        if (gamma !== 1 && gamma > 0) {
          const norm = clamp(lum, 0, 255) / 255
          lum = 255 * Math.pow(norm, 1 / gamma)
        }
        if (invert) lum = 255 - lum
        baseLum[sy * sampleWidth + sx] = clamp(lum, 0, 255)
      }
    }

    let processLum = baseLum
    const sharpen = options.sharpen ?? 0
    if (sharpen > 0) {
      processLum = new Float32Array(totalSubpixels)
      const factor = (sharpen / 100) * 0.75
      for (let sy = 0; sy < sampleHeight; sy++) {
        for (let sx = 0; sx < sampleWidth; sx++) {
          const center = baseLum[sy * sampleWidth + sx]
          const top = sy > 0 ? baseLum[(sy - 1) * sampleWidth + sx] : center
          const bottom = sy < sampleHeight - 1 ? baseLum[(sy + 1) * sampleWidth + sx] : center
          const left = sx > 0 ? baseLum[sy * sampleWidth + (sx - 1)] : center
          const right = sx < sampleWidth - 1 ? baseLum[sy * sampleWidth + (sx + 1)] : center
          const lap = 4 * center - top - bottom - left - right
          processLum[sy * sampleWidth + sx] = clamp(center + factor * lap, 0, 255)
        }
      }
    }

    const edgeMode = options.edgeMode ?? "none"
    const edgeThreshold = options.edgeThreshold ?? 35
    const edgeDotGrid = new Uint8Array(totalSubpixels)

    if (edgeMode !== "none") {
      for (let sy = 0; sy < sampleHeight; sy++) {
        const y0 = Math.max(0, sy - 1)
        const y1 = sy
        const y2 = Math.min(sampleHeight - 1, sy + 1)

        for (let sx = 0; sx < sampleWidth; sx++) {
          const x0 = Math.max(0, sx - 1)
          const x1 = sx
          const x2 = Math.min(sampleWidth - 1, sx + 1)

          const p00 = baseLum[y0 * sampleWidth + x0]
          const p01 = baseLum[y0 * sampleWidth + x1]
          const p02 = baseLum[y0 * sampleWidth + x2]
          const p10 = baseLum[y1 * sampleWidth + x0]
          const p12 = baseLum[y1 * sampleWidth + x2]
          const p20 = baseLum[y2 * sampleWidth + x0]
          const p21 = baseLum[y2 * sampleWidth + x1]
          const p22 = baseLum[y2 * sampleWidth + x2]

          const gx = (p02 + 2 * p12 + p22) - (p00 + 2 * p10 + p20)
          const gy = (p20 + 2 * p21 + p22) - (p00 + 2 * p01 + p02)
          const mag = Math.sqrt(gx * gx + gy * gy) / 4

          if (mag >= edgeThreshold) {
            edgeDotGrid[sy * sampleWidth + sx] = 1
          }
        }
      }
    }

    const dotGrid = new Uint8Array(totalSubpixels)
    const brailleThreshold = options.brailleThreshold ?? 128
    const dither = options.dither ?? "none"

    if (dither === "bayer") {
      for (let sy = 0; sy < sampleHeight; sy++) {
        for (let sx = 0; sx < sampleWidth; sx++) {
          const idx = sy * sampleWidth + sx
          const bayerVal = BAYER_4X4[sy % 4][sx % 4]
          const shifted = processLum[idx] + (bayerVal / 16 - 0.5) * 64
          const isEdge = edgeDotGrid[idx] === 1

          if (edgeMode === "edges-only") {
            dotGrid[idx] = isEdge ? 1 : 0
          } else if (edgeMode === "sobel-overlay" && isEdge) {
            dotGrid[idx] = 1
          } else {
            dotGrid[idx] = shifted < brailleThreshold ? 1 : 0
          }
        }
      }
    } else if (dither === "floyd-steinberg" || dither === "atkinson") {
      const ditherBuf = new Float32Array(processLum)
      for (let sy = 0; sy < sampleHeight; sy++) {
        for (let sx = 0; sx < sampleWidth; sx++) {
          const idx = sy * sampleWidth + sx
          const val = ditherBuf[idx]
          const isEdge = edgeDotGrid[idx] === 1

          let dotOn = false
          if (edgeMode === "edges-only") {
            dotOn = isEdge
          } else if (edgeMode === "sobel-overlay" && isEdge) {
            dotOn = true
          } else {
            dotOn = val < brailleThreshold
          }

          dotGrid[idx] = dotOn ? 1 : 0
          const target = dotOn ? 0 : 255
          const err = val - target

          if (dither === "floyd-steinberg") {
            addDitherError(ditherBuf, sampleWidth, sampleHeight, sx + 1, sy, err, 7 / 16)
            addDitherError(ditherBuf, sampleWidth, sampleHeight, sx - 1, sy + 1, err, 3 / 16)
            addDitherError(ditherBuf, sampleWidth, sampleHeight, sx, sy + 1, err, 5 / 16)
            addDitherError(ditherBuf, sampleWidth, sampleHeight, sx + 1, sy + 1, err, 1 / 16)
          } else {
            addDitherError(ditherBuf, sampleWidth, sampleHeight, sx + 1, sy, err, 1 / 8)
            addDitherError(ditherBuf, sampleWidth, sampleHeight, sx + 2, sy, err, 1 / 8)
            addDitherError(ditherBuf, sampleWidth, sampleHeight, sx - 1, sy + 1, err, 1 / 8)
            addDitherError(ditherBuf, sampleWidth, sampleHeight, sx, sy + 1, err, 1 / 8)
            addDitherError(ditherBuf, sampleWidth, sampleHeight, sx + 1, sy + 1, err, 1 / 8)
            addDitherError(ditherBuf, sampleWidth, sampleHeight, sx, sy + 2, err, 1 / 8)
          }
        }
      }
    } else {
      for (let i = 0; i < totalSubpixels; i++) {
        const isEdge = edgeDotGrid[i] === 1
        if (edgeMode === "edges-only") {
          dotGrid[i] = isEdge ? 1 : 0
        } else if (edgeMode === "sobel-overlay" && isEdge) {
          dotGrid[i] = 1
        } else {
          dotGrid[i] = processLum[i] < brailleThreshold ? 1 : 0
        }
      }
    }

    const lines: AsciiLine[] = []
    const plainTextLines: string[] = []

    for (let cy = 0; cy < outputHeight; cy++) {
      const row: AsciiCell[] = []
      let plainRow = ""

      for (let cx = 0; cx < outputWidth; cx++) {
        let mask = 0
        let rSum = 0
        let gSum = 0
        let bSum = 0
        let aSum = 0
        let activeCount = 0

        let totalR = 0
        let totalG = 0
        let totalB = 0
        let totalA = 0

        for (let dy = 0; dy < 4; dy++) {
          for (let dx = 0; dx < 2; dx++) {
            const sx = cx * 2 + dx
            const sy = cy * 4 + dy
            const sIdx = sy * sampleWidth + sx
            const pIdx = sIdx * 4

            const pr = pixels[pIdx]
            const pg = pixels[pIdx + 1]
            const pb = pixels[pIdx + 2]
            const pa = pixels[pIdx + 3] / 255

            totalR += pr
            totalG += pg
            totalB += pb
            totalA += pa

            if (dotGrid[sIdx] === 1) {
              activeCount++
              rSum += pr
              gSum += pg
              bSum += pb
              aSum += pa

              // Unicode Braille 2x4 dot standard bit offsets
              if (dx === 0 && dy === 0) mask |= 0x01
              else if (dx === 0 && dy === 1) mask |= 0x02
              else if (dx === 0 && dy === 2) mask |= 0x04
              else if (dx === 1 && dy === 0) mask |= 0x08
              else if (dx === 1 && dy === 1) mask |= 0x10
              else if (dx === 1 && dy === 2) mask |= 0x20
              else if (dx === 0 && dy === 3) mask |= 0x40
              else if (dx === 1 && dy === 3) mask |= 0x80
            }
          }
        }

        const char = mask === 0 ? "⠀" : String.fromCharCode(0x2800 + mask)

        let r = 0, g = 0, b = 0, a = 0
        if (activeCount > 0) {
          r = Math.round(rSum / activeCount)
          g = Math.round(gSum / activeCount)
          b = Math.round(bSum / activeCount)
          a = aSum / activeCount
        } else {
          r = Math.round(totalR / 8)
          g = Math.round(totalG / 8)
          b = Math.round(totalB / 8)
          a = totalA / 8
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

  // STANDARD / EXTENDED CHARACTER RAMP MODE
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

export function loadImage(url: string) {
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
          if (
            g.a < 0.05 ||
            g.text.trim().length === 0 ||
            g.text.replace(/[\s⠀]/g, "").length === 0
          ) {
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
  fontFamily = "'Courier New', Courier, Consolas, monospace",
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
      font-family: ${fontFamily};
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
  fontFamily: string = "'Courier New', Courier, Consolas, monospace",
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

  ctx.font = `${fontSize}px ${fontFamily}`
  ctx.textBaseline = "top"

  result.lines.forEach((line, rowIdx) => {
    const y = padding + rowIdx * charHeight
    line.forEach((cell, colIdx) => {
      if (cell.char === " " || cell.char === "⠀" || cell.a === 0) return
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
  fontFamily: string = "Courier New, Consolas, monospace",
): string {
  const charWidth = fontSize * 0.6
  const charHeight = fontSize * 1.05
  const width = Math.ceil(result.width * charWidth + 32)
  const height = Math.ceil(result.height * charHeight + 32)

  let content = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">\n`
  if (bgColor !== "transparent") {
    content += `  <rect width="100%" height="100%" fill="${bgColor}"/>\n`
  }
  content += `  <g font-family="${escapeXml(fontFamily)}" font-size="${fontSize}px" xml:space="preserve">\n`

  result.lines.forEach((line, rowIdx) => {
    const y = 20 + rowIdx * charHeight
    let rowContent = `    <text y="${y.toFixed(1)}">`
    line.forEach((cell, colIdx) => {
      if (cell.char === " " || cell.char === "⠀" || cell.a === 0) {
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
