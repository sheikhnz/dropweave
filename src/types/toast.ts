/**
 * Toast vocabulary, shared by the provider, the hook, and the presentational
 * component.
 */

export const TOAST_TONES = [
  'neutral',
  'success',
  'warning',
  'danger',
  'info',
] as const

export type ToastTone = (typeof TOAST_TONES)[number]

export type ToastAction = {
  label: string
  onClick: () => void
}

export type ToastOptions = {
  title: string
  description?: string
  tone?: ToastTone
  /** Time on screen. Pass `Infinity` for a toast the user must dismiss. */
  durationMs?: number
  action?: ToastAction
}

/** A queued toast, with the identity and open state the provider tracks. */
export type ToastRecord = ToastOptions & {
  id: string
  isOpen: boolean
}

export const DEFAULT_TOAST_DURATION_MS = 5000

/**
 * How long a dismissed toast stays mounted so its exit animation can finish.
 * Comfortably longer than `--duration-normal`, which drives that animation.
 */
export const TOAST_REMOVE_DELAY_MS = 400

/**
 * Cap on simultaneously visible toasts. Past this the oldest is evicted; a
 * stack taller than this stops being glanceable and starts covering the UI.
 */
export const MAX_VISIBLE_TOASTS = 4
