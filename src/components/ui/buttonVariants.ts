import { cva } from 'class-variance-authority'
import type { IconSize } from '@/lib/icons'

/**
 * Shared variant tables for `Button` and `IconButton`.
 *
 * They live outside both components so the two stay visually identical while
 * differing only in geometry: `Button` is a padded pill of text, `IconButton` is
 * a square. Splitting them into separate `cva` calls in separate files would
 * guarantee they drift apart on the first tweak.
 */

const BUTTON_BASE =
  'relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center border font-medium whitespace-nowrap rounded-sm transition-colors duration-fast ease-standard focus-ring disabled:pointer-events-none disabled:opacity-50'

/**
 * Only `primary` and `link` are allowed to spend the accent. Everything else
 * stays on the neutral ramp, which is what keeps the accent meaningful when it
 * does appear.
 */
const BUTTON_TONES = {
  primary:
    'border-transparent bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active',
  secondary:
    'border-border bg-surface text-foreground hover:bg-surface-hover active:bg-surface-active',
  outline:
    'border-border-strong bg-transparent text-foreground hover:bg-surface-hover active:bg-surface-active',
  ghost:
    'border-transparent bg-transparent text-foreground-muted hover:bg-surface-hover hover:text-foreground active:bg-surface-active',
  danger:
    'border-transparent bg-danger text-danger-foreground hover:bg-danger-hover active:bg-danger-active',
  link: 'border-transparent bg-transparent text-primary underline-offset-4 hover:underline',
} as const

export type ButtonTone = keyof typeof BUTTON_TONES

export const buttonVariants = cva(BUTTON_BASE, {
  variants: {
    variant: BUTTON_TONES,
    size: {
      sm: 'h-7 gap-1.5 px-2.5 text-caption',
      md: 'h-8 gap-2 px-3 text-small',
      lg: 'h-9 gap-2 px-4 text-body',
    },
    fullWidth: {
      true: 'w-full',
      false: '',
    },
  },
  compoundVariants: [
    /**
     * A link should sit in a paragraph without the box the size variants give
     * it. `cva` emits compound classes after variant classes, so `cn`'s merge
     * step resolves these in the reset's favour.
     */
    {
      variant: 'link',
      class: 'h-auto gap-1 px-0',
    },
  ],
  defaultVariants: {
    variant: 'secondary',
    size: 'md',
    fullWidth: false,
  },
})

export const iconButtonVariants = cva(BUTTON_BASE, {
  variants: {
    variant: BUTTON_TONES,
    size: {
      sm: 'size-7',
      md: 'size-8',
      lg: 'size-9',
    },
  },
  defaultVariants: {
    variant: 'ghost',
    size: 'md',
  },
})

export type ButtonSize = 'sm' | 'md' | 'lg'

/**
 * Icons stay one step below the control they sit in, so a 32px button holds a
 * 16px glyph rather than crowding its own padding.
 */
export const BUTTON_ICON_SIZE: Record<ButtonSize, IconSize> = {
  sm: 'sm',
  md: 'sm',
  lg: 'md',
}
