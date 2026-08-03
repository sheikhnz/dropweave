import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

/**
 * Pulses opacity rather than sweeping a gradient. A travelling highlight needs a
 * second colour to slide across, which would mean a value that is neither the
 * surface nor the border token.
 */
const skeletonVariants = cva('animate-shimmer bg-surface-hover', {
  variants: {
    shape: {
      block: 'rounded-sm',
      text: 'h-[1em] rounded-xs',
      circle: 'rounded-full',
    },
  },
  defaultVariants: {
    shape: 'block',
  },
})

type SkeletonProps = HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof skeletonVariants>

/**
 * Placeholder for content that has not arrived yet.
 *
 * Marked `aria-hidden` and given `role="presentation"`: a screen reader gains
 * nothing from an empty box, and the surrounding region should carry the
 * `aria-busy` state instead.
 */
export const Skeleton = ({ className, shape, ...props }: SkeletonProps) => {
  return (
    <div
      role="presentation"
      aria-hidden="true"
      className={cn(skeletonVariants({ shape }), className)}
      {...props}
    />
  )
}
