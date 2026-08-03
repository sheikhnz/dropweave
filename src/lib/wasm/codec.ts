/**
 * Shared entry for the DropWeave WASM codec module.
 *
 * Importing this module initializes the WebAssembly bindings (Vite loads the
 * `.wasm` asset via `vite-plugin-wasm`).
 */

export {
  crc32 as wasmCrc32,
  decodeLtBlocks as wasmDecodeLtBlocks,
  encodeLtSymbol as wasmEncodeLtSymbol,
  encodeQr as wasmEncodeQr,
  neighborsForEsi as wasmNeighborsForEsi,
} from '@/wasm/dropweave-codec/dropweave_codec.js'
