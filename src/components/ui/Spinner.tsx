import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import type { SVGProps } from 'react'
import { cn } from '@/lib/cn'

const SPINNER_LABEL = 'Loading'

/**
 * Sizes come from the `--icon-*` tokens so a spinner swapped in for an icon
 * occupies exactly the same box.
 */
const spinnerVariants = cva('shrink-0 animate-spin text-current', {
  variants: {
    size: {
      sm: 'size-(--icon-sm)',
      md: 'size-(--icon-md)',
      lg: 'size-(--icon-lg)',
      xl: 'size-(--icon-xl)',
    },
  },
  defaultVariants: {
    size: 'sm',
  },
})

type SpinnerProps = Omit<SVGProps<SVGSVGElement>, 'children'> &
  VariantProps<typeof spinnerVariants> & {
    /**
     * Announced to assistive technology. Set to `null` when the spinner sits
     * inside an element that already describes the pending state, so screen
     * readers do not hear it twice.
     */
    label?: string | null
  }

/**
 * Indeterminate activity indicator.
 *
 * Drawn as a faint full ring plus a solid quarter arc rather than a bare arc,
 * which keeps the silhouette stable while it rotates. Stroke width matches
 * Lucide's so it sits comfortably beside icons.
 */
export const Spinner = ({
  className,
  size,
  label = SPINNER_LABEL,
  ...props
}: SpinnerProps) => {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={label === null ? 'presentation' : 'status'}
      aria-label={label ?? undefined}
      aria-hidden={label === null || undefined}
      className={cn(spinnerVariants({ size }), className)}
      {...props}
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="2.25"
        opacity="0.2"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
    </svg>
  )
}
