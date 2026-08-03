import { wasmCrc32 } from '@/lib/wasm/codec'

/**
 * Computes the IEEE CRC-32 checksum of `bytes`.
 *
 * Returns an unsigned 32-bit integer. Implemented in Rust/WASM.
 */
export const crc32 = (bytes: Uint8Array): number => wasmCrc32(bytes)
