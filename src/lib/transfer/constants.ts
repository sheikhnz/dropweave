/** Fixed payload size for each QR data frame / LT source block. */
export const CHUNK_SIZE = 128

/** Display rate for cycling QR frames on the sender screen. */
export const DISPLAY_FPS = 10

/** How many LT symbols to pre-generate relative to the source block count k. */
export const FOUNTAIN_OVERHEAD = 2

/** Reserved ESI marking a metadata (non-LT) frame. */
export const META_ESI = 0xffffffff

/** Robust soliton distribution constant `c`. */
export const SOLITON_C = 0.1

/** Robust soliton allowable failure probability `δ`. */
export const SOLITON_DELTA = 0.05

/**
 * Hard cap on transferable file size for the optical path.
 *
 * Larger files produce frame counts that phones cannot reliably scan
 * before the user gives up; keep v1 within a practical budget.
 */
export const MAX_TRANSFER_BYTES = 512 * 1024
