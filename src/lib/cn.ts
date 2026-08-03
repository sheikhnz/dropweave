import { clsx } from 'clsx'
import type { ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/**
 * Class name merger, taught about the custom scales in `tokens.css`.
 *
 * The configuration is not optional. Out of the box tailwind-merge decides
 * whether `text-*` is a font size or a text colour by testing the value against
 * a t-shirt scale (`xs`, `sm`, `2xl`, ...). Our type tokens are words, so
 * `text-body` fails that test, gets filed as a colour, and then silently
 * annihilates `text-foreground` when the two appear together. Registering the
 * scale below restores the distinction.
 *
 * `radius` and `shadow` need no help: `xs`/`sm`/`md`/`lg` already read as
 * t-shirt sizes.
 */

const TYPOGRAPHY_SCALE = [
  'display',
  'heading',
  'title',
  'subtitle',
  'body',
  'small',
  'caption',
  'mono',
] as const

const ANIMATION_SCALE = [
  'fade-in',
  'fade-out',
  'dialog-in',
  'dialog-out',
  'popover-in',
  'popover-out',
  'slide-in-right',
  'slide-out-right',
  'slide-in-left',
  'slide-out-left',
  'slide-in-top',
  'slide-out-top',
  'slide-in-bottom',
  'slide-out-bottom',
  'toast-in',
  'toast-out',
  'indeterminate',
  'shimmer',
] as const

const DURATION_SCALE = ['fast', 'normal', 'slow'] as const

const Z_INDEX_SCALE = [
  'base',
  'sticky',
  'dropdown',
  'overlay',
  'dialog',
  'toast',
  'tooltip',
] as const

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [...TYPOGRAPHY_SCALE],
      animate: [...ANIMATION_SCALE],
    },
    classGroups: {
      duration: [{ duration: [...DURATION_SCALE] }],
      z: [{ z: [...Z_INDEX_SCALE] }],
    },
  },
})

/**
 * Joins conditional class names and resolves Tailwind conflicts, so a caller's
 * `className` always wins over a component's defaults.
 */
export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs))
