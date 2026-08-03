/**
 * Mixes a session id and ESI into a 32-bit seed for deterministic neighbor
 * selection on both encode and decode paths.
 */
export const mixSeed = (sessionId: number, esi: number): number => {
  let seed = (sessionId >>> 0) ^ Math.imul(esi >>> 0, 0x9e3779b9)
  seed = Math.imul(seed ^ (seed >>> 16), 0x85ebca6b)
  seed = Math.imul(seed ^ (seed >>> 13), 0xc2b2ae35)
  return (seed ^ (seed >>> 16)) >>> 0
}

export type PrngNext = () => number

/**
 * Creates a mulberry32 PRNG that yields floats in `[0, 1)`.
 */
export const createMulberry32 = (seed: number): PrngNext => {
  let state = seed >>> 0

  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let next = state
    next = Math.imul(next ^ (next >>> 15), next | 1)
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61)
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296
  }
}
