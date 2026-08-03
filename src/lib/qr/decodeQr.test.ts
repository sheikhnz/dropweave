import { describe, expect, it } from 'vitest'
import { encodeQrBytes } from '@/lib/qr/encodeQr'
import { wasmDecodeQr } from '@/lib/wasm/codec'
import { CHUNK_SIZE } from '@/lib/transfer/constants'
import { packFrame } from '@/lib/transfer/frameCodec'

const MODULE_PIXELS = 4
const SESSION_ID = 0xdecafbad

/**
 * Renders a QR matrix into an RGBA buffer for WASM decode round-trips.
 */
const matrixToRgba = (
  modules: boolean[][],
  size: number,
): { rgba: Uint8Array; pixelSize: number } => {
  const pixelSize = size * MODULE_PIXELS
  const rgba = new Uint8Array(pixelSize * pixelSize * 4)
  rgba.fill(255)

  for (let row = 0; row < size; row += 1) {
    const rowModules = modules[row]
    if (!rowModules) {
      continue
    }

    for (let col = 0; col < size; col += 1) {
      if (!rowModules[col]) {
        continue
      }

      for (let dy = 0; dy < MODULE_PIXELS; dy += 1) {
        for (let dx = 0; dx < MODULE_PIXELS; dx += 1) {
          const x = col * MODULE_PIXELS + dx
          const y = row * MODULE_PIXELS + dy
          const offset = (y * pixelSize + x) * 4
          rgba[offset] = 0
          rgba[offset + 1] = 0
          rgba[offset + 2] = 0
          rgba[offset + 3] = 255
        }
      }
    }
  }

  return { rgba, pixelSize }
}

describe('WASM QR decode', () => {
  it('round-trips a binary framed payload through encode and decode', () => {
    const payload = new Uint8Array(CHUNK_SIZE)

    for (let index = 0; index < payload.length; index += 1) {
      payload[index] = (index * 37 + 11) & 0xff
    }

    const framed = packFrame({
      sessionId: SESSION_ID,
      sourceBlockCount: 3,
      esi: 7,
      payload,
    })
    const matrix = encodeQrBytes(framed)
    const { rgba, pixelSize } = matrixToRgba(matrix.modules, matrix.size)
    const decoded = wasmDecodeQr(rgba, pixelSize, pixelSize) as
      | Uint8Array
      | undefined

    expect(decoded).toBeInstanceOf(Uint8Array)
    expect(decoded).toEqual(framed)
  })
})
