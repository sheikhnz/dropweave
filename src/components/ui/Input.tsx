import type { InputHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { ICON_SIZES } from '@/lib/icons'
import type { LucideIcon } from '@/lib/icons'
import {
  FIELD_ADORNMENT_INSET,
  FIELD_BASE,
  FIELD_INVALID,
  FIELD_LEADING_PADDING,
  FIELD_SIZES,
  FIELD_TRAILING_PADDING,
} from '@/components/ui/fieldStyles'
import type { FieldSize } from '@/components/ui/fieldStyles'

const ADORNMENT_BASE =
  'pointer-events-none absolute inset-y-0 flex items-center text-foreground-subtle'

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & {
  /** Renamed away from the native `size` attribute, which counts characters. */
  size?: FieldSize
  isInvalid?: boolean
  leadingIcon?: LucideIcon
  trailingIcon?: LucideIcon
}

/**
 * Single-line text field.
 *
 * Icons are decorative and `pointer-events-none`, so clicking one still focuses
 * the field underneath rather than doing nothing. The wrapper only appears when
 * an icon is actually present, keeping the plain case a bare `<input>`.
 */
export const Input = ({
  className,
  size = 'md',
  isInvalid = false,
  leadingIcon: LeadingIcon,
  trailingIcon: TrailingIcon,
  ...props
}: InputProps) => {
  const iconSize = ICON_SIZES.sm

  const inputElement = (
    <input
      aria-invalid={isInvalid || undefined}
      className={cn(
        FIELD_BASE,
        FIELD_SIZES[size],
        isInvalid && FIELD_INVALID,
        LeadingIcon && FIELD_LEADING_PADDING[size],
        TrailingIcon && FIELD_TRAILING_PADDING[size],
        className,
      )}
      {...props}
    />
  )

  if (!LeadingIcon && !TrailingIcon) return inputElement

  return (
    <div className="relative w-full">
      {LeadingIcon && (
        <span
          className={cn(ADORNMENT_BASE, 'left-0', FIELD_ADORNMENT_INSET[size])}
        >
          <LeadingIcon size={iconSize} aria-hidden="true" />
        </span>
      )}
      {inputElement}
      {TrailingIcon && (
        <span
          className={cn(ADORNMENT_BASE, 'right-0', FIELD_ADORNMENT_INSET[size])}
        >
          <TrailingIcon size={iconSize} aria-hidden="true" />
        </span>
      )}
    </div>
  )
}
