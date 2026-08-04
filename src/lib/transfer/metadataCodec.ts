export const SHA256_BYTE_LENGTH = 32

const FILE_SIZE_BYTES = 4
const NAME_LENGTH_BYTES = 2
const METADATA_FIXED_BYTES =
  FILE_SIZE_BYTES + SHA256_BYTE_LENGTH + NAME_LENGTH_BYTES

const INVALID_METADATA_MESSAGE = 'Invalid transfer metadata payload.'
const MAX_UINT16 = 0xffff

export type TransferMetadata = {
  fileSize: number
  sha256: Uint8Array
  fileName: string
}

/**
 * Packs file metadata into the binary layout used by frame 0.
 *
 * Layout: `uint32 BE fileSize` + `32-byte sha256` + `uint16 BE nameLen` + UTF-8 name.
 */
export const packMetadata = ({
  fileSize,
  sha256,
  fileName,
}: TransferMetadata): Uint8Array => {
  if (
    !Number.isInteger(fileSize) ||
    fileSize < 0 ||
    sha256.byteLength !== SHA256_BYTE_LENGTH
  ) {
    throw new Error(INVALID_METADATA_MESSAGE)
  }

  const nameBytes = new TextEncoder().encode(fileName)

  if (nameBytes.byteLength > MAX_UINT16) {
    throw new Error(INVALID_METADATA_MESSAGE)
  }

  const bytes = new Uint8Array(METADATA_FIXED_BYTES + nameBytes.byteLength)
  const view = new DataView(bytes.buffer)
  view.setUint32(0, fileSize, false)
  bytes.set(sha256, FILE_SIZE_BYTES)
  view.setUint16(
    FILE_SIZE_BYTES + SHA256_BYTE_LENGTH,
    nameBytes.byteLength,
    false,
  )
  bytes.set(nameBytes, METADATA_FIXED_BYTES)
  return bytes
}

/**
 * Unpacks a metadata payload produced by `packMetadata`.
 *
 * Accepts trailing padding so metadata frames can be sized like LT payloads
 * (same QR version → no optical zoom between frames). Returns `null` when the
 * buffer is too short or the header values are invalid.
 */
export const unpackMetadata = (bytes: Uint8Array): TransferMetadata | null => {
  if (bytes.byteLength < METADATA_FIXED_BYTES) {
    return null
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const fileSize = view.getUint32(0, false)
  const nameLen = view.getUint16(FILE_SIZE_BYTES + SHA256_BYTE_LENGTH, false)

  if (
    !Number.isInteger(fileSize) ||
    fileSize < 0 ||
    bytes.byteLength < METADATA_FIXED_BYTES + nameLen
  ) {
    return null
  }

  const sha256 = bytes.slice(
    FILE_SIZE_BYTES,
    FILE_SIZE_BYTES + SHA256_BYTE_LENGTH,
  )
  const nameBytes = bytes.subarray(
    METADATA_FIXED_BYTES,
    METADATA_FIXED_BYTES + nameLen,
  )
  const fileName = new TextDecoder().decode(nameBytes)

  return {
    fileSize,
    sha256,
    fileName,
  }
}
