/** Default payload size for each QR data frame / LT source block. */
export const CHUNK_SIZE = 128

/** Smallest selectable LT block size on the sender. */
export const CHUNK_SIZE_MIN = 64

/** Largest selectable LT block size on the sender. */
export const CHUNK_SIZE_MAX = 256

/** Chunk-size slider step (bytes). */
export const CHUNK_SIZE_STEP = 32

/**
 * Default display rate for cycling QR frames on the sender screen.
 */
export const DISPLAY_FPS = 8

/** Slowest selectable QR stream rate. */
export const DISPLAY_FPS_MIN = 4

/** Fastest selectable QR stream rate. */
export const DISPLAY_FPS_MAX = 20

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
 */
export const MAX_TRANSFER_BYTES = 2 * 1024 * 1024
