import type { PrngNext } from '@/lib/fountain/prng'
import {
  SOLITON_C,
  SOLITON_DELTA,
} from '@/lib/transfer/constants'

const cdfCache = new Map<number, Float64Array>()

/**
 * Builds the cumulative distribution for the robust soliton degree law over
 * degrees `1..k`.
 */
export const buildRobustSolitonCdf = (
  k: number,
  c: number = SOLITON_C,
  delta: number = SOLITON_DELTA,
): Float64Array => {
  if (!Number.isInteger(k) || k < 1) {
    throw new Error('k must be a positive integer.')
  }

  const cached = cdfCache.get(k)

  if (
    cached &&
    c === SOLITON_C &&
    delta === SOLITON_DELTA
  ) {
    return cached
  }

  const ideal = new Float64Array(k + 1)
  ideal[1] = 1 / k

  for (let degree = 2; degree <= k; degree += 1) {
    ideal[degree] = 1 / (degree * (degree - 1))
  }

  const r = Math.max(1, (c * Math.log(k / delta) * Math.sqrt(k)) | 0)
  const tau = new Float64Array(k + 1)
  const rOverK = r / k

  for (let degree = 1; degree <= k; degree += 1) {
    if (degree < r) {
      tau[degree] = rOverK / degree
    } else if (degree === r) {
      tau[degree] = rOverK * Math.log(k / delta)
    } else {
      tau[degree] = 0
    }
  }

  let total = 0

  for (let degree = 1; degree <= k; degree += 1) {
    total += ideal[degree]! + tau[degree]!
  }

  const cdf = new Float64Array(k)
  let cumulative = 0

  for (let degree = 1; degree <= k; degree += 1) {
    cumulative += (ideal[degree]! + tau[degree]!) / total
    cdf[degree - 1] = cumulative
  }

  cdf[k - 1] = 1

  if (c === SOLITON_C && delta === SOLITON_DELTA) {
    cdfCache.set(k, cdf)
  }

  return cdf
}

/**
 * Samples a degree in `[1, k]` from a precomputed robust soliton CDF.
 */
export const sampleDegree = (cdf: Float64Array, next: PrngNext): number => {
  const sample = next()

  for (let index = 0; index < cdf.length; index += 1) {
    if (sample <= cdf[index]!) {
      return index + 1
    }
  }

  return cdf.length
}

/**
 * Samples `degree` distinct neighbor indices uniformly from `[0, k)`.
 */
export const sampleNeighbors = (
  k: number,
  degree: number,
  next: PrngNext,
): number[] => {
  if (degree > k) {
    throw new Error('degree cannot exceed k.')
  }

  if (degree === k) {
    const neighbors = new Array<number>(k)

    for (let index = 0; index < k; index += 1) {
      neighbors[index] = index
    }

    return neighbors
  }

  const neighbors: number[] = []
  const chosen = new Set<number>()

  while (neighbors.length < degree) {
    const candidate = Math.floor(next() * k)

    if (candidate >= k || chosen.has(candidate)) {
      continue
    }

    chosen.add(candidate)
    neighbors.push(candidate)
  }

  neighbors.sort((left, right) => left - right)
  return neighbors
}
