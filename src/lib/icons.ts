import type { LucideIcon } from 'lucide-react'

/**
 * The four permitted icon sizes. Lucide draws on a 24px grid with a 2px stroke,
 * so rendering at an arbitrary size makes the stroke weight drift away from the
 * surrounding text. Sticking to these four keeps optical weight consistent.
 *
 * The pixel values mirror `--icon-*` in `tokens.css`; icons take a numeric
 * `size` prop rather than a class, which is why they need a TypeScript twin.
 */

export const ICON_SIZES = {
  sm: 16,
  md: 18,
  lg: 20,
  xl: 24,
} as const

export type IconSize = keyof typeof ICON_SIZES

export const DEFAULT_ICON_SIZE: IconSize = 'sm'

export type { LucideIcon }
