import { encode } from 'uqr'
import type { QrCodeGenerateOptions } from 'uqr'

const DEFAULT_ECC = 'M' as const
const DEFAULT_BORDER = 2
const ENCODE_FAILED_MESSAGE =
  'Could not encode that payload as a QR code. Try a smaller file.'

export type QrMatrix = {
  size: number
  version: number
  modules: boolean[][]
}

export type EncodeQrOptions = Pick<
  QrCodeGenerateOptions,
  'ecc' | 'border' | 'minVersion' | 'maxVersion' | 'boostEcc'
>

/**
 * Encodes raw bytes into a QR matrix using byte mode.
 *
 * `uqr` only accepts plain arrays for binary input (`Array.isArray`), so the
 * `Uint8Array` is copied before encoding. Do not pass a JS string of the
 * binary data — that would corrupt bytes above 0x7F.
 */
export const encodeQrBytes = (
  bytes: Uint8Array,
  options: EncodeQrOptions = {},
): QrMatrix => {
  try {
    const result = encode(Array.from(bytes), {
      ecc: options.ecc ?? DEFAULT_ECC,
      border: options.border ?? DEFAULT_BORDER,
      minVersion: options.minVersion,
      maxVersion: options.maxVersion,
      boostEcc: options.boostEcc,
    })

    return {
      size: result.size,
      version: result.version,
      modules: result.data,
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
