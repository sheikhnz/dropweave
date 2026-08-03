import type { TransferFrame } from '@/lib/transfer/frameCodec'

export type ChunkStore = {
  totalFrames: number | null
  chunks: Map<number, Uint8Array>
}

/**
 * Creates an empty collector for optically received QR payloads.
 */
export const createChunkStore = (): ChunkStore => ({
  totalFrames: null,
  chunks: new Map(),
})

/**
 * Stores a framed payload by index. Resets the store when `totalFrames`
 * changes, treating that as the start of a new transfer.
 *
 * Duplicate indices keep the first payload received.
 */
export const addChunk = (
  store: ChunkStore,
  frame: TransferFrame,
): ChunkStore => {
  if (store.totalFrames !== null && store.totalFrames !== frame.totalFrames) {
    const nextStore = createChunkStore()
    nextStore.totalFrames = frame.totalFrames
    nextStore.chunks.set(frame.frameIndex, frame.payload.slice())
    return nextStore
  }

  if (store.chunks.has(frame.frameIndex)) {
    return store
  }

  const chunks = new Map(store.chunks)
  chunks.set(frame.frameIndex, frame.payload.slice())

  return {
    totalFrames: frame.totalFrames,
    chunks,
  }
}

/**
 * Returns ascending indices in `[0, totalFrames)` that have not been received.
 */
export const getMissingIndices = (
  store: ChunkStore,
  totalFrames: number,
): number[] => {
  const missing: number[] = []

  for (let index = 0; index < totalFrames; index += 1) {
    if (!store.chunks.has(index)) {
      missing.push(index)
    }
  }

  return missing
}

/**
 * Concatenates data payloads (frames 1..N-1) in index order.
 *
 * Frame 0 is reserved for metadata and is excluded. Returns `null` when any
 * required data frame is missing. A metadata-only stream (`totalFrames === 1`)
 * reconstructs as an empty file.
 */
export const reconstructFile = (
  store: ChunkStore,
  totalFrames: number,
): Uint8Array | null => {
  if (totalFrames < 1) {
    return null
  }

  for (let index = 1; index < totalFrames; index += 1) {
    if (!store.chunks.has(index)) {
      return null
    }
  }

  if (totalFrames === 1) {
    return new Uint8Array(0)
  }

  let totalBytes = 0

  for (let index = 1; index < totalFrames; index += 1) {
    totalBytes += store.chunks.get(index)!.byteLength
  }

  const bytes = new Uint8Array(totalBytes)
  let offset = 0

  for (let index = 1; index < totalFrames; index += 1) {
    const chunk = store.chunks.get(index)!
    bytes.set(chunk, offset)
    offset += chunk.byteLength
  }

  return bytes
}
