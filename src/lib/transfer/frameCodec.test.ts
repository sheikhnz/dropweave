import { describe, expect, it } from 'vitest'
import { META_ESI } from '@/lib/transfer/constants'
import {
  isMetadataFrame,
  packFrame,
  unpackFrame,
} from '@/lib/transfer/frameCodec'

describe('frameCodec', () => {
  it('round-trips a metadata frame with META_ESI', () => {
    const payload = new Uint8Array([1, 2, 3, 4, 5])
    const packed = packFrame({
      sessionId: 42,
      sourceBlockCount: 7,
      esi: META_ESI,
      payload,
    })
    const unpacked = unpackFrame(packed)

    expect(unpacked).not.toBeNull()
    expect(unpacked?.sessionId).toBe(42)
    expect(unpacked?.sourceBlockCount).toBe(7)
    expect(unpacked?.esi).toBe(META_ESI)
    expect(unpacked?.payload).toEqual(payload)
    expect(isMetadataFrame(unpacked!)).toBe(true)
  })

  it('round-trips an LT data frame ESI', () => {
    const payload = new Uint8Array(512).fill(9)
    const packed = packFrame({
      sessionId: 99,
      sourceBlockCount: 3,
      esi: 11,
      payload,
    })
    const unpacked = unpackFrame(packed)

    expect(unpacked).not.toBeNull()
    expect(unpacked?.esi).toBe(11)
    expect(isMetadataFrame(unpacked!)).toBe(false)
    expect(unpacked?.payload).toEqual(payload)
  })

  it('rejects frames with a bad CRC', () => {
    const packed = packFrame({
      sessionId: 1,
      sourceBlockCount: 1,
      esi: 0,
      payload: new Uint8Array([7]),
    })
    packed[packed.byteLength - 1] ^= 0xff
    expect(unpackFrame(packed)).toBeNull()
  })
})
