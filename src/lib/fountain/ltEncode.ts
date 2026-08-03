import { createMulberry32, mixSeed } from '@/lib/fountain/prng'
import {
  buildRobustSolitonCdf,
  sampleDegree,
  sampleNeighbors,
} from '@/lib/fountain/soliton'
import { CHUNK_SIZE } from '@/lib/transfer/constants'

export type LtEncodedSymbol = {
  esi: number
  neighbors: number[]
  payload: Uint8Array
}

/**
 * XORs selected source blocks into a new payload buffer.
 */
const xorBlocks = (
  blocks: readonly Uint8Array[],
  neighbors: readonly number[],
  blockSize: number,
): Uint8Array => {
  const payload = new Uint8Array(blockSize)

  for (const neighbor of neighbors) {
    const block = blocks[neighbor]

    if (!block || block.byteLength !== blockSize) {
      throw new Error('Invalid source block for LT encode.')
    }

    for (let index = 0; index < blockSize; index += 1) {
      payload[index]! ^= block[index]!
    }
  }

  return payload
}

/**
 * Encodes one LT symbol for `esi` from the given source blocks.
 *
 * Neighbor selection is deterministic from `(sessionId, esi)` so decoders can
 * recover the same edges without shipping an explicit adjacency list.
 */
export const encodeLtSymbol = (
  blocks: readonly Uint8Array[],
  sessionId: number,
  esi: number,
  blockSize: number = CHUNK_SIZE,
): LtEncodedSymbol => {
  const k = blocks.length

  if (k < 1) {
    throw new Error('Cannot encode LT symbols when k is zero.')
  }

  if (!Number.isInteger(esi) || esi < 0) {
    throw new Error('esi must be a non-negative integer.')
  }

  const next = createMulberry32(mixSeed(sessionId, esi))
  const cdf = buildRobustSolitonCdf(k)
  const degree = sampleDegree(cdf, next)
  const neighbors = sampleNeighbors(k, degree, next)
  const payload = xorBlocks(blocks, neighbors, blockSize)

  return {
    esi,
    neighbors,
    payload,
  }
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

  const next = createMulberry32(mixSeed(sessionId, esi))
  const cdf = buildRobustSolitonCdf(k)
  const degree = sampleDegree(cdf, next)
  return sampleNeighbors(k, degree, next)
}
