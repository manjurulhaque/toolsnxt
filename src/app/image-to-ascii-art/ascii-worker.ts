import {
  AsciiCell,
  AsciiLine,
  AsciiResult,
  DitherAlgorithm,
  EdgeMode,
  Tone,
} from "./ascii-export"

export type WorkerJobPayload = {
  pixels: Uint8ClampedArray
  sampleWidth: number
  sampleHeight: number
  outputWidth: number
  outputHeight: number
  isBraille: boolean
  options: {
    tone: Tone
    toneChars: string
    invert: boolean
    contrast: number
    brightness: number
    gamma: number
    sharpen: number
    dither: DitherAlgorithm
    edgeMode: EdgeMode
    edgeThreshold: number
    brailleThreshold: number
  }
}

export type WorkerRequest = {
  id: number
  payload: WorkerJobPayload
}

export type WorkerResponse = {
  id: number
  result: AsciiResult
  durationMs: number
}

// Inlined worker code as a self-contained string script
const WORKER_SCRIPT = `
const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

function addDitherError(buf, w, h, x, y, err, weight) {
  if (x >= 0 && x < w && y >= 0 && y < h) {
    buf[y * w + x] = clamp(buf[y * w + x] + err * weight, 0, 255);
  }
}

function processAsciiJob(payload) {
  const { pixels, sampleWidth, sampleHeight, outputWidth, outputHeight, isBraille, options } = payload;
  const totalSubpixels = sampleWidth * sampleHeight;
  const baseLum = new Float32Array(totalSubpixels);

  const brightness = options.brightness || 0;
  const contrast = options.contrast;
  const gamma = options.gamma || 1;
  const invert = options.invert;

  for (let sy = 0; sy < sampleHeight; sy++) {
    for (let sx = 0; sx < sampleWidth; sx++) {
      const idx = (sy * sampleWidth + sx) * 4;
      const r = pixels[idx];
      const g = pixels[idx + 1];
      const b = pixels[idx + 2];
      const a = pixels[idx + 3] / 255;

      let lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) * a + 255 * (1 - a);
      if (brightness !== 0) lum = lum + brightness;
      if (contrast !== 1) lum = (lum - 128) * contrast + 128;
      if (gamma !== 1 && gamma > 0) {
        const norm = clamp(lum, 0, 255) / 255;
        lum = 255 * Math.pow(norm, 1 / gamma);
      }
      if (invert) lum = 255 - lum;
      baseLum[sy * sampleWidth + sx] = clamp(lum, 0, 255);
    }
  }

  let processLum = baseLum;
  const sharpen = options.sharpen || 0;
  if (sharpen > 0) {
    processLum = new Float32Array(totalSubpixels);
    const factor = (sharpen / 100) * 0.75;
    for (let sy = 0; sy < sampleHeight; sy++) {
      for (let sx = 0; sx < sampleWidth; sx++) {
        const center = baseLum[sy * sampleWidth + sx];
        const top = sy > 0 ? baseLum[(sy - 1) * sampleWidth + sx] : center;
        const bottom = sy < sampleHeight - 1 ? baseLum[(sy + 1) * sampleWidth + sx] : center;
        const left = sx > 0 ? baseLum[sy * sampleWidth + (sx - 1)] : center;
        const right = sx < sampleWidth - 1 ? baseLum[sy * sampleWidth + (sx + 1)] : center;
        const lap = 4 * center - top - bottom - left - right;
        processLum[sy * sampleWidth + sx] = clamp(center + factor * lap, 0, 255);
      }
    }
  }

  const edgeMode = options.edgeMode || "none";
  const edgeThreshold = options.edgeThreshold || 35;
  const dither = options.dither || "none";

  if (isBraille) {
    const edgeDotGrid = new Uint8Array(totalSubpixels);
    if (edgeMode !== "none") {
      for (let sy = 0; sy < sampleHeight; sy++) {
        const y0 = Math.max(0, sy - 1);
        const y1 = sy;
        const y2 = Math.min(sampleHeight - 1, sy + 1);
        for (let sx = 0; sx < sampleWidth; sx++) {
          const x0 = Math.max(0, sx - 1);
          const x1 = sx;
          const x2 = Math.min(sampleWidth - 1, sx + 1);

          const p00 = baseLum[y0 * sampleWidth + x0];
          const p01 = baseLum[y0 * sampleWidth + x1];
          const p02 = baseLum[y0 * sampleWidth + x2];
          const p10 = baseLum[y1 * sampleWidth + x0];
          const p12 = baseLum[y1 * sampleWidth + x2];
          const p20 = baseLum[y2 * sampleWidth + x0];
          const p21 = baseLum[y2 * sampleWidth + x1];
          const p22 = baseLum[y2 * sampleWidth + x2];

          const gx = (p02 + 2 * p12 + p22) - (p00 + 2 * p10 + p20);
          const gy = (p20 + 2 * p21 + p22) - (p00 + 2 * p01 + p02);
          const mag = Math.sqrt(gx * gx + gy * gy) / 4;

          if (mag >= edgeThreshold) {
            edgeDotGrid[sy * sampleWidth + sx] = 1;
          }
        }
      }
    }

    const dotGrid = new Uint8Array(totalSubpixels);
    const brailleThreshold = options.brailleThreshold || 128;

    if (dither === "bayer") {
      for (let sy = 0; sy < sampleHeight; sy++) {
        for (let sx = 0; sx < sampleWidth; sx++) {
          const idx = sy * sampleWidth + sx;
          const bayerVal = BAYER_4X4[sy % 4][sx % 4];
          const shifted = processLum[idx] + (bayerVal / 16 - 0.5) * 64;
          const isEdge = edgeDotGrid[idx] === 1;

          if (edgeMode === "edges-only") {
            dotGrid[idx] = isEdge ? 1 : 0;
          } else if (edgeMode === "sobel-overlay" && isEdge) {
            dotGrid[idx] = 1;
          } else {
            dotGrid[idx] = shifted < brailleThreshold ? 1 : 0;
          }
        }
      }
    } else if (dither === "floyd-steinberg" || dither === "atkinson") {
      const ditherBuf = new Float32Array(processLum);
      for (let sy = 0; sy < sampleHeight; sy++) {
        for (let sx = 0; sx < sampleWidth; sx++) {
          const idx = sy * sampleWidth + sx;
          const val = ditherBuf[idx];
          const isEdge = edgeDotGrid[idx] === 1;

          let dotOn = false;
          if (edgeMode === "edges-only") {
            dotOn = isEdge;
          } else if (edgeMode === "sobel-overlay" && isEdge) {
            dotOn = true;
          } else {
            dotOn = val < brailleThreshold;
          }

          dotGrid[idx] = dotOn ? 1 : 0;
          const target = dotOn ? 0 : 255;
          const err = val - target;

          if (dither === "floyd-steinberg") {
            addDitherError(ditherBuf, sampleWidth, sampleHeight, sx + 1, sy, err, 7 / 16);
            addDitherError(ditherBuf, sampleWidth, sampleHeight, sx - 1, sy + 1, err, 3 / 16);
            addDitherError(ditherBuf, sampleWidth, sampleHeight, sx, sy + 1, err, 5 / 16);
            addDitherError(ditherBuf, sampleWidth, sampleHeight, sx + 1, sy + 1, err, 1 / 16);
          } else {
            addDitherError(ditherBuf, sampleWidth, sampleHeight, sx + 1, sy, err, 1 / 8);
            addDitherError(ditherBuf, sampleWidth, sampleHeight, sx + 2, sy, err, 1 / 8);
            addDitherError(ditherBuf, sampleWidth, sampleHeight, sx - 1, sy + 1, err, 1 / 8);
            addDitherError(ditherBuf, sampleWidth, sampleHeight, sx, sy + 1, err, 1 / 8);
            addDitherError(ditherBuf, sampleWidth, sampleHeight, sx + 1, sy + 1, err, 1 / 8);
            addDitherError(ditherBuf, sampleWidth, sampleHeight, sx, sy + 2, err, 1 / 8);
          }
        }
      }
    } else {
      for (let i = 0; i < totalSubpixels; i++) {
        const isEdge = edgeDotGrid[i] === 1;
        if (edgeMode === "edges-only") {
          dotGrid[i] = isEdge ? 1 : 0;
        } else if (edgeMode === "sobel-overlay" && isEdge) {
          dotGrid[i] = 1;
        } else {
          dotGrid[i] = processLum[i] < brailleThreshold ? 1 : 0;
        }
      }
    }

    const lines = [];
    const plainTextLines = [];

    for (let cy = 0; cy < outputHeight; cy++) {
      const row = [];
      let plainRow = "";

      for (let cx = 0; cx < outputWidth; cx++) {
        let mask = 0;
        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let aSum = 0;
        let activeCount = 0;
        let totalR = 0;
        let totalG = 0;
        let totalB = 0;
        let totalA = 0;

        const dotMap = [
          [0, 0, 0x1],
          [0, 1, 0x2],
          [0, 2, 0x4],
          [0, 3, 0x40],
          [1, 0, 0x8],
          [1, 1, 0x10],
          [1, 2, 0x20],
          [1, 3, 0x80],
        ];

        for (let i = 0; i < 8; i++) {
          const dx = dotMap[i][0];
          const dy = dotMap[i][1];
          const bitVal = dotMap[i][2];

          const sx = cx * 2 + dx;
          const sy = cy * 4 + dy;

          if (sx < sampleWidth && sy < sampleHeight) {
            const subIdx = sy * sampleWidth + sx;
            const pIdx = subIdx * 4;

            const r = pixels[pIdx];
            const g = pixels[pIdx + 1];
            const b = pixels[pIdx + 2];
            const a = pixels[pIdx + 3];

            totalR += r;
            totalG += g;
            totalB += b;
            totalA += a;

            if (dotGrid[subIdx] === 1) {
              mask |= bitVal;
              rSum += r;
              gSum += g;
              bSum += b;
              aSum += a;
              activeCount++;
            }
          }
        }

        const char = String.fromCodePoint(0x2800 + mask);
        let cellR = Math.round(totalR / 8);
        let cellG = Math.round(totalG / 8);
        let cellB = Math.round(totalB / 8);
        let cellA = Number((totalA / 8 / 255).toFixed(2));

        if (activeCount > 0) {
          cellR = Math.round(rSum / activeCount);
          cellG = Math.round(gSum / activeCount);
          cellB = Math.round(bSum / activeCount);
          cellA = Number((aSum / activeCount / 255).toFixed(2));
        }

        row.push({ char, r: cellR, g: cellG, b: cellB, a: cellA });
        plainRow += char;
      }
      lines.push(row);
      plainTextLines.push(plainRow);
    }

    const text = plainTextLines.join("\\n");
    return {
      text,
      lines,
      width: outputWidth,
      height: outputHeight,
      charCount: text.length,
      lineCount: lines.length,
    };
  }

  // Standard / Extended Character Ramp Mode
  const isEdgePixel = new Uint8Array(totalSubpixels);
  const edgeChar = new Array(totalSubpixels).fill("");

  if (edgeMode !== "none") {
    for (let y = 0; y < outputHeight; y++) {
      const y0 = Math.max(0, y - 1);
      const y1 = y;
      const y2 = Math.min(outputHeight - 1, y + 1);

      for (let x = 0; x < outputWidth; x++) {
        const x0 = Math.max(0, x - 1);
        const x1 = x;
        const x2 = Math.min(outputWidth - 1, x + 1);

        const p00 = baseLum[y0 * outputWidth + x0];
        const p01 = baseLum[y0 * outputWidth + x1];
        const p02 = baseLum[y0 * outputWidth + x2];
        const p10 = baseLum[y1 * outputWidth + x0];
        const p12 = baseLum[y1 * outputWidth + x2];
        const p20 = baseLum[y2 * outputWidth + x0];
        const p21 = baseLum[y2 * outputWidth + x1];
        const p22 = baseLum[y2 * outputWidth + x2];

        const gx = (p02 + 2 * p12 + p22) - (p00 + 2 * p10 + p20);
        const gy = (p20 + 2 * p21 + p22) - (p00 + 2 * p01 + p02);
        const mag = Math.sqrt(gx * gx + gy * gy) / 4;

        if (mag >= edgeThreshold) {
          const idx = y * outputWidth + x;
          isEdgePixel[idx] = 1;
          let dir = Math.atan2(gy, gx) * (180 / Math.PI);
          if (dir < 0) dir += 180;
          if (dir >= 180) dir -= 180;

          if (dir < 22.5 || dir >= 157.5) edgeChar[idx] = "-";
          else if (dir >= 22.5 && dir < 67.5) edgeChar[idx] = "/";
          else if (dir >= 67.5 && dir < 112.5) edgeChar[idx] = "|";
          else edgeChar[idx] = "\\\\";
        }
      }
    }
  }

  const ditheredLum = new Float32Array(processLum);
  const ramp = options.toneChars || "@%#*+=-:. ";
  const rampLen = ramp.length;

  if (dither === "bayer") {
    for (let y = 0; y < outputHeight; y++) {
      for (let x = 0; x < outputWidth; x++) {
        const idx = y * outputWidth + x;
        const bayerVal = BAYER_4X4[y % 4][x % 4];
        const shift = (bayerVal / 16 - 0.5) * (255 / rampLen);
        ditheredLum[idx] = clamp(ditheredLum[idx] + shift, 0, 255);
      }
    }
  } else if (dither === "floyd-steinberg" || dither === "atkinson") {
    const step = 255 / Math.max(1, rampLen - 1);
    for (let y = 0; y < outputHeight; y++) {
      for (let x = 0; x < outputWidth; x++) {
        const idx = y * outputWidth + x;
        const oldVal = ditheredLum[idx];
        const quantized = Math.round(oldVal / step) * step;
        const err = oldVal - quantized;
        ditheredLum[idx] = clamp(quantized, 0, 255);

        if (dither === "floyd-steinberg") {
          addDitherError(ditheredLum, outputWidth, outputHeight, x + 1, y, err, 7 / 16);
          addDitherError(ditheredLum, outputWidth, outputHeight, x - 1, y + 1, err, 3 / 16);
          addDitherError(ditheredLum, outputWidth, outputHeight, x, y + 1, err, 5 / 16);
          addDitherError(ditheredLum, outputWidth, outputHeight, x + 1, y + 1, err, 1 / 16);
        } else {
          addDitherError(ditheredLum, outputWidth, outputHeight, x + 1, y, err, 1 / 8);
          addDitherError(ditheredLum, outputWidth, outputHeight, x + 2, y, err, 1 / 8);
          addDitherError(ditheredLum, outputWidth, outputHeight, x - 1, y + 1, err, 1 / 8);
          addDitherError(ditheredLum, outputWidth, outputHeight, x, y + 1, err, 1 / 8);
          addDitherError(ditheredLum, outputWidth, outputHeight, x + 1, y + 1, err, 1 / 8);
          addDitherError(ditheredLum, outputWidth, outputHeight, x, y + 2, err, 1 / 8);
        }
      }
    }
  }

  const lines = [];
  const plainTextLines = [];

  for (let y = 0; y < outputHeight; y++) {
    const row = [];
    let plainRow = "";

    for (let x = 0; x < outputWidth; x++) {
      const idx = y * outputWidth + x;
      const pIdx = idx * 4;

      const r = pixels[pIdx];
      const g = pixels[pIdx + 1];
      const b = pixels[pIdx + 2];
      const a = Number((pixels[pIdx + 3] / 255).toFixed(2));

      let char = " ";
      if (a > 0.05) {
        if (edgeMode === "edges-only") {
          char = isEdgePixel[idx] ? edgeChar[idx] : " ";
        } else if (edgeMode === "sobel-overlay" && isEdgePixel[idx]) {
          char = edgeChar[idx];
        } else {
          const lum = ditheredLum[idx];
          const charIndex = Math.min(
            rampLen - 1,
            Math.floor((lum / 256) * rampLen)
          );
          char = ramp[charIndex];
        }
      }

      row.push({ char, r, g, b, a });
      plainRow += char;
    }
    lines.push(row);
    plainTextLines.push(plainRow);
  }

  const text = plainTextLines.join("\\n");
  return {
    text,
    lines,
    width: outputWidth,
    height: outputHeight,
    charCount: text.length,
    lineCount: lines.length,
  };
}

self.onmessage = function (e) {
  const { id, payload } = e.data;
  const start = performance.now();
  const result = processAsciiJob(payload);
  const durationMs = Number((performance.now() - start).toFixed(1));
  self.postMessage({ id, result, durationMs });
};
`

