import { wasmEncodeQr } from '@/lib/wasm/codec'

/** Lower ECC → smaller QR version → larger modules on screen → easier to scan. */
const DEFAULT_ECC = 'L'
const DEFAULT_BORDER = 4
const ENCODE_FAILED_MESSAGE =
  'Could not encode that payload as a QR code. Try a smaller file.'

export type QrMatrix = {
  size: number
  version: number
  modules: boolean[][]
}

export type EncodeQrOptions = {
  ecc?: 'L' | 'M' | 'Q' | 'H'
  border?: number
  minVersion?: number
  maxVersion?: number
  boostEcc?: boolean
}

/**
 * Rebuilds a 2D boolean module grid from the flat WASM row-major buffer.
 */
const modulesFromFlat = (size: number, flat: Uint8Array): boolean[][] => {
  const modules: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false),
  )

  for (let row = 0; row < size; row += 1) {
    const rowModules = modules[row]!
    const rowOffset = row * size

    for (let col = 0; col < size; col += 1) {
      rowModules[col] = flat[rowOffset + col] === 1
    }
  }

  return modules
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
        modules: modulesFromFlat(matrix.size, matrix.modules),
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
