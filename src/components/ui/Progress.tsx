import { Progress as ProgressPrimitive } from 'radix-ui'
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/cn'

const progressTrackVariants = cva(
  'relative w-full overflow-hidden rounded-full bg-surface-active',
  {
    variants: {
      size: {
        sm: 'h-1',
        md: 'h-1.5',
        lg: 'h-2',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
)

const progressIndicatorVariants = cva(
  'h-full w-full transition-transform duration-normal ease-out',
  {
    variants: {
      tone: {
        primary: 'bg-primary',
        success: 'bg-success',
        warning: 'bg-warning',
        danger: 'bg-danger',
      },
    },
    defaultVariants: {
      tone: 'primary',
    },
  },
)

type ProgressProps = Omit<
  ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>,
  'value'
> &
  VariantProps<typeof progressTrackVariants> &
  VariantProps<typeof progressIndicatorVariants> & {
    /** Percentage complete, or `null` for work whose duration is not yet known. */
    value?: number | null
    max?: number
  }

/**
 * Determinate or indeterminate progress bar.
 *
 * The fill is moved with `translateX` rather than animated `width`, which keeps
 * it on the compositor. A progress bar updating many times a second, as an
 * optical transfer does, is exactly where a layout-triggering `width` animation
 * would start costing frames.
 *
 * Passing `value={null}` switches to a looping indeterminate sweep and drops
 * `aria-valuenow`, which is how assistive technology distinguishes "50% done"
 * from "working on it".
 */
export const Progress = ({
  className,
  value = null,
  max = 100,
  size,
  tone,
  ...props
}: ProgressProps) => {
  const isIndeterminate = value === null
  const clampedValue = isIndeterminate ? 0 : Math.min(Math.max(value, 0), max)
  const percentComplete = max > 0 ? (clampedValue / max) * 100 : 0

  return (
    <ProgressPrimitive.Root
      value={isIndeterminate ? null : clampedValue}
      max={max}
      className={cn(progressTrackVariants({ size }), className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className={cn(
          progressIndicatorVariants({ tone }),
          isIndeterminate && 'animate-indeterminate',
        )}
        style={
          isIndeterminate
            ? undefined
            : { transform: `translateX(-${100 - percentComplete}%)` }
        }
      />
    </ProgressPrimitive.Root>
  )
}
