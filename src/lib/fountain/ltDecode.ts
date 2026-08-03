import { wasmDecodeLtBlocks } from '@/lib/wasm/codec'
import { CHUNK_SIZE } from '@/lib/transfer/constants'

export type LtEncodedPacket = {
  esi: number
  payload: Uint8Array
}

/**
 * Packs packet payloads into a single contiguous buffer for the WASM boundary.
 */
const flattenPayloads = (
  packets: readonly LtEncodedPacket[],
  blockSize: number,
): { esis: Uint32Array; payloadsFlat: Uint8Array } => {
  const esis = new Uint32Array(packets.length)
  const payloadsFlat = new Uint8Array(packets.length * blockSize)

  for (let index = 0; index < packets.length; index += 1) {
    const packet = packets[index]!
    esis[index] = packet.esi >>> 0
    payloadsFlat.set(packet.payload, index * blockSize)
  }

  return { esis, payloadsFlat }
}

/**
 * Runs belief-propagation LT decoding over a set of encoded packets.
 *
 * Returns the recovered source blocks, or `null` when the equations are not
 * yet solvable from the provided symbols. Heavy lifting runs in Rust/WASM.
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

  const validPackets = packets.filter(
    (packet) => packet.payload.byteLength === blockSize,
  )

  if (validPackets.length < k) {
    return null
  }

  const { esis, payloadsFlat } = flattenPayloads(validPackets, blockSize)
  const recovered = wasmDecodeLtBlocks(
    esis,
    payloadsFlat,
    blockSize,
    k,
    sessionId >>> 0,
  ) as Uint8Array[] | undefined

  if (!recovered) {
    return null
  }

  return Array.from(recovered, (block) => block.slice())
}
