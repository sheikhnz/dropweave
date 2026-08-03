import type { TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { FIELD_BASE, FIELD_INVALID } from '@/components/ui/fieldStyles'

/**
 * Vertical padding is set here rather than reused from `FIELD_SIZES`, which
 * encodes a fixed control height. A textarea grows instead.
 */
const TEXTAREA_SIZES = {
  sm: 'px-2 py-1.5 text-caption',
  md: 'px-2.5 py-2 text-small',
  lg: 'px-3 py-2.5 text-body',
} as const

type TextareaSize = keyof typeof TEXTAREA_SIZES

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  size?: TextareaSize
  isInvalid?: boolean
}

/**
 * Multi-line text field.
 *
 * Resizing is constrained to the vertical axis. Free horizontal resizing lets a
 * user drag the control out past its container and break the layout around it.
 */
export const Textarea = ({
  className,
  size = 'md',
  isInvalid = false,
  rows = 4,
  ...props
}: TextareaProps) => {
  return (
    <textarea
      rows={rows}
      aria-invalid={isInvalid || undefined}
      className={cn(
        FIELD_BASE,
        TEXTAREA_SIZES[size],
        'min-h-16 resize-y',
        isInvalid && FIELD_INVALID,
        className,
      )}
      {...props}
    />
  )
}
