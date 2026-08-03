import { CHUNK_SIZE } from '@/lib/transfer/constants'

/**
 * Splits file bytes into fixed-size source blocks, zero-padding the final
 * block when needed. An empty file yields zero blocks.
 */
export const splitSourceBlocks = (
  bytes: Uint8Array,
  blockSize: number = CHUNK_SIZE,
): Uint8Array[] => {
  if (blockSize <= 0) {
    throw new Error('blockSize must be greater than zero.')
  }

  if (bytes.byteLength === 0) {
    return []
  }

  const blockCount = Math.ceil(bytes.byteLength / blockSize)
  const blocks: Uint8Array[] = []

  for (let index = 0; index < blockCount; index += 1) {
    const offset = index * blockSize
    const block = new Uint8Array(blockSize)
    const slice = bytes.subarray(offset, offset + blockSize)
    block.set(slice)
    blocks.push(block)
  }

  return blocks
}

/**
 * Concatenates recovered source blocks and trims padding back to `fileSize`.
 */
export const joinSourceBlocks = (
  blocks: Uint8Array[],
  fileSize: number,
): Uint8Array => {
  if (!Number.isInteger(fileSize) || fileSize < 0) {
    throw new Error('fileSize must be a non-negative integer.')
  }

  if (fileSize === 0) {
    return new Uint8Array(0)
  }

  const bytes = new Uint8Array(fileSize)
  let offset = 0

  for (const block of blocks) {
    if (offset >= fileSize) {
      break
    }

    const copyLength = Math.min(block.byteLength, fileSize - offset)
    bytes.set(block.subarray(0, copyLength), offset)
    offset += copyLength
  }

  if (offset !== fileSize) {
    throw new Error('Recovered blocks do not cover the declared file size.')
  }

  return bytes
}
