import { decodeLtBlocks } from '@/lib/fountain/ltDecode'
import { joinSourceBlocks } from '@/lib/fountain/sourceBlocks'
import {
  isMetadataFrame,
  type TransferFrame,
} from '@/lib/transfer/frameCodec'

export type FountainStore = {
  sessionId: number | null
  sourceBlockCount: number | null
  metadataPayload: Uint8Array | null
  symbols: Map<number, Uint8Array>
}

/**
 * Creates an empty collector for optically received LT fountain frames.
 */
export const createFountainStore = (): FountainStore => ({
  sessionId: null,
  sourceBlockCount: null,
  metadataPayload: null,
  symbols: new Map(),
})

/**
 * Stores a framed payload. Resets the store when `sessionId` changes.
 *
 * Metadata frames update `metadataPayload`. Data frames keep the first payload
 * seen for each ESI.
 */
export const addFountainFrame = (
  store: FountainStore,
  frame: TransferFrame,
): FountainStore => {
  if (store.sessionId !== null && store.sessionId !== frame.sessionId) {
    const nextStore = createFountainStore()
    return addFountainFrame(nextStore, frame)
  }

  if (isMetadataFrame(frame)) {
    if (
      store.sessionId === frame.sessionId &&
      store.metadataPayload !== null
    ) {
      return store
    }

    return {
      sessionId: frame.sessionId,
      sourceBlockCount: frame.sourceBlockCount,
      metadataPayload: frame.payload.slice(),
      symbols: store.sessionId === frame.sessionId ? store.symbols : new Map(),
    }
  }

  if (store.symbols.has(frame.esi)) {
    return store
  }

  const symbols = new Map(store.symbols)
  symbols.set(frame.esi, frame.payload.slice())

  return {
    sessionId: frame.sessionId,
    sourceBlockCount: frame.sourceBlockCount,
    metadataPayload: store.metadataPayload,
    symbols,
  }
}

/**
 * Attempts LT belief-propagation decode and returns reconstructed file bytes,
 * or `null` when metadata is missing or the collected symbols are insufficient.
 */
export const tryReconstructFile = (
  store: FountainStore,
  fileSize: number,
): Uint8Array | null => {
  if (store.sessionId === null || store.sourceBlockCount === null) {
    return null
  }

  const k = store.sourceBlockCount

  if (k === 0) {
    return fileSize === 0 ? new Uint8Array(0) : null
  }

  if (store.symbols.size < k) {
    return null
  }

  const packets = Array.from(store.symbols.entries()).map(([esi, payload]) => ({
    esi,
    payload,
  }))

  const blockSize = packets[0]?.payload.byteLength

  if (!blockSize) {
    return null
  }

  const blocks = decodeLtBlocks(packets, k, store.sessionId, blockSize)

  if (!blocks) {
    return null
  }

  try {
    return joinSourceBlocks(blocks, fileSize)
  } catch {
    return null
  }
}
