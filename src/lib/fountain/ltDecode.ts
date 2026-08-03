import { neighborsForEsi } from '@/lib/fountain/ltEncode'
import { CHUNK_SIZE } from '@/lib/transfer/constants'

export type LtEncodedPacket = {
  esi: number
  payload: Uint8Array
}

type DecoderCheck = {
  neighbors: number[]
  payload: Uint8Array
}

/**
 * XORs `source` into `target` in place.
 */
const xorInto = (target: Uint8Array, source: Uint8Array): void => {
  for (let index = 0; index < target.byteLength; index += 1) {
    target[index]! ^= source[index]!
  }
}

/**
 * Runs belief-propagation LT decoding over a set of encoded packets.
 *
 * Returns the recovered source blocks, or `null` when the equations are not
 * yet solvable from the provided symbols.
 */
export const decodeLtBlocks = (
  packets: readonly LtEncodedPacket[],
  k: number,
  sessionId: number,
  blockSize: number = CHUNK_SIZE,
): Uint8Array[] | null => {
  if (!Number.isInteger(k) || k < 0) {
    throw new Error('k must be a non-negative integer.')
  }

  if (k === 0) {
    return []
  }

  if (packets.length < k) {
    return null
  }

  const checks: DecoderCheck[] = []
  const seenEsi = new Set<number>()

  for (const packet of packets) {
    if (seenEsi.has(packet.esi)) {
      continue
    }

    if (packet.payload.byteLength !== blockSize) {
      continue
    }

    seenEsi.add(packet.esi)
    checks.push({
      neighbors: neighborsForEsi(k, sessionId, packet.esi),
      payload: packet.payload.slice(),
    })
  }

  if (checks.length < k) {
    return null
  }

  const recovered: Array<Uint8Array | null> = Array.from(
    { length: k },
    () => null,
  )
  const blockToChecks: number[][] = Array.from({ length: k }, () => [])

  for (let checkIndex = 0; checkIndex < checks.length; checkIndex += 1) {
    for (const neighbor of checks[checkIndex]!.neighbors) {
      blockToChecks[neighbor]!.push(checkIndex)
    }
  }

  const ripple: number[] = []

  for (let checkIndex = 0; checkIndex < checks.length; checkIndex += 1) {
    if (checks[checkIndex]!.neighbors.length === 1) {
      ripple.push(checkIndex)
    }
  }

  let recoveredCount = 0

  while (ripple.length > 0 && recoveredCount < k) {
    const checkIndex = ripple.pop()!
    const check = checks[checkIndex]!

    if (check.neighbors.length !== 1) {
      continue
    }

    const blockIndex = check.neighbors[0]!

    if (recovered[blockIndex] !== null) {
      continue
    }

    const block = check.payload.slice()
    recovered[blockIndex] = block
    recoveredCount += 1

    for (const relatedCheckIndex of blockToChecks[blockIndex]!) {
      if (relatedCheckIndex === checkIndex) {
        continue
      }

      const related = checks[relatedCheckIndex]!
      const neighborPosition = related.neighbors.indexOf(blockIndex)

      if (neighborPosition === -1) {
        continue
      }

      xorInto(related.payload, block)
      related.neighbors.splice(neighborPosition, 1)

      if (related.neighbors.length === 1) {
        ripple.push(relatedCheckIndex)
      }
    }
  }

  if (recoveredCount !== k) {
    return null
  }

  return recovered as Uint8Array[]
}
