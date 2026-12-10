type ImageEncodingOptions = {
  type: string
  quality?: number
  maxWidth?: number | null
  backgroundColor?: string
}

export async function encodeImage(
  file: File,
  { type, quality, maxWidth, backgroundColor }: ImageEncodingOptions,
) {
  const canvas = document.createElement("canvas")

  try {
    const bitmap = await createImageBitmap(file)
    try {
      const scale = maxWidth && bitmap.width > maxWidth ? maxWidth / bitmap.width : 1
      canvas.width = Math.max(1, Math.round(bitmap.width * scale))
      canvas.height = Math.max(1, Math.round(bitmap.height * scale))

      const context = canvas.getContext("2d", { willReadFrequently: false })
      if (!context) throw new Error("Canvas context is unavailable")

      if (backgroundColor) {
        context.fillStyle = backgroundColor
        context.fillRect(0, 0, canvas.width, canvas.height)
      }

      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    } finally {
      bitmap.close()
    }

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob)
        else reject(new Error("Browser could not create an image file"))
      }, type, quality)
    })
  } finally {
    canvas.width = 0
    canvas.height = 0
  }
}
