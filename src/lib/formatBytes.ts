const BYTE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const
const BYTES_PER_UNIT = 1024

/**
 * Formats a byte count into a short human-readable string (e.g. `1.2 MB`).
 *
 * Uses binary units (1024) so the value matches what operating systems report
 * for file sizes. Values under 1 KB stay in whole bytes.
 */
export const formatBytes = (bytes: number): string => {
  if (!Number.isFinite(bytes) || bytes < 0) {
    return '0 B'
  }

  if (bytes < BYTES_PER_UNIT) {
    return `${Math.round(bytes)} B`
  }

  const unitIndex = Math.min(
    Math.floor(Math.log(bytes) / Math.log(BYTES_PER_UNIT)),
    BYTE_UNITS.length - 1,
  )
  const value = bytes / BYTES_PER_UNIT ** unitIndex
  const decimals = value >= 10 || unitIndex === 0 ? 0 : 1

  return `${value.toFixed(decimals)} ${BYTE_UNITS[unitIndex]}`
}
