import { wasmEncodeQr } from '@/lib/wasm/codec'

/** Lower ECC → smaller QR version → larger modules on screen → easier to scan. */
const DEFAULT_ECC = 'L'
const DEFAULT_BORDER = 4
const ENCODE_FAILED_MESSAGE =
  'Could not encode that payload as a QR code. Try a smaller file.'

/**
 * QR module grid as a flat row-major buffer of 0/1 bytes (`size * size`).
 *
 * Kept flat so workers can transfer the underlying `ArrayBuffer` without
 * structured-cloning nested `boolean[][]` arrays.
 */
export type QrMatrix = {
  size: number
  version: number
  modules: Uint8Array
}

export type EncodeQrOptions = {
  ecc?: 'L' | 'M' | 'Q' | 'H'
  border?: number
  minVersion?: number
  maxVersion?: number
  boostEcc?: boolean
}

/**
 * Encodes raw bytes into a QR matrix using byte mode.
 *
 * Implemented in Rust/WASM via the `qrcode` crate (ECC defaults to M, quiet
 * zone defaults to 2).
 */
export const encodeQrBytes = (
  bytes: Uint8Array,
  options: EncodeQrOptions = {},
): QrMatrix => {
  try {
    const matrix = wasmEncodeQr(
      bytes,
      options.ecc ?? DEFAULT_ECC,
      options.border ?? DEFAULT_BORDER,
    )

    try {
      return {
        size: matrix.size,
        version: matrix.version,
        modules: new Uint8Array(matrix.modules),
      }
    } finally {
      matrix.free()
    }
  } catch {
    throw new Error(ENCODE_FAILED_MESSAGE)
  }
}

/**
 * Converts UTF-8 text into a `Uint8Array` for the binary QR path.
 *
 * Useful for smoke-testing encoding with a small string before wiring up
 * full file streams.
 */
export const textToBytes = (text: string): Uint8Array =>
  new TextEncoder().encode(text)
