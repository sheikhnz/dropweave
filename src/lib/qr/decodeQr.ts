import { wasmDecodeQr } from '@/lib/wasm/codec'

/**
 * Copies RGBA pixels into a tightly packed buffer for the WASM boundary.
 *
 * wasm-bindgen can mishandle views with a non-zero `byteOffset`.
 */
const toPackedRgba = (data: ArrayLike<number>): Uint8Array => {
  const packed = new Uint8Array(data.length)
  packed.set(data)
  return packed
}

/**
 * Decodes a QR code from an RGBA8 buffer into binary payload bytes.
 *
 * Returns `null` when no QR is found. Implemented in Rust/WASM via `quircs`.
 */
export const decodeQrRgba = (
  rgba: Uint8Array,
  width: number,
  height: number,
): Uint8Array | null => {
  if (width <= 0 || height <= 0 || rgba.byteLength !== width * height * 4) {
    return null
  }

  try {
    const result = wasmDecodeQr(toPackedRgba(rgba), width, height) as
      | Uint8Array
      | undefined

    if (!result || result.byteLength === 0) {
      return null
    }

    return result.slice()
  } catch {
    return null
  }
}

/**
 * Decodes a QR code from an `ImageData` pixel buffer via Rust/WASM (`quircs`).
 */
export const decodeQrImageData = (imageData: ImageData): Uint8Array | null =>
  decodeQrRgba(
    toPackedRgba(imageData.data),
    imageData.width,
    imageData.height,
  )
