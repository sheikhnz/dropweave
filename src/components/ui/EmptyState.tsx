import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { ICON_SIZES } from '@/lib/icons'
import type { LucideIcon } from '@/lib/icons'

const emptyStateVariants = cva(
  'flex flex-col items-center justify-center text-center',
  {
    variants: {
      size: {
        sm: 'gap-2 px-4 py-8',
        md: 'gap-3 px-6 py-12',
        lg: 'gap-3 px-8 py-20',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
)

type EmptyStateProps = Omit<HTMLAttributes<HTMLDivElement>, 'title'> &
  VariantProps<typeof emptyStateVariants> & {
    icon?: LucideIcon
    title: string
    description?: string
    /** Usually a `Button`. Kept as a slot so the caller owns the wording and the action. */
    action?: ReactNode
  }

/**
 * Placeholder for a region with nothing in it yet.
 *
 * The icon sits in a bordered well rather than floating on its own, which stops
 * a lone monochrome glyph from reading as a rendering failure. It is
 * `aria-hidden`, since the title already says what is going on.
 */
export const EmptyState = ({
  className,
  size,
  icon: Icon,
  title,
  description,
  action,
  ...props
}: EmptyStateProps) => {
  return (
    <div className={cn(emptyStateVariants({ size }), className)} {...props}>
      {Icon && (
        <div
          aria-hidden="true"
          className="mb-1 flex size-10 items-center justify-center rounded-md border border-border bg-surface text-foreground-subtle"
        >
          <Icon size={ICON_SIZES.lg} />
        </div>
      )}
      <div className="flex flex-col gap-1">
        <p className="text-subtitle text-foreground">{title}</p>
        {description && (
          <p className="max-w-sm text-small text-foreground-muted">
            {description}
          </p>
        )}
      </div>
      {action && <div className="mt-1 flex items-center gap-2">{action}</div>}
    </div>
  )
}
