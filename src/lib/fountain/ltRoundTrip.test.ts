import { describe, expect, it } from 'vitest'
import { decodeLtBlocks } from '@/lib/fountain/ltDecode'
import {
  encodeLtSymbol,
  encodeLtSymbolFromFlat,
  flattenSourceBlocks,
} from '@/lib/fountain/ltEncode'
import { createMulberry32 } from '@/lib/fountain/prng'
import { buildRobustSolitonCdf, sampleDegree } from '@/lib/fountain/soliton'
import {
  joinSourceBlocks,
  splitSourceBlocks,
} from '@/lib/fountain/sourceBlocks'
import { CHUNK_SIZE, FOUNTAIN_OVERHEAD } from '@/lib/transfer/constants'

const SESSION_ID = 0xdecafbad

/**
 * Builds a deterministic byte pattern of the requested length.
 */
const patternBytes = (length: number): Uint8Array => {
  const bytes = new Uint8Array(length)

  for (let index = 0; index < length; index += 1) {
    bytes[index] = (index * 37 + 11) & 0xff
  }

  return bytes
}

/**
 * Encodes a full LT fountain pool for the given source bytes.
 */
const encodePool = (bytes: Uint8Array, sessionId: number) => {
  const blocks = splitSourceBlocks(bytes)
  const k = blocks.length
  const symbolCount = k === 0 ? 0 : Math.ceil(k * FOUNTAIN_OVERHEAD)
  const packets = []

  for (let esi = 0; esi < symbolCount; esi += 1) {
    packets.push(encodeLtSymbol(blocks, sessionId, esi))
  }

  return { blocks, k, packets }
}

describe('robust soliton', () => {
  it('samples degrees in [1, k] deterministically for a seed stream', () => {
    const k = 16
    const cdf = buildRobustSolitonCdf(k)
    const first = createMulberry32(0x12345678)
    const second = createMulberry32(0x12345678)
    const degrees = Array.from({ length: 64 }, () => sampleDegree(cdf, first))
    const replayed = Array.from({ length: 64 }, () => sampleDegree(cdf, second))

    expect(degrees.every((degree) => degree >= 1 && degree <= k)).toBe(true)
    expect(degrees).toEqual(replayed)
  })
})

describe('source blocks', () => {
  it('round-trips padded blocks back to the original file size', () => {
    const bytes = patternBytes(CHUNK_SIZE + 40)
    const blocks = splitSourceBlocks(bytes)

    expect(blocks).toHaveLength(2)
    expect(blocks[0]!.byteLength).toBe(CHUNK_SIZE)
    expect(joinSourceBlocks(blocks, bytes.byteLength)).toEqual(bytes)
  })

  it('returns no blocks for an empty file', () => {
    expect(splitSourceBlocks(new Uint8Array(0))).toEqual([])
    expect(joinSourceBlocks([], 0)).toEqual(new Uint8Array(0))
  })
})

describe('LT encode flatten path', () => {
  it('matches per-block encode when source blocks are flattened once', () => {
    const bytes = patternBytes(CHUNK_SIZE * 3 + 11)
    const blocks = splitSourceBlocks(bytes)
    const flat = flattenSourceBlocks(blocks, CHUNK_SIZE)

    for (let esi = 0; esi < 8; esi += 1) {
      const fromBlocks = encodeLtSymbol(blocks, SESSION_ID, esi)
      const fromFlat = encodeLtSymbolFromFlat(
        flat,
        CHUNK_SIZE,
        blocks.length,
        SESSION_ID,
        esi,
      )

      expect(fromFlat.esi).toBe(fromBlocks.esi)
      expect(fromFlat.neighbors).toEqual(fromBlocks.neighbors)
      expect(fromFlat.payload).toEqual(fromBlocks.payload)
    }
  })
})

describe('LT encode/decode', () => {
  it('reconstructs a single-block file from any one encoded packet', () => {
    const bytes = patternBytes(Math.min(200, CHUNK_SIZE))
    const { k, packets } = encodePool(bytes, SESSION_ID)

    expect(k).toBe(1)

    for (const packet of packets) {
      const recovered = decodeLtBlocks([packet], k, SESSION_ID)
      expect(recovered).not.toBeNull()
      expect(joinSourceBlocks(recovered!, bytes.byteLength)).toEqual(bytes)
    }
  })

  it('reconstructs a multi-block file from a random sufficient subset', () => {
    const bytes = patternBytes(CHUNK_SIZE * 5 + 17)
    const { k, packets } = encodePool(bytes, SESSION_ID)
    expect(k).toBe(6)

    const order = createMulberry32(0xabcdef01)
    const shuffled = [...packets].sort(() => order() - 0.5)

    let recovered: Uint8Array[] | null = null

    for (let count = k; count <= packets.length; count += 1) {
      recovered = decodeLtBlocks(shuffled.slice(0, count), k, SESSION_ID)

      if (recovered) {
        break
      }
    }

    expect(recovered).not.toBeNull()
    expect(joinSourceBlocks(recovered!, bytes.byteLength)).toEqual(bytes)
  })

  it('tolerates erasures as long as enough other packets remain', () => {
    const bytes = patternBytes(CHUNK_SIZE * 8)
    const { k, packets } = encodePool(bytes, SESSION_ID)
    const kept = packets.filter((_, index) => index % 5 !== 0)

    expect(kept.length).toBeGreaterThanOrEqual(k)

    const recovered = decodeLtBlocks(kept, k, SESSION_ID)
    expect(recovered).not.toBeNull()
    expect(joinSourceBlocks(recovered!, bytes.byteLength)).toEqual(bytes)
  })

  it('returns null when fewer than k packets are available', () => {
    const bytes = patternBytes(CHUNK_SIZE * 4)
    const { k, packets } = encodePool(bytes, SESSION_ID)
    const recovered = decodeLtBlocks(packets.slice(0, k - 1), k, SESSION_ID)
    expect(recovered).toBeNull()
  })
})