/**
 * Creates an inline Web Worker from the self-contained script string.
 */
export function createAsciiWorker(): Worker | null {
  if (typeof window === "undefined" || typeof Worker === "undefined") {
    return null
  }
  try {
    const blob = new Blob([WORKER_SCRIPT], { type: "application/javascript" })
    const url = URL.createObjectURL(blob)
    const worker = new Worker(url)
    return worker
  } catch (err) {
    console.warn("Failed to create inline Web Worker, falling back to main-thread processing", err)
    return null
  }
}

/**
 * Executes the ASCII conversion directly on the main thread (fallback mode).
 */
export function executeAsciiDirect(payload: WorkerJobPayload): { result: AsciiResult; durationMs: number } {
  const start = performance.now()
  const { pixels, sampleWidth, sampleHeight, outputWidth, outputHeight, isBraille, options } = payload
  const totalSubpixels = sampleWidth * sampleHeight
  const baseLum = new Float32Array(totalSubpixels)

  const brightness = options.brightness || 0
  const contrast = options.contrast
  const gamma = options.gamma || 1
  const invert = options.invert

  const BAYER_4X4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ]

  function clamp(val: number, min: number, max: number): number {
    return Math.min(Math.max(val, min), max)
  }

  function addDitherError(buf: Float32Array, w: number, h: number, x: number, y: number, err: number, weight: number) {
    if (x >= 0 && x < w && y >= 0 && y < h) {
      buf[y * w + x] = clamp(buf[y * w + x] + err * weight, 0, 255)
    }
  }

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
  const sharpen = options.sharpen || 0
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

  const edgeMode = options.edgeMode || "none"
  const edgeThreshold = options.edgeThreshold || 35
  const dither = options.dither || "none"

  if (isBraille) {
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
    const brailleThreshold = options.brailleThreshold || 128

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

        const dotMap = [
          [0, 0, 0x1],
          [0, 1, 0x2],
          [0, 2, 0x4],
          [0, 3, 0x40],
          [1, 0, 0x8],
          [1, 1, 0x10],
          [1, 2, 0x20],
          [1, 3, 0x80],
        ]

        for (let i = 0; i < 8; i++) {
          const dx = dotMap[i][0]
          const dy = dotMap[i][1]
          const bitVal = dotMap[i][2]

          const sx = cx * 2 + dx
          const sy = cy * 4 + dy

          if (sx < sampleWidth && sy < sampleHeight) {
            const subIdx = sy * sampleWidth + sx
            const pIdx = subIdx * 4

            const r = pixels[pIdx]
            const g = pixels[pIdx + 1]
            const b = pixels[pIdx + 2]
            const a = pixels[pIdx + 3]

            totalR += r
            totalG += g
            totalB += b
            totalA += a

            if (dotGrid[subIdx] === 1) {
              mask |= bitVal
              rSum += r
              gSum += g
              bSum += b
              aSum += a
              activeCount++
            }
          }
        }

        const char = String.fromCodePoint(0x2800 + mask)
        let cellR = Math.round(totalR / 8)
        let cellG = Math.round(totalG / 8)
        let cellB = Math.round(totalB / 8)
        let cellA = Number((totalA / 8 / 255).toFixed(2))

        if (activeCount > 0) {
          cellR = Math.round(rSum / activeCount)
          cellG = Math.round(gSum / activeCount)
          cellB = Math.round(bSum / activeCount)
          cellA = Number((aSum / activeCount / 255).toFixed(2))
        }

        row.push({ char, r: cellR, g: cellG, b: cellB, a: cellA })
        plainRow += char
      }
      lines.push(row)
      plainTextLines.push(plainRow)
    }

    const text = plainTextLines.join("\n")
    const durationMs = Number((performance.now() - start).toFixed(1))
    return {
      result: {
        text,
        lines,
        width: outputWidth,
        height: outputHeight,
        charCount: text.length,
        lineCount: lines.length,
      },
      durationMs,
    }
  }

  // Standard / Extended Character Ramp Mode
  const isEdgePixel = new Uint8Array(totalSubpixels)
  const edgeChar = new Array<string>(totalSubpixels).fill("")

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

        const gx = (p02 + 2 * p12 + p22) - (p00 + 2 * p10 + p20)
        const gy = (p20 + 2 * p21 + p22) - (p00 + 2 * p01 + p02)
        const mag = Math.sqrt(gx * gx + gy * gy) / 4

        if (mag >= edgeThreshold) {
          const idx = y * outputWidth + x
          isEdgePixel[idx] = 1
          let dir = Math.atan2(gy, gx) * (180 / Math.PI)
          if (dir < 0) dir += 180
          if (dir >= 180) dir -= 180

          if (dir < 22.5 || dir >= 157.5) edgeChar[idx] = "-"
          else if (dir >= 22.5 && dir < 67.5) edgeChar[idx] = "/"
          else if (dir >= 67.5 && dir < 112.5) edgeChar[idx] = "|"
          else edgeChar[idx] = "\\"
        }
      }
    }
  }

  const ditheredLum = new Float32Array(processLum)
  const ramp = options.toneChars || "@%#*+=-:. "
  const rampLen = ramp.length

  if (dither === "bayer") {
    for (let y = 0; y < outputHeight; y++) {
      for (let x = 0; x < outputWidth; x++) {
        const idx = y * outputWidth + x
        const bayerVal = BAYER_4X4[y % 4][x % 4]
        const shift = (bayerVal / 16 - 0.5) * (255 / rampLen)
        ditheredLum[idx] = clamp(ditheredLum[idx] + shift, 0, 255)
      }
    }
  } else if (dither === "floyd-steinberg" || dither === "atkinson") {
    const step = 255 / Math.max(1, rampLen - 1)
    for (let y = 0; y < outputHeight; y++) {
      for (let x = 0; x < outputWidth; x++) {
        const idx = y * outputWidth + x
        const oldVal = ditheredLum[idx]
        const quantized = Math.round(oldVal / step) * step
        const err = oldVal - quantized
        ditheredLum[idx] = clamp(quantized, 0, 255)

        if (dither === "floyd-steinberg") {
          addDitherError(ditheredLum, outputWidth, outputHeight, x + 1, y, err, 7 / 16)
          addDitherError(ditheredLum, outputWidth, outputHeight, x - 1, y + 1, err, 3 / 16)
          addDitherError(ditheredLum, outputWidth, outputHeight, x, y + 1, err, 5 / 16)
          addDitherError(ditheredLum, outputWidth, outputHeight, x + 1, y + 1, err, 1 / 16)
        } else {
          addDitherError(ditheredLum, outputWidth, outputHeight, x + 1, y, err, 1 / 8)
          addDitherError(ditheredLum, outputWidth, outputHeight, x + 2, y, err, 1 / 8)
          addDitherError(ditheredLum, outputWidth, outputHeight, x - 1, y + 1, err, 1 / 8)
          addDitherError(ditheredLum, outputWidth, outputHeight, x, y + 1, err, 1 / 8)
          addDitherError(ditheredLum, outputWidth, outputHeight, x + 1, y + 1, err, 1 / 8)
          addDitherError(ditheredLum, outputWidth, outputHeight, x, y + 2, err, 1 / 8)
        }
      }
    }
  }

  const lines: AsciiLine[] = []
  const plainTextLines: string[] = []

  for (let y = 0; y < outputHeight; y++) {
    const row: AsciiCell[] = []
    let plainRow = ""

    for (let x = 0; x < outputWidth; x++) {
      const idx = y * outputWidth + x
      const pIdx = idx * 4

      const r = pixels[pIdx]
      const g = pixels[pIdx + 1]
      const b = pixels[pIdx + 2]
      const a = Number((pixels[pIdx + 3] / 255).toFixed(2))

      let char = " "
      if (a > 0.05) {
        if (edgeMode === "edges-only") {
          char = isEdgePixel[idx] ? edgeChar[idx] : " "
        } else if (edgeMode === "sobel-overlay" && isEdgePixel[idx]) {
          char = edgeChar[idx]
        } else {
          const lum = ditheredLum[idx]
          const charIndex = Math.min(
            rampLen - 1,
            Math.floor((lum / 256) * rampLen)
          )
          char = ramp[charIndex]
        }
      }

      row.push({ char, r, g, b, a })
      plainRow += char
    }
    lines.push(row)
    plainTextLines.push(plainRow)
  }

  const text = plainTextLines.join("\n")
  const durationMs = Number((performance.now() - start).toFixed(1))
  return {
    result: {
      text,
      lines,
      width: outputWidth,
      height: outputHeight,
      charCount: text.length,
      lineCount: lines.length,
    },
    durationMs,
  }
}

