import { encodeImage } from "@/lib/image-encoding"

const pngSignature = 0x89504e47
const riff = 0x52494646
const webp = 0x57454250
const webpExtended = 0x56503858
const pngAnimationControl = 0x6163544c
const pngImageData = 0x49444154
const pngEnd = 0x49454e44

async function isAnimatedPng(file: File) {
  // An APNG animation control chunk must come before the first image data chunk.
  for (let offset = 8; offset + 12 <= file.size;) {
    const chunk = new DataView(await file.slice(offset, offset + 8).arrayBuffer())
    const type = chunk.getUint32(4)
    if (type === pngImageData || type === pngEnd) return false
    if (type === pngAnimationControl) return true
    offset += chunk.getUint32(0) + 12 // Length, type, data, and CRC.
  }
  return false
}

export async function compressImage(file: File, quality: number) {
  const header = new DataView(await file.slice(0, 21).arrayBuffer())
  const isJpeg = header.byteLength >= 3 && header.getUint16(0) === 0xffd8 && header.getUint8(2) === 0xff
  const isPng = header.byteLength >= 8 && header.getUint32(0) === pngSignature && header.getUint32(4) === 0x0d0a1a0a
  const isWebp = header.byteLength >= 12 && header.getUint32(0) === riff && header.getUint32(8) === webp

  if (!isJpeg && !isPng && !isWebp) {
    throw new Error("Choose a JPG, PNG, or WebP image.")
  }

  const isAnimatedWebp = isWebp && header.byteLength >= 21 &&
    header.getUint32(12) === webpExtended && Boolean(header.getUint8(20) & 0x02)
  const original = { blob: file, name: file.name }
  if (isAnimatedWebp || (isPng && await isAnimatedPng(file))) {
    return { ...original, note: "Original kept to preserve animation" }
  }

  const type = isJpeg ? "image/jpeg" : "image/webp"
  const blob = await encodeImage(file, { type, quality })
  if (blob.type !== type) {
    return { ...original, note: "Original kept because this browser cannot encode WebP" }
  }
  if (blob.size >= file.size) {
    return { ...original, note: "Original kept because it was already smaller or the same size" }
  }

  const stem = file.name.replace(/\.[^.]+$/, "") || "image"
  const name = `${stem}.${isJpeg ? "jpg" : "webp"}`
  return { blob, name, note: isPng ? "Saved as WebP" : undefined }
}
