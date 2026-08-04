const SHA256_BYTE_LENGTH = 32
const HEX_RADIX = 16
const HEX_PAD_LENGTH = 2

/**
 * Copies into a fresh `ArrayBuffer`-backed view so Web Crypto accepts the input
 * under TypeScript's stricter `BufferSource` typing.
 */
const toArrayBufferView = (bytes: Uint8Array): Uint8Array<ArrayBuffer> => {
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  return copy
}

/**
 * Computes the SHA-256 digest of binary data via the Web Crypto API.
 */
export const hashFile = async (bytes: Uint8Array): Promise<Uint8Array> => {
  const digest = await crypto.subtle.digest('SHA-256', toArrayBufferView(bytes))
  return new Uint8Array(digest)
}

/**
 * Formats a digest as a lowercase hex string for display.
 */
export const digestToHex = (digest: Uint8Array): string => {
  let hex = ''

  for (const byte of digest) {
    hex += byte.toString(HEX_RADIX).padStart(HEX_PAD_LENGTH, '0')
  }

  return hex
}

/**
 * Compares two digests for equality without short-circuiting on the first
 * mismatch, so timing does not leak how far the buffers agreed.
 */
export const digestsEqual = (left: Uint8Array, right: Uint8Array): boolean => {
  if (
    left.byteLength !== SHA256_BYTE_LENGTH ||
    right.byteLength !== SHA256_BYTE_LENGTH
  ) {
    return false
  }

  let difference = 0

  for (let index = 0; index < SHA256_BYTE_LENGTH; index += 1) {
    difference |= left[index]! ^ right[index]!
  }

  return difference === 0
}
