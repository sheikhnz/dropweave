import { wasmEncodeLtSymbol, wasmNeighborsForEsi } from '@/lib/wasm/codec'
import { CHUNK_SIZE } from '@/lib/transfer/constants'

export type LtEncodedSymbol = {
  esi: number
  neighbors: number[]
  payload: Uint8Array
}

/**
 * Packs source blocks into a single contiguous buffer for the WASM boundary.
 */
export const flattenSourceBlocks = (
  blocks: readonly Uint8Array[],
  blockSize: number,
): Uint8Array => {
  const flat = new Uint8Array(blocks.length * blockSize)

  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index]

    if (!block || block.byteLength !== blockSize) {
      throw new Error('Invalid source block for LT encode.')
    }

    flat.set(block, index * blockSize)
  }

  return flat
}

/**
 * Encodes one LT symbol for `esi` from a pre-flattened source-block buffer.
 *
 * Prefer this over {@link encodeLtSymbol} when encoding many ESIs for the same
 * file so the contiguous WASM buffer is built only once.
 */
export const encodeLtSymbolFromFlat = (
  blocksFlat: Uint8Array,
  blockSize: number,
  k: number,
  sessionId: number,
  esi: number,
): LtEncodedSymbol => {
  if (k < 1) {
    throw new Error('Cannot encode LT symbols when k is zero.')
  }

  if (!Number.isInteger(esi) || esi < 0) {
    throw new Error('esi must be a non-negative integer.')
  }

  if (blocksFlat.byteLength !== k * blockSize) {
    throw new Error('blocksFlat length must equal k * blockSize.')
  }

  const symbol = wasmEncodeLtSymbol(
    blocksFlat,
    blockSize,
    k,
    sessionId >>> 0,
    esi >>> 0,
  )

  try {
    return {
      esi: symbol.esi,
      neighbors: Array.from(symbol.neighbors),
      payload: symbol.payload.slice(),
    }
  } finally {
    symbol.free()
  }
}

/**
 * Encodes one LT symbol for `esi` from the given source blocks.
 *
 * Neighbor selection is deterministic from `(sessionId, esi)` so decoders can
 * recover the same edges without shipping an explicit adjacency list.
 * Heavy lifting runs in the Rust/WASM codec.
 */
export const encodeLtSymbol = (
  blocks: readonly Uint8Array[],
  sessionId: number,
  esi: number,
  blockSize: number = CHUNK_SIZE,
): LtEncodedSymbol => {
  const k = blocks.length

  return encodeLtSymbolFromFlat(
    flattenSourceBlocks(blocks, blockSize),
    blockSize,
    k,
    sessionId,
    esi,
  )
}

/**
 * Derives the neighbor list for an LT symbol without encoding a payload.
 */
export const neighborsForEsi = (
  k: number,
  sessionId: number,
  esi: number,
): number[] => {
  if (!Number.isInteger(k) || k < 1) {
    throw new Error('k must be a positive integer.')
  }

  return Array.from(wasmNeighborsForEsi(k, sessionId >>> 0, esi >>> 0))
}