export class AsciiWorkerBridge {
  private worker: Worker | null = null
  private currentJobId = 0
  private pendingJobs = new Map<number, {
    resolve: (result: { result: AsciiResult; durationMs: number; isWorker: boolean }) => void
    reject: (error: Error) => void
  }>()
  private isAvailable = false

  constructor() {
    this.initWorker()
  }

  private initWorker() {
    this.worker = createAsciiWorker()
    if (this.worker) {
      this.isAvailable = true
      this.worker.onmessage = (e: MessageEvent<WorkerResponse>) => {
        const { id, result, durationMs } = e.data
        const job = this.pendingJobs.get(id)
        if (job) {
          this.pendingJobs.delete(id)
          job.resolve({ result, durationMs, isWorker: true })
        }
      }
      this.worker.onerror = (err) => {
        console.warn("Ascii Worker encountered an error, falling back to main-thread processing", err)
        this.terminate(new Error("ASCII worker failed"))
      }
    }
  }

  public get isWorkerActive(): boolean {
    return this.isAvailable && this.worker !== null
  }

  public process(payload: WorkerJobPayload): Promise<{ result: AsciiResult; durationMs: number; isWorker: boolean }> {
    const jobId = ++this.currentJobId

    const activeWorker = this.worker
    if (this.isWorkerActive && activeWorker) {
      return new Promise((resolve, reject) => {
        this.pendingJobs.set(jobId, { resolve, reject })
        try {
          activeWorker.postMessage({ id: jobId, payload }, [payload.pixels.buffer])
        } catch {
          this.pendingJobs.delete(jobId)
          // If transferable buffer transfer fails, execute synchronously
          const fallback = executeAsciiDirect(payload)
          resolve({ ...fallback, isWorker: false })
        }
      })
    }

    // Direct synchronous fallback
    return Promise.resolve({
      ...executeAsciiDirect(payload),
      isWorker: false,
    })
  }

  public terminate(error = new Error("ASCII worker stopped")) {
    if (this.worker) {
      this.worker.terminate()
      this.worker = null
      this.isAvailable = false
    }
    for (const job of this.pendingJobs.values()) job.reject(error)
    this.pendingJobs.clear()
  }
}

