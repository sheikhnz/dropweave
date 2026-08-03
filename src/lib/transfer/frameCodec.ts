const FRAME_INDEX_BYTES = 4
const TOTAL_FRAMES_BYTES = 4
export const FRAME_HEADER_BYTES = FRAME_INDEX_BYTES + TOTAL_FRAMES_BYTES

const INVALID_FRAME_MESSAGE = 'Invalid framed QR payload.'

export type TransferFrame = {
  frameIndex: number
  totalFrames: number
  payload: Uint8Array
}

/**
 * Packs a chunk into a binary QR frame with a fixed big-endian header.
 *
 * Layout: `uint32 BE frameIndex` + `uint32 BE totalFrames` + payload bytes.
 */
export const packFrame = ({
  frameIndex,
  totalFrames,
  payload,
}: TransferFrame): Uint8Array => {
  if (
    !Number.isInteger(frameIndex) ||
    frameIndex < 0 ||
    !Number.isInteger(totalFrames) ||
    totalFrames < 1 ||
    frameIndex >= totalFrames
  ) {
    throw new Error(INVALID_FRAME_MESSAGE)
  }

  const bytes = new Uint8Array(FRAME_HEADER_BYTES + payload.byteLength)
  const view = new DataView(bytes.buffer)
  view.setUint32(0, frameIndex, false)
  view.setUint32(FRAME_INDEX_BYTES, totalFrames, false)
  bytes.set(payload, FRAME_HEADER_BYTES)
  return bytes
}

/**
 * Unpacks a binary QR frame produced by `packFrame`.
 *
 * Returns `null` when the buffer is too short or the header values are invalid.
 */
export const unpackFrame = (bytes: Uint8Array): TransferFrame | null => {
  if (bytes.byteLength < FRAME_HEADER_BYTES) {
    return null
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const frameIndex = view.getUint32(0, false)
  const totalFrames = view.getUint32(FRAME_INDEX_BYTES, false)

  if (
    !Number.isInteger(frameIndex) ||
    frameIndex < 0 ||
    !Number.isInteger(totalFrames) ||
    totalFrames < 1 ||
    frameIndex >= totalFrames
  ) {
    return null
  }

  return {
    frameIndex,
    totalFrames,
    payload: bytes.subarray(FRAME_HEADER_BYTES),
  }
}
