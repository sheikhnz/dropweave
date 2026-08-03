import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { ICON_SIZES } from '@/lib/icons'
import type { LucideIcon } from '@/lib/icons'

/**
 * Six tones times three appearances would normally mean eighteen compound
 * variants. Instead each tone declares a small set of local CSS variables and
 * each appearance consumes them, which turns the matrix back into 6 + 3 rows and
 * makes adding a fourth appearance a one-line change.
 */
const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center rounded-sm border font-medium whitespace-nowrap',
  {
    variants: {
      tone: {
        neutral:
          '[--badge:var(--foreground-muted)] [--badge-on:var(--background)] [--badge-surface:var(--surface-hover)] [--badge-on-surface:var(--foreground)] [--badge-line:var(--border-strong)]',
        primary:
          '[--badge:var(--primary)] [--badge-on:var(--primary-foreground)] [--badge-surface:var(--primary-subtle)] [--badge-on-surface:var(--primary-subtle-foreground)] [--badge-line:var(--primary-border)]',
        success:
          '[--badge:var(--success)] [--badge-on:var(--success-foreground)] [--badge-surface:var(--success-subtle)] [--badge-on-surface:var(--success-subtle-foreground)] [--badge-line:var(--success-border)]',
        warning:
          '[--badge:var(--warning)] [--badge-on:var(--warning-foreground)] [--badge-surface:var(--warning-subtle)] [--badge-on-surface:var(--warning-subtle-foreground)] [--badge-line:var(--warning-border)]',
        danger:
          '[--badge:var(--danger)] [--badge-on:var(--danger-foreground)] [--badge-surface:var(--danger-subtle)] [--badge-on-surface:var(--danger-subtle-foreground)] [--badge-line:var(--danger-border)]',
        info: '[--badge:var(--info)] [--badge-on:var(--info-foreground)] [--badge-surface:var(--info-subtle)] [--badge-on-surface:var(--info-subtle-foreground)] [--badge-line:var(--info-border)]',
      },
      appearance: {
        subtle:
          'border-transparent bg-(--badge-surface) text-(--badge-on-surface)',
        solid: 'border-transparent bg-(--badge) text-(--badge-on)',
        outline:
          'border-(--badge-line) bg-transparent text-(--badge-on-surface)',
      },
      size: {
        sm: 'h-5 gap-0.5 px-1.5 text-caption',
        md: 'h-6 gap-1 px-2 text-caption',
      },
    },
    defaultVariants: {
      tone: 'neutral',
      appearance: 'subtle',
      size: 'md',
    },
  },
)

type BadgeProps = HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof badgeVariants> & {
    icon?: LucideIcon
  }

/**
 * Compact status or category label.
 *
 * Purely presentational: a badge conveying state that is not written elsewhere
 * on the page needs its meaning duplicated in text for screen reader users.
 */
export const Badge = ({
  className,
  tone,
  appearance,
  size,
  icon: Icon,
  children,
  ...props
}: BadgeProps) => {
  return (
    <span
      className={cn(badgeVariants({ tone, appearance, size }), className)}
      {...props}
    >
      {Icon && (
        <Icon size={ICON_SIZES.sm} aria-hidden="true" className="shrink-0" />
      )}
      {children}
    </span>
  )
}
