import { CHUNK_SIZE } from '@/lib/transfer/constants'

/**
 * Splits binary data into fixed-size chunks for one-QR-per-chunk encoding.
 *
 * Uses `subarray` views so callers avoid copying unless they encode immediately.
 * An empty payload still yields one empty chunk so the stream has a displayable
 * frame.
 */
export const chunkFile = (
  bytes: Uint8Array,
  chunkSize: number = CHUNK_SIZE,
): Uint8Array[] => {
  if (chunkSize <= 0) {
    throw new Error('chunkSize must be greater than zero.')
  }

  if (bytes.byteLength === 0) {
    return [bytes.subarray(0, 0)]
  }

  const chunks: Uint8Array[] = []

  for (let offset = 0; offset < bytes.byteLength; offset += chunkSize) {
    chunks.push(bytes.subarray(offset, offset + chunkSize))
  }

  return chunks
}
