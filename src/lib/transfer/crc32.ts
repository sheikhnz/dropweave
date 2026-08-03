const IEEE_POLYNOMIAL = 0xedb88320
const TABLE_SIZE = 256
const UINT32_MASK = 0xffffffff

/**
 * Builds the standard IEEE CRC-32 lookup table (polynomial 0xEDB88320).
 */
const createCrc32Table = (): Uint32Array => {
  const table = new Uint32Array(TABLE_SIZE)

  for (let index = 0; index < TABLE_SIZE; index += 1) {
    let value = index

    for (let bit = 0; bit < 8; bit += 1) {
      value = value & 1 ? IEEE_POLYNOMIAL ^ (value >>> 1) : value >>> 1
    }

    table[index] = value >>> 0
  }

  return table
}

const CRC32_TABLE = createCrc32Table()

/**
 * Computes the IEEE CRC-32 checksum of `bytes`.
 *
 * Returns an unsigned 32-bit integer.
 */
export const crc32 = (bytes: Uint8Array): number => {
  let crc = UINT32_MASK

  for (let index = 0; index < bytes.byteLength; index += 1) {
    const tableIndex = (crc ^ bytes[index]!) & 0xff
    crc = (CRC32_TABLE[tableIndex]! ^ (crc >>> 8)) >>> 0
  }

  return (crc ^ UINT32_MASK) >>> 0
}
