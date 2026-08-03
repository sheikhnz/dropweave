import jsQR from 'jsqr'

/**
 * Decodes a QR code from raw image pixels into binary payload bytes.
 *
 * Returns `null` when no QR is found in the image. Uses jsQR's `binaryData`
 * so byte-mode payloads above 0x7F are preserved.
 */
export const decodeQrImageData = (imageData: ImageData): Uint8Array | null => {
  const result = jsQR(imageData.data, imageData.width, imageData.height, {
    inversionAttempts: 'attemptBoth',
  })

  if (!result) {
    return null
  }

  return Uint8Array.from(result.binaryData)
}
