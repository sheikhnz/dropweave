import { crc32 } from '@/lib/transfer/crc32'

const SESSION_ID_BYTES = 4
const TOTAL_FRAMES_BYTES = 4
const FRAME_INDEX_BYTES = 4
const PAYLOAD_LENGTH_BYTES = 4
export const FRAME_HEADER_BYTES =
  SESSION_ID_BYTES +
  TOTAL_FRAMES_BYTES +
  FRAME_INDEX_BYTES +
  PAYLOAD_LENGTH_BYTES
export const CRC32_BYTES = 4

const SESSION_ID_OFFSET = 0
const TOTAL_FRAMES_OFFSET = SESSION_ID_OFFSET + SESSION_ID_BYTES
const FRAME_INDEX_OFFSET = TOTAL_FRAMES_OFFSET + TOTAL_FRAMES_BYTES
const PAYLOAD_LENGTH_OFFSET = FRAME_INDEX_OFFSET + FRAME_INDEX_BYTES
const PAYLOAD_OFFSET = PAYLOAD_LENGTH_OFFSET + PAYLOAD_LENGTH_BYTES

const MAX_UINT32 = 0xffffffff
const INVALID_FRAME_MESSAGE = 'Invalid framed QR payload.'

export type TransferFrame = {
  sessionId: number
  frameIndex: number
  totalFrames: number
  payload: Uint8Array
}

/**
 * Returns true when `value` is a safe unsigned 32-bit integer.
 */
const isUint32 = (value: number): boolean =>
  Number.isInteger(value) && value >= 0 && value <= MAX_UINT32

/**
 * Packs a chunk into a binary QR frame with a fixed big-endian header and CRC32.
 *
 * Layout: `uint32 BE sessionId` + `uint32 BE totalFrames` + `uint32 BE frameIndex`
 * + `uint32 BE payloadLength` + payload + `uint32 BE crc32` (over header + payload).
 */
export const packFrame = ({
  sessionId,
  frameIndex,
  totalFrames,
  payload,
}: TransferFrame): Uint8Array => {
  if (
    !isUint32(sessionId) ||
    !isUint32(frameIndex) ||
    !isUint32(totalFrames) ||
    totalFrames < 1 ||
    frameIndex >= totalFrames ||
    !isUint32(payload.byteLength)
  ) {
    throw new Error(INVALID_FRAME_MESSAGE)
  }

  const buffer = new ArrayBuffer(
    FRAME_HEADER_BYTES + payload.byteLength + CRC32_BYTES,
  )
  const view = new DataView(buffer)
  const bytes = new Uint8Array(buffer)

  view.setUint32(SESSION_ID_OFFSET, sessionId, false)
  view.setUint32(TOTAL_FRAMES_OFFSET, totalFrames, false)
  view.setUint32(FRAME_INDEX_OFFSET, frameIndex, false)
  view.setUint32(PAYLOAD_LENGTH_OFFSET, payload.byteLength, false)
  bytes.set(payload, PAYLOAD_OFFSET)

  const checksum = crc32(bytes.subarray(0, PAYLOAD_OFFSET + payload.byteLength))
  view.setUint32(PAYLOAD_OFFSET + payload.byteLength, checksum, false)

  return bytes
}

/**
 * Unpacks a binary QR frame produced by `packFrame`.
 *
 * Returns `null` when the buffer is too short, the header values are invalid,
 * the payload length does not match, or the CRC32 check fails.
 */
export const unpackFrame = (bytes: Uint8Array): TransferFrame | null => {
  if (bytes.byteLength < FRAME_HEADER_BYTES + CRC32_BYTES) {
    return null
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const sessionId = view.getUint32(SESSION_ID_OFFSET, false)
  const totalFrames = view.getUint32(TOTAL_FRAMES_OFFSET, false)
  const frameIndex = view.getUint32(FRAME_INDEX_OFFSET, false)
  const payloadLength = view.getUint32(PAYLOAD_LENGTH_OFFSET, false)

  if (
    !isUint32(sessionId) ||
    !isUint32(totalFrames) ||
    !isUint32(frameIndex) ||
    !isUint32(payloadLength) ||
    totalFrames < 1 ||
    frameIndex >= totalFrames
  ) {
    return null
  }

  const expectedLength = FRAME_HEADER_BYTES + payloadLength + CRC32_BYTES

  if (bytes.byteLength !== expectedLength) {
    return null
  }

  const crcOffset = PAYLOAD_OFFSET + payloadLength
  const expectedCrc = view.getUint32(crcOffset, false)
  const actualCrc = crc32(bytes.subarray(0, crcOffset))

  if (actualCrc !== expectedCrc) {
    return null
  }

  return {
    sessionId,
    frameIndex,
    totalFrames,
    payload: bytes.subarray(PAYLOAD_OFFSET, crcOffset),
  }
}
